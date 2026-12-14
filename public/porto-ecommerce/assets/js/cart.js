// ───────────────────────────────────────────────────────────────────────────
// Modal de confirmación al agregar al carrito
// ───────────────────────────────────────────────────────────────────────────
var _cartConfirmState = {
	itemId: null,
	stock: 9999,
};

function cartNormalizeItem(raw) {
	let item = typeof raw === 'string' ? JSON.parse(raw) : Object.assign({}, raw);

	if (!item.currency_type_symbol) {
		item.currency_type_symbol = (item.currency_type && item.currency_type.symbol)
			? item.currency_type.symbol
			: (item.currency_type && item.currency_type['symbol'])
				? item.currency_type['symbol']
				: 'S/';
	}

	if (item.original_price == null && item.old_price != null) {
		item.original_price = item.old_price;
	}

	if (item.has_discount == null && item.hasDiscount != null) {
		item.has_discount = item.hasDiscount;
	}

	return item;
}

function cartParseProductFromButton(btn) {
	if (!btn) {
		return null;
	}

	let raw = btn.getAttribute('data-product');
	if (!raw) {
		return null;
	}

	try {
		return cartNormalizeItem(JSON.parse(raw));
	} catch (e) {
		return null;
	}
}

function cartParsePriceText(text) {
	if (!text) {
		return 0;
	}
	const cleaned = String(text).replace(/[^\d.,-]/g, '').replace(',', '.');
	const value = parseFloat(cleaned);
	return isNaN(value) ? 0 : value;
}

function cartEnrichFromProductCard(btn, item) {
	const card = btn ? btn.closest('.product') : null;
	if (!card) {
		return item;
	}

	const oldPriceEl = card.querySelector('.old-price');
	const currentPriceEl = card.querySelector('.product-price-ecommerce, .product-price');
	if (!oldPriceEl || !currentPriceEl) {
		return item;
	}

	const oldPrice = cartParsePriceText(oldPriceEl.textContent);
	const currentPrice = cartParsePriceText(currentPriceEl.textContent);

	if (oldPrice > currentPrice + 0.009) {
		item.original_price = oldPrice;
		item.sale_unit_price = currentPrice;
		item.has_discount = true;
		item.discount_percent = Math.round((1 - currentPrice / oldPrice) * 100);
	}

	return item;
}

function cartGetProductStock(item) {
	if (item.stock_max != null && item.stock_max !== '') {
		return Math.max(0, parseInt(item.stock_max, 10) || 0);
	}
	if (item.stock != null && item.stock !== '') {
		return Math.max(0, parseInt(item.stock, 10) || 0);
	}
	if (Array.isArray(item.warehouses)) {
		return item.warehouses.reduce(function (sum, w) {
			return sum + (parseFloat(w.stock) || 0);
		}, 0);
	}
	return 9999;
}

function cartUnitPriceInSoles(item) {
	const price = parseFloat(item && item.sale_unit_price) || 0;
	const isUsd = (item && item.currency_type_id === 'USD') ||
		(item && item.currency_type_symbol === '$') ||
		(item && item.currency_type && item.currency_type.id === 'USD');
	if (!isUsd) {
		return price;
	}

	// La búsqueda guardaba el monto ya convertido a soles, con la moneda todavía en USD.
	const display = String((item && item.sale_unit_price_display) || '').trim();
	if (display.indexOf('S/') === 0) {
		const displayed = parseFloat(display.replace(/[^\d.,-]/g, '').replace(',', '.'));
		if (!isNaN(displayed) && Math.abs(displayed - price) < 0.02) {
			return price;
		}
	}

	const rate = parseFloat(window.__storefront_exchange_rate_sale) || 1;
	return Math.round(price * rate * 100) / 100;
}

function cartGetPricing(item) {
	const symbol = item.currency_type_symbol || 'S/';
	let currentPrice = parseFloat(item.sale_unit_price);
	if (isNaN(currentPrice)) {
		currentPrice = 0;
	}

	let originalPrice = parseFloat(item.original_price);
	if (isNaN(originalPrice)) {
		originalPrice = parseFloat(item.old_price);
	}

	// El «Precio Tachado» de la campaña de prueba social solo arma el precio anterior: se muestra, no descuenta.
	// Lo que se cobra es sale_unit_price, que el servidor ya calculó con las campañas de descuento.
	const compareAtPrice = parseFloat(item.compare_at_price);
	if (!isNaN(compareAtPrice) && (isNaN(originalPrice) || compareAtPrice > originalPrice)) {
		originalPrice = compareAtPrice;
	}
	if (isNaN(originalPrice)) {
		originalPrice = currentPrice;
	}

	// El porcentaje sale de los dos precios que se muestran, como en la ficha y en la vista rápida.
	const hasDiscount = originalPrice > currentPrice + 0.009;
	let discountPercent = null;

	if (hasDiscount) {
		discountPercent = Math.round((1 - currentPrice / originalPrice) * 100);
	} else {
		originalPrice = currentPrice;
	}

	return {
		symbol: symbol,
		originalPrice: originalPrice,
		currentPrice: currentPrice,
		hasDiscount: hasDiscount,
		discountPercent: discountPercent,
	};
}

function cartPrepareItemForStorage(item) {
	const pricing = cartGetPricing(item);
	const prepared = Object.assign({}, item, {
		sale_unit_price: pricing.currentPrice,
		original_price: pricing.originalPrice,
		has_discount: pricing.hasDiscount,
		discount_percent: pricing.discountPercent,
		quantity: parseInt(item.quantity, 10) || 1,
	});

	if (!prepared.image_small && prepared.image) {
		prepared.image_small = prepared.image;
	}

	return prepared;
}

function cartReadCart() {
	try {
		return JSON.parse(localStorage.getItem('products_cart')) || [];
	} catch (e) {
		return [];
	}
}

function cartWriteCart(array) {
	localStorage.setItem('products_cart', JSON.stringify(array));
}

function cartRefreshHeader() {
	try {
		if (typeof window.populate === 'function') {
			window.populate();
		} else if (typeof productsCartDropDown === 'function') {
			productsCartDropDown();
		}
	} catch (e) {
		console.error('Error in populate/productsCartDropDown:', e);
	}

	try {
		if (typeof window.calculatetotal === 'function') {
			window.calculatetotal();
		} else if (typeof calculateTotalCart === 'function') {
			calculateTotalCart();
		}
	} catch (e) {
		console.error('Error in calculatetotal/calculateTotalCart:', e);
	}

	try {
		window.dispatchEvent(new Event('productAddedToCart'));
		window.dispatchEvent(new Event('cartUpdated'));
	} catch (e) {
		console.error('Error dispatching cart events:', e);
	}
}

window.cartRefreshHeader = cartRefreshHeader;

if (typeof window.remove !== 'function') {
	window.remove = function (id) {
		let array = cartReadCart();
		let indexFound = array.findIndex(function (x) { return x.id == id; });
		if (indexFound !== -1) {
			array.splice(indexFound, 1);
			cartWriteCart(array);
		}
		cartRefreshHeader();
	};
}

function cartConfirmImagePath(item) {
	const imageName = item.image_medium || item.image_small || item.image;
	if (imageName && imageName !== 'imagen-no-disponible.jpg') {
		return '/storage/uploads/items/' + imageName;
	}
	return '/logo/imagen-no-disponible.jpg';
}

function cartConfirmUpdateQtyButtons() {
	const input = document.getElementById('cart-confirm-qty-input');
	const minusBtn = document.getElementById('cart-confirm-qty-minus');
	const plusBtn = document.getElementById('cart-confirm-qty-plus');
	if (!input || !minusBtn || !plusBtn) {
		return;
	}

	let qty = parseInt(input.value, 10);
	if (isNaN(qty) || qty < 0) {
		qty = 0;
		input.value = qty;
	}

	minusBtn.disabled = qty <= 0;
	plusBtn.disabled = qty >= _cartConfirmState.stock;
}

function cartConfirmSyncQuantityToCart() {
	const input = document.getElementById('cart-confirm-qty-input');
	if (!input || _cartConfirmState.itemId == null) {
		return;
	}

	let qty = parseInt(input.value, 10);
	if (isNaN(qty) || qty < 0) {
		qty = 0;
	}
	if (_cartConfirmState.stock < 9999) {
		qty = Math.min(qty, _cartConfirmState.stock);
	}

	let array = cartReadCart();
	let index = array.findIndex(function (x) { return x.id == _cartConfirmState.itemId; });

	if (qty <= 0) {
		if (index !== -1) {
			array.splice(index, 1);
		}
	} else if (index !== -1) {
		array[index].quantity = qty;
		array[index].cantidad = qty;
	} else {
		return;
	}

	cartWriteCart(array);
	cartRefreshHeader();
	input.value = qty;
	cartConfirmUpdateQtyButtons();
}

function cartConfirmRenderPrices(item) {
	const pricing = cartGetPricing(item);
	const currentEl = document.getElementById('cart-confirm-price-current');
	const oldEl = document.getElementById('cart-confirm-price-old');

	if (!currentEl || !oldEl) {
		return;
	}

	if (pricing.hasDiscount) {
		currentEl.innerHTML =
			'<span class="product-price cart-confirm-current-price">' +
				pricing.symbol + ' ' + pricing.currentPrice.toFixed(2) +
			'</span>' +
			(pricing.discountPercent != null && pricing.discountPercent > 0
				? '<span class="cart-confirm-discount-badge">-' + pricing.discountPercent + '%</span>'
				: '');

		oldEl.innerHTML =
			'<span class="old-price cart-confirm-old-price">' +
				pricing.symbol + ' ' + pricing.originalPrice.toFixed(2) +
			'</span>';
		oldEl.style.display = 'block';
	} else {
		currentEl.innerHTML =
			'<span class="product-price cart-confirm-current-price">' +
				pricing.symbol + ' ' + pricing.currentPrice.toFixed(2) +
			'</span>';
		oldEl.innerHTML = '';
		oldEl.style.display = 'none';
	}
}

function cartConfirmDisplayItem(prepared, found) {
	const displayItem = Object.assign({}, prepared, found || {});
	displayItem.sale_unit_price = prepared.sale_unit_price;
	displayItem.original_price = prepared.original_price;
	displayItem.has_discount = prepared.has_discount;
	displayItem.discount_percent = prepared.discount_percent;
	if (found) {
		displayItem.quantity = found.quantity;
	}
	return displayItem;
}

function cartConfirmBindEvents() {
	const minusBtn = document.getElementById('cart-confirm-qty-minus');
	const plusBtn = document.getElementById('cart-confirm-qty-plus');
	const input = document.getElementById('cart-confirm-qty-input');
	const modal = document.getElementById('moda-succes-add-product');

	if (!minusBtn || minusBtn.dataset.bound === '1') {
		return;
	}

	minusBtn.dataset.bound = '1';

	minusBtn.addEventListener('click', function () {
		let qty = parseInt(input.value, 10) || 0;
		if (qty > 0) {
			input.value = qty - 1;
			cartConfirmSyncQuantityToCart();
		}
	});

	plusBtn.addEventListener('click', function () {
		let qty = parseInt(input.value, 10) || 0;
		if (qty < _cartConfirmState.stock) {
			input.value = qty + 1;
			cartConfirmSyncQuantityToCart();
		}
	});

	input.addEventListener('change', function () {
		let qty = parseInt(input.value, 10);
		if (isNaN(qty) || qty < 0) {
			qty = 0;
		}
		if (_cartConfirmState.stock < 9999) {
			qty = Math.min(qty, _cartConfirmState.stock);
		}
		input.value = qty;
		cartConfirmSyncQuantityToCart();
	});

	if (modal) {
		jQuery(modal).off('hidden.bs.modal.cartConfirm').on('hidden.bs.modal.cartConfirm', function () {
			cartConfirmSyncQuantityToCart();
			_cartConfirmState.itemId = null;
		});
		jQuery(modal).off('shown.bs.modal.cartConfirm').on('shown.bs.modal.cartConfirm', function () {
			cartConfirmUpdateQtyButtons();
		});
	}
}

function showCartConfirmModal(item, mode) {
	item = cartNormalizeItem(item);
	mode = mode || 'added';

	const prepared = cartPrepareItemForStorage(item);
	const array = cartReadCart();
	const found = array.find(function (x) { return x.id == prepared.id; });
	const displayItem = cartConfirmDisplayItem(prepared, found);
	const quantity = found ? (parseInt(found.quantity, 10) || 1) : (parseInt(prepared.quantity, 10) || 1);

	_cartConfirmState.itemId = prepared.id;
	_cartConfirmState.stock = cartGetProductStock(displayItem);

	const alertEl = document.getElementById('cart-confirm-alert');
	const alertText = document.getElementById('cart-confirm-alert-text');
	const titleEl = document.getElementById('cart-confirm-title');
	const imageEl = document.getElementById('product_added_image');
	const input = document.getElementById('cart-confirm-qty-input');

	if (alertEl && alertText) {
		if (mode === 'exists') {
			alertEl.className = 'cart-confirm-alert alert alert-warning';
			alertText.textContent = 'Tu producto ya está agregado al carrito.';
		} else {
			alertEl.className = 'cart-confirm-alert alert alert-success';
			alertText.textContent = 'Tu producto se agregó al carrito';
		}
	}

	if (titleEl) {
		titleEl.textContent = prepared.description || prepared.name || '';
	}

	if (imageEl) {
		imageEl.innerHTML =
			'<img src="' + cartConfirmImagePath(prepared) + '" class="img" alt="' +
			(prepared.description || '') + '">';
	}

	cartConfirmRenderPrices(displayItem);

	if (input) {
		input.value = quantity;
	}

	cartConfirmBindEvents();
	cartConfirmUpdateQtyButtons();

	jQuery('#moda-succes-add-product').modal('show');
}

function cartAddOrUpdateItem(item, options) {
	options = options || {};
	if (options.triggerEl) {
		const parsed = cartParseProductFromButton(options.triggerEl);
		if (parsed) {
			item = parsed;
		}
		item = cartEnrichFromProductCard(options.triggerEl, cartNormalizeItem(item));
	} else {
		item = cartNormalizeItem(item);
	}
	const prepared = cartPrepareItemForStorage(item);
	const array = cartReadCart();
	const found = array.find(function (x) { return x.id == prepared.id; });
	const addQty = parseInt(options.quantity, 10) || parseInt(prepared.quantity, 10) || 1;
	let mode = 'added';

	if (found) {
		if (options.replaceQuantity) {
			found.quantity = addQty;
		} else {
			found.quantity = (parseInt(found.quantity, 10) || 1) + addQty;
		}
		found.cantidad = found.quantity;
		found.sale_unit_price = prepared.sale_unit_price;
		found.original_price = prepared.original_price;
		found.has_discount = prepared.has_discount;
		found.discount_percent = prepared.discount_percent;
		found.stock = cartGetProductStock(prepared);
		mode = options.mode || 'exists';
	} else {
		prepared.quantity = addQty;
		prepared.cantidad = addQty;
		prepared.stock = cartGetProductStock(prepared);
		array.push(prepared);
	}

	const stock = cartGetProductStock(prepared);
	const target = found || prepared;
	if (stock < 9999 && target.quantity > stock) {
		target.quantity = stock;
		target.cantidad = stock;
	}

	cartWriteCart(array);
	cartRefreshHeader();

	const displayItem = found || prepared;
	showCartConfirmModal(displayItem, mode);

	return displayItem;
}

function cart_add(data) {
	try {
		let item = cartNormalizeItem(data);
		cartAddOrUpdateItem(item, { quantity: 1 });
	} catch (error) {
		console.log(error);
	}
}

// ───────────────────────────────────────────────────────────────────────────
// Vista rápida (quick view): cantidad funcional, precio dinámico y feedback
// "¡Agregado! (N)" sobre el botón. El partial se carga vía AJAX (sin Vue), por
// eso la lógica vive aquí como funciones globales invocadas con onclick/oninput.
// ───────────────────────────────────────────────────────────────────────────
function qvScope(el) {
	return el.closest('[data-qv-scope]');
}

function qvClampQuantity(input) {
	let val = parseInt(input.value, 10);
	if (isNaN(val) || val < 1) val = 1;
	input.value = val;
	return val;
}

function qvSync(input) {
	qvClampQuantity(input);
	qvUpdatePrice(qvScope(input));
}

function qvStep(btn, delta) {
	let scope = qvScope(btn);
	let input = scope.querySelector('.qv-quantity');
	let val = parseInt(input.value, 10);
	if (isNaN(val)) val = 1;
	val += delta;
	if (val < 1) val = 1;
	input.value = val;
	qvUpdatePrice(scope);
}

function qvUpdatePrice(scope) {
	if (!scope || scope.dataset.qvBusy === '1') return;
	let input = scope.querySelector('.qv-quantity');
	let label = scope.querySelector('.qv-add-label');
	// la tienda puede ocultar los precios: el botón no debe mostrar el total
	if (scope.dataset.showPrice === '0') {
		label.textContent = 'Agregar a Carrito';
		return;
	}
	let qty = parseInt(input.value, 10) || 1;
	let unit = parseFloat(scope.dataset.unitPrice) || 0;
	let symbol = scope.dataset.symbol || 'S/';
	label.textContent = 'Agregar a Carrito · ' + symbol + ' ' + (unit * qty).toFixed(2);
}

function qvReadProduct(scope) {
	const raw = scope.getAttribute('data-qv-product');
	if (!raw) {
		throw new Error('Producto de vista rápida sin datos');
	}
	return JSON.parse(raw);
}

function cartConfirmRaiseAboveQuickView() {
	const modal = document.getElementById('moda-succes-add-product');
	if (modal) {
		modal.style.setProperty('z-index', '1000020', 'important');
	}
	setTimeout(function () {
		document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
			backdrop.classList.add('cart-added-modal-backdrop');
			backdrop.style.setProperty('z-index', '1000010', 'important');
		});
	}, 0);
}

function qvAddToCart(btn) {
	const scope = qvScope(btn);
	if (!scope) {
		return;
	}
	const input = scope.querySelector('.qv-quantity');
	const qty = qvClampQuantity(input);
	const item = qvReadProduct(scope);
	cartAddOrUpdateItem(item, { quantity: qty });
	cartConfirmRaiseAboveQuickView();

	const label = scope.querySelector('.qv-add-label');
	if (label) {
		label.textContent = 'Agregado al carrito';
	}
}

document.addEventListener('click', function (ev) {
	const btn = ev.target && ev.target.closest ? ev.target.closest('[data-qv-add]') : null;
	if (!btn) {
		return;
	}
	ev.preventDefault();
	ev.stopPropagation();
	qvAddToCart(btn);
}, true);

document.addEventListener('click', function (ev) {
	const btn = ev.target && ev.target.closest ? ev.target.closest('.cart-added-modal__continue') : null;
	if (!btn || !window.jQuery || !jQuery.magnificPopup) {
		return;
	}
	jQuery.magnificPopup.close();
	jQuery('.ajaxOverlay').remove();
});

function productsCartDropDown() {
	if (typeof window.populate === 'function') {
		window.populate();
		if (typeof window.calculatetotal === 'function') {
			window.calculatetotal();
		}
		return;
	}

	jQuery('.dropdown-cart-products').empty();
	jQuery('.cart-count').empty();
	let count = 0;
	let array = cartReadCart();
	count = array.length;

	array.forEach(function (element) {
		const imagePath = (element.image_small && element.image_small !== 'imagen-no-disponible.jpg')
			? '/storage/uploads/items/' + element.image_small
			: '/logo/imagen-no-disponible.jpg';
		const symbol = element.currency_type_symbol || (element.currency_type && element.currency_type.symbol) || 'S/';
		const unitPrice = parseFloat(element.sale_unit_price) || 0;
		const qty = parseInt(element.quantity, 10) || 1;

		jQuery('.dropdown-cart-products').append(
			'<div class="product">' +
				'<div class="product-details">' +
					'<h4 class="product-title"><a href="#">' + (element.description || element.name || '') + '</a></h4>' +
					'<span class="cart-product-info">' +
						'<span class="cart-product-qty">' + qty + '</span> x ' + symbol + ' ' + unitPrice.toFixed(2) +
					'</span>' +
				'</div>' +
				'<figure class="product-image-container">' +
					'<a href="#" class="product-image">' +
						'<img alt="' + (element.description || '') + '" src="' + imagePath + '" />' +
					'</a>' +
					'<a href="#" onclick="remove(' + element.id + '); return false;" class="btn-remove" title="Remove Product">' +
						'<i class="icon-cancel"></i>' +
					'</a>' +
				'</figure>' +
			'</div>'
		);
	});

	if (count > 0) {
		jQuery('.cart-count').text(count).show();
	} else {
		jQuery('.cart-count').hide();
	}
}

function calculateTotalCart() {
	let array = cartReadCart();
	let total = 0;
	array.forEach(function (element) {
		const qty = parseInt(element.quantity, 10) || 1;
		total += cartUnitPriceInSoles(element) * qty;
	});

	jQuery('.cart-total-price').text('S/ ' + total.toFixed(2));
}

function logout() {
	console.log('register logout');
	jQuery.ajax({
		url: '/ecommerce/logout',
		method: 'get',
		headers: {
			'X-CSRF-TOKEN': jQuery('meta[name="csrf-token"]').attr('content')
		},
		success: function () {
			location.reload();
		},
		error: function () {}
	});
}
