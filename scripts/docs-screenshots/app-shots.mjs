// Capturas del manual de la app móvil (Buho app, repo aparte), corriendo en el navegador.
//
// La app se sirve con Expo web desde su repo, sin APP_MODE (el modo lo elige cada captura) y con
// SQLite habilitado en web para el modo Lite:
//   cd ../buhoapp && CI=1 WEB_SQLITE=1 npx expo start --web --port 8081
// (sin --clear: con CI=1 y la caché limpia NativeWind falla al generar su CSS)
//
// Campos propios de estas capturas (además de los de shots.config.mjs):
//   mode     'lite' (datos locales en el navegador) o 'pro' (API del tenant demo)
//   open     navegación dentro de la app hasta la pantalla a capturar
// Todas son de pantalla completa (screen) con el viewport de un celular.

export const APP_URL = process.env.APP_URL || 'http://localhost:8081';
const DEMO_TENANT = `http://andina.pro9.test:${process.env.DOCS_PORT || 8099}`;
// Carpeta img/ de cada subsección del manual
const APP_IMG = (section) => `resources/docs/movil/${section}/img`;
// Lo que se ve como servidor en las capturas
const PUBLIC_HOST = 'andina.buho.la';

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

// En web la app agrega un botón ⋮ en las filas que en el celular se deslizan: no existe en la
// app real, se oculta
const APP_CSS = '[class~="bg-bg/80"].w-8.h-8.rounded-full { display: none !important; }';

const PRO_USER = { email: 'rosa@comercialandina.pe', password: '123456' };
const LITE_USER = { name: 'Rosa Quispe', email: 'rosa@bodegarosita.pe', password: '123456', business: 'Bodega Rosita' };

// La rama del demo puede no tener GET /api/version (llegó en 83c77f8e8) y sin él la app se bloquea
async function mockApiVersion(context) {
    await context.route('**/api/version', (route) => route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ version: 'v9.5', api_level: 1 }),
    }));
}

async function loginPro(page) {
    await page.getByPlaceholder('tu@email.com').fill(PRO_USER.email);
    await page.getByPlaceholder('••••••••').fill(PRO_USER.password);
    await page.getByText('Iniciar sesión', { exact: true }).last().click();
    await page.getByText('Hola,').waitFor({ timeout: 30000 });
    // Primera carga del catálogo: un modal tapa el inicio hasta que termina
    await page.getByText('Preparando datos').waitFor({ state: 'hidden', timeout: 120000 });
}

async function fillLiteSignup(page) {
    await page.getByPlaceholder('Tu nombre').fill(LITE_USER.name);
    await page.getByPlaceholder('tu@email.com').fill(LITE_USER.email);
    await page.getByPlaceholder('••••••••').fill(LITE_USER.password);
    await page.getByPlaceholder('Mi bodega').fill(LITE_USER.business);
}

// Lite empieza sin cuenta en cada contexto nuevo: se registra el negocio de ejemplo
async function signupLite(page) {
    await fillLiteSignup(page);
    await page.getByText('Comenzar', { exact: true }).click();
    await page.getByText('Hola,').waitFor({ timeout: 30000 });
}

// ---------- Venta ----------
const ABARROTES = [
    ['Aceite Primor 1 L', 'ABA-003', '11.90', '22'],
    ['Arroz Costeño Extra 5 kg', 'ABA-001', '24.90', '118'],
];

// Abre Nueva venta en Abarrotes con 2 aceites y 1 arroz a granel en el carrito
async function cartPro(page) {
    await page.getByText('Vender', { exact: true }).first().click();
    await page.getByText('Aceite Primor 1 L').waitFor({ timeout: 30000 });
    await page.getByText('Abarrotes', { exact: true }).click();
    await page.getByText('Ají de gallina').waitFor({ state: 'hidden' });
    const add = page.getByText('+ Agregar', { exact: true });
    await add.nth(0).click();
    await page.waitForTimeout(400);
    await add.nth(0).click();
    await page.waitForTimeout(400);
    // segundo aceite con el + del contador
    await page.getByText('+', { exact: true }).first().click();
    await page.waitForTimeout(800);
}

async function confirmPro(page) {
    await cartPro(page);
    await page.getByText('Continuar venta').click();
    await page.getByText('Confirmar venta').waitFor();
    await page.waitForTimeout(1500);
}

// Lite empieza sin productos: se crean (sin foto: en web la app no puede guardarlas)
async function productsLite(page) {
    await page.getByText('Catálogo de productos').click();
    for (const [name, code, price, stock] of ABARROTES) {
        await page.locator('[class~="bg-primary"][class~="w-9"]').last().click();
        await page.getByPlaceholder('Ej. Coca Cola 500ml').fill(name);
        await page.getByPlaceholder('P000001').fill(code);
        await page.getByPlaceholder('0.00').fill(price);
        await page.getByPlaceholder('0', { exact: true }).fill(stock);
        await page.getByText('Crear producto').click();
        await page.getByText(name).first().waitFor();
        await page.waitForTimeout(600);
    }
    await page.goBack();
    await page.getByText('Hola,').waitFor();
}

// Desde el inicio de Lite: + de Ventas, los dos productos y Continuar venta
async function confirmLite(page) {
    await page.locator('[class~="bg-primary"][class~="rounded-full"]').first().click();
    const add = page.getByText('+ Agregar', { exact: true });
    await add.first().waitFor();
    await add.nth(0).click();
    await page.waitForTimeout(400);
    await add.nth(0).click();
    await page.waitForTimeout(400);
    await page.getByText('Continuar venta').click();
    await page.getByText('Confirmar venta').waitFor();
    await page.waitForTimeout(1000);
}

// ---------- Cotizaciones y compras ----------
// El atajo abre el listado; el + de la cabecera crea el documento
async function openListPro(page, shortcutOrModule) {
    await page.getByText(shortcutOrModule, { exact: true }).first().click();
    await page.waitForTimeout(2500);
}

async function newDocPro(page, shortcutOrModule, continueLabel = 'Continuar') {
    await openListPro(page, shortcutOrModule);
    await page.locator('[class~="bg-primary"][class~="w-9"]').last().click();
    await page.getByText('Abarrotes', { exact: true }).click();
    await page.getByText('Ají de gallina').waitFor({ state: 'hidden' });
    await page.getByText('+ Agregar', { exact: true }).nth(0).click();
    await page.waitForTimeout(400);
    await page.getByText('+ Agregar', { exact: true }).nth(0).click();
    await page.waitForTimeout(800);
    return continueLabel;
}

async function confirmQuotationPro(page) {
    await newDocPro(page, 'Cotizar');
    await page.getByText('Continuar', { exact: true }).last().click();
    await page.getByText('Toca para seleccionar cliente').click();
    await page.getByText('Distribuidora El Progreso S.A.C.', { exact: true }).locator('visible=true').last().click();
    await page.locator('textarea').last().fill('Validez de la oferta: 7 días. Entrega en 48 horas.');
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForTimeout(1000);
}

// Hoy en Lima: la app propone la fecha en UTC y de noche ya sale la del día siguiente
const todayLima = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());

async function confirmPurchasePro(page) {
    await newDocPro(page, 'Registro de compras');
    await page.getByText('Continuar', { exact: true }).last().click();
    await page.getByText('Tipo de documento').waitFor();
    await page.getByPlaceholder('Ej. F001').fill('F001');
    await page.getByPlaceholder('Ej. 457').fill('4602');
    await page.getByPlaceholder('YYYY-MM-DD').fill(todayLima()).catch(() => {});
    await page.getByText('Toca para seleccionar proveedor').click();
    await page.getByText('Molinera del Norte S.A.C.', { exact: true }).locator('visible=true').last().click();
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForTimeout(1000);
}

async function saleLite(page, { credit, payment } = {}) {
    await confirmLite(page);
    if (credit) {
        await page.getByText('Crédito', { exact: true }).click();
        if (payment) await page.locator('input').last().fill(payment);
    }
    await page.getByText('Finalizar venta').click();
    await page.getByText('Nota de venta emitida').waitFor({ timeout: 30000 });
    await page.getByText('Nueva venta', { exact: true }).last().click();
    await page.getByText('Hola,').waitFor().catch(() => {});
    await page.goto(`${APP_URL}/home`);
    await page.getByText('Hola,').waitFor();
}

function appShot({ mode, section, open, signedOut, height, width, ...shot }) {
    return {
        docImgDir: APP_IMG(section),
        // height: pantallas largas (confirmación) que en el celular se recorren con scroll
        // width: pantallas que a 390 px se desbordan (formulario de producto con unidad y escáner)
        context: height || width ? { ...PHONE, viewport: { width: width || PHONE.viewport.width, height: height || PHONE.viewport.height } } : PHONE,
        screen: true,
        radius: 24,
        ...shot,
        css: APP_CSS + (shot.css || ''),
        setup: async (page, context) => {
            await context.addInitScript(([m, tenant]) => {
                localStorage.setItem('app_mode_override', m);
                if (m === 'pro') localStorage.setItem('tenant_url_override', tenant);
            }, [mode, DEMO_TENANT]);
            if (mode === 'pro') await mockApiVersion(context);
            // Expo renderiza en el servidor y a veces tarda más de 30 s en responder
            await page.goto(`${APP_URL}/`, { timeout: 120000 });
            if (!signedOut) await (mode === 'pro' ? loginPro(page) : signupLite(page));
            if (open) await open(page);
            // Sin el borde de foco del último campo llenado, y con una dirección pública de
            // ejemplo en lugar de la del demo local
            await page.evaluate(([host, publicHost]) => {
                document.activeElement?.blur();
                const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
                for (let node; (node = walker.nextNode());) {
                    if (node.nodeValue.includes(host)) node.nodeValue = node.nodeValue.replace(host, publicHost);
                }
            }, [new URL(DEMO_TENANT).host, PUBLIC_HOST]);
        },
    };
}

export const appShots = [
    // ---------- Pro ----------
    appShot({
        mode: 'pro',
        signedOut: true,
        section: 'empezar',
        name: 'app-pro-login',
        alt: 'Iniciar sesión con el email (1), la contraseña (2), el botón Iniciar sesión (3) y el servidor de tu empresa con Cambiar (4)',
        open: async (page) => {
            await page.getByPlaceholder('tu@email.com').fill(PRO_USER.email);
            await page.getByPlaceholder('••••••••').fill(PRO_USER.password);
        },
        markers: [
            { n: 1, target: { text: 'Email' }, placement: 'right' },
            { n: 2, target: { text: 'Contraseña' }, placement: 'right' },
            { n: 3, target: { text: 'Iniciar sesión', within: { has: 'Mostrar Iniciar sesión' } }, placement: 'right' },
            { n: 4, target: { text: 'Servidor' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'empezar',
        name: 'app-pro-inicio',
        alt: 'Inicio de la app con la empresa y el local (1), las ventas de hoy (2), los atajos (3) y los módulos (4)',
        ready: 'text=VENTAS DE HOY',
        markers: [
            { n: 1, target: { has: 'Oficina Principal', tag: 'div' }, placement: 'top-left', dx: -6, dy: 5 },
            { n: 2, target: { text: 'Ventas de hoy' }, placement: 'right' },
            { n: 3, target: { text: 'Atajos' }, placement: 'right' },
            { n: 4, target: { text: 'Módulos' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-nueva-venta',
        alt: 'Nueva venta con las categorías (1), la lista de precios (2) y el botón Agregar de cada producto (3)',
        open: async (page) => {
            await page.getByText('Vender', { exact: true }).first().click();
            await page.getByText('Aceite Primor 1 L').waitFor({ timeout: 30000 });
            // Un solo rubro: con Todos se mezclan platos, medicamentos y celulares
            await page.getByText('Abarrotes', { exact: true }).click();
            await page.getByText('Ají de gallina').waitFor({ state: 'hidden' });
            await page.waitForTimeout(1500);
        },
        markers: [
            { n: 1, target: { text: 'Abarrotes' } },
            { n: 2, target: { text: 'Precio 1' } },
            // el primer producto: sin within gana el último de la lista, fuera de pantalla
            { n: 3, target: { text: '+ Agregar', within: { has: 'S/ 11.90 + Agregar' } }, placement: 'right', dx: -4 },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-carrito-barra',
        alt: 'Productos agregados con su contador (1) y la barra inferior con el total a cobrar (2) y Continuar venta (3)',
        open: cartPro,
        markers: [
            { n: 1, target: { text: '2', within: { has: 'S/ 11.90 − 2 +' } } },
            { n: 2, target: { text: 'Total a cobrar' }, placement: 'right' },
            { n: 3, target: { text: 'Continuar venta' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-carrito',
        alt: 'Carrito con cada producto, su precio y su contador (1) y los botones Guardar y Continuar venta (2)',
        open: async (page) => {
            await cartPro(page);
            await page.getByText('Total a cobrar').click();
            await page.getByText('Carrito', { exact: true }).waitFor();
            await page.waitForTimeout(1200);
        },
        markers: [
            // sin within: gana el último en el DOM, el del panel (la cuadrícula queda debajo)
            { n: 1, target: { text: 'Aceite Primor 1 L' }, placement: 'right' },
            { n: 2, target: { text: 'Guardar' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-confirmar',
        height: 1110,
        alt: 'Confirmar venta: tipo de comprobante (01), cliente (02), productos (03), pago con condición y métodos (04), información adicional (05) y Finalizar venta',
        open: confirmPro,
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-resultado',
        alt: 'Comprobante emitido con su estado (1), la vista Ticket o A4 (2) y los botones Email, Imprimir y Compartir (3) y Continuar (4)',
        open: async (page) => {
            await confirmPro(page);
            await page.getByText('Finalizar venta').click();
            await page.getByText('Comprobante emitido').waitFor({ timeout: 60000 });
            await page.waitForTimeout(2500);
        },
        markers: [
            { n: 1, target: { text: 'Aceptado' }, placement: 'right' },
            { n: 2, target: { text: 'Ticket' }, placement: 'left' },
            { n: 3, target: { text: 'Imprimir' }, placement: 'right' },
            { n: 4, target: { text: 'Continuar' }, placement: 'left' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'vender',
        name: 'app-pro-comprobantes',
        alt: 'Comprobantes agrupados por día con el filtro de mes (1), el número y tipo de cada comprobante (2) y su estado en SUNAT (3)',
        open: async (page) => {
            await page.getByText('Listado de ventas').first().click();
            await page.getByText('Hoy', { exact: true }).waitFor({ timeout: 30000 });
            await page.waitForTimeout(1500);
        },
        markers: [
            { n: 1, target: { text: 'Noviembre de 2026' } },
            { n: 2, target: { text: 'Boleta de venta electrónica' }, placement: 'right' },
            { n: 3, target: { text: 'Aceptado' }, placement: 'left' },
        ],
    }),

    // ---------- Pro: cotizaciones y compras ----------
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-cotizaciones',
        alt: 'Cotizaciones con los filtros de estado Registrado, Aceptado y Rechazado (1) y cada cotización con su número, estado, cliente, fecha y total (2)',
        open: (page) => openListPro(page, 'Cotizar'),
        markers: [
            { n: 1, target: { text: 'Aceptado' } },
            { n: 2, target: { text: 'Distribuidora El Progreso S.A.C.' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-cotizacion-confirmar',
        height: 1000,
        alt: 'Nueva cotización con la serie COT (01), el cliente (02), los productos (03), las observaciones (04) y Generar cotización',
        open: confirmQuotationPro,
    }),
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-cotizacion-generada',
        alt: 'Cotización generada con su estado (1), la vista Ticket o A4 (2), los botones para compartirla (3) y Continuar (4)',
        open: async (page) => {
            await confirmQuotationPro(page);
            await page.getByText('Generar cotización').click();
            await page.getByText('Total emitido').waitFor({ timeout: 60000 });
            await page.waitForTimeout(2500);
        },
        markers: [
            { n: 1, target: { text: 'Registrado' }, placement: 'right' },
            { n: 2, target: { text: 'Ticket' }, placement: 'left' },
            { n: 3, target: { text: 'Imprimir' }, placement: 'right' },
            { n: 4, target: { text: 'Continuar' }, placement: 'left' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-compra-productos',
        alt: 'Nueva compra con el precio de compra y el de venta de cada producto (1), el total de compra (2) y Continuar (3)',
        open: (page) => newDocPro(page, 'Registro de compras'),
        markers: [
            { n: 1, target: { text: 'Venta · S/ 11.90' }, placement: 'right' },
            { n: 2, target: { text: 'Total de compra' }, placement: 'right' },
            { n: 3, target: { text: 'Continuar' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-compra-confirmar',
        height: 900,
        alt: 'Nueva compra con el tipo de documento (01), la serie y el número (02), la fecha de emisión (03), el proveedor (04), los productos (05) y Registrar compra',
        open: confirmPurchasePro,
    }),
    appShot({
        mode: 'pro',
        section: 'cotizaciones-y-compras',
        name: 'app-pro-compras',
        alt: 'Compras con el número, el estado y el estado de pago Pendiente (1) o Pagado (2), el proveedor y el total de cada una',
        open: async (page) => {
            await openListPro(page, 'Registro de compras');
            await page.getByText('Pendiente', { exact: true }).first().waitFor({ timeout: 30000 });
        },
        markers: [
            { n: 1, target: { text: 'Pendiente' }, placement: 'left' },
            { n: 2, target: { text: 'Pagado' }, placement: 'left' },
        ],
    }),

    // ---------- Pro: clientes y productos ----------
    appShot({
        mode: 'pro',
        section: 'clientes-y-productos',
        name: 'app-pro-clientes',
        alt: 'Clientes y Proveedores con el cambio entre Clientes y Proveedores (1), los filtros por tipo de documento (2) y cada cliente con su documento y dirección (3)',
        open: async (page) => {
            await page.getByText('Gestión de clientes y proveedores').click();
            await page.getByText('María Fernanda Salazar Ríos').waitFor({ timeout: 30000 });
            await page.waitForTimeout(1000);
        },
        markers: [
            { n: 1, target: { text: 'Proveedores' }, placement: 'right' },
            { n: 2, target: { text: 'RUC' } },
            { n: 3, target: { text: 'Distribuidora El Progreso S.A.C.' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'clientes-y-productos',
        name: 'app-pro-cliente-nuevo',
        height: 960,
        alt: 'Nuevo cliente con el tipo de registro (1), el tipo de documento (2), la consulta a SUNAT con el RUC completo (3), la ubicación (4) y Habilitado (5)',
        open: async (page) => {
            await page.getByText('Gestión de clientes y proveedores').click();
            await page.getByText('María Fernanda Salazar Ríos').waitFor({ timeout: 30000 });
            await page.locator('[class~="bg-primary"][class~="w-9"]').last().click();
            await page.getByText('Tipo de registro').waitFor();
            await page.getByText('RUC', { exact: true }).locator('visible=true').last().click();
            await page.getByPlaceholder('Ej. 20480674414').fill('20556677881');
            await page.getByPlaceholder('Ej. NEGOCIOS WAIMAKU E.I.R.L.').fill('BODEGA SAN MARTÍN E.I.R.L.');
            await page.getByPlaceholder('987654321').fill('987654321');
            await page.getByPlaceholder('Ej. JR. SIMON BOLIVAR NRO. SN').fill('JR. HUALLAGA 452');
            await page.evaluate(() => document.activeElement?.blur());
            await page.waitForTimeout(1000);
        },
        markers: [
            { n: 1, target: { text: 'Tipo de registro' }, placement: 'right' },
            { n: 2, target: { text: 'Tipo de documento' }, placement: 'right' },
            { n: 3, target: { text: 'SUNAT' }, placement: 'left' },
            { n: 4, target: { text: 'Departamento / Provincia / Distrito' }, placement: 'right' },
            { n: 5, target: { text: 'Habilitado' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'clientes-y-productos',
        name: 'app-pro-productos',
        alt: 'Productos con el filtro Favoritos (1), las categorías (2) y cada producto con su código, precio y stock (3)',
        open: async (page) => {
            await page.getByText('Catálogo de productos').click();
            await page.getByText('Abarrotes', { exact: true }).click();
            await page.getByText('Ají de gallina').waitFor({ state: 'hidden' });
            await page.waitForTimeout(1500);
        },
        markers: [
            { n: 1, target: { text: 'Favoritos' } },
            { n: 2, target: { text: 'Abarrotes' } },
            { n: 3, target: { text: 'Aceite Primor 1 L' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'clientes-y-productos',
        name: 'app-pro-producto-nuevo',
        height: 1060,
        alt: 'Nuevo producto con la foto (1), el nombre y los códigos (2), el precio de venta y el stock inicial (3), la afectación IGV (4) y la categoría (5)',
        open: async (page) => {
            await page.getByText('Catálogo de productos').click();
            await page.getByText('Aceite Primor 1 L').waitFor({ timeout: 30000 });
            await page.locator('[class~="bg-primary"][class~="w-9"]').last().click();
            await page.getByPlaceholder('Ej. Coca Cola 500ml').fill('Avena Quaker 900 g');
            await page.getByPlaceholder('0.00').fill('8.50');
            await page.getByPlaceholder('0', { exact: true }).fill('30');
            await page.getByText('Abarrotes', { exact: true }).locator('visible=true').last().click();
            // al tocar el chip, Playwright desplaza el formulario en horizontal para alcanzarlo
            await page.evaluate(() => {
                document.activeElement?.blur();
                document.querySelectorAll('*').forEach((el) => { if (el.scrollLeft) el.scrollLeft = 0; });
            });
            await page.waitForTimeout(1000);
        },
        markers: [
            { n: 1, target: { text: 'Añadir foto del producto' }, placement: 'right' },
            { n: 2, target: { text: 'Información básica' }, placement: 'right' },
            { n: 3, target: { text: 'Precio y stock' }, placement: 'right' },
            { n: 4, target: { text: 'Afectación IGV' }, placement: 'right' },
            { n: 5, target: { text: 'Categoría' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'pro',
        section: 'clientes-y-productos',
        name: 'app-pro-producto-compra',
        alt: 'Pestaña Compra con el precio de compra (1), el margen de ganancia (2) y el precio de venta calculado (3)',
        open: async (page) => {
            await page.getByText('Catálogo de productos').click();
            await page.getByText('Aceite Primor 1 L').waitFor({ timeout: 30000 });
            await page.locator('[class~="bg-primary"][class~="w-9"]').last().click();
            await page.getByPlaceholder('Ej. Coca Cola 500ml').fill('Avena Quaker 900 g');
            await page.getByText('Compra', { exact: true }).click();
            await page.getByPlaceholder('0.00').locator('visible=true').first().fill('6.20');
            // el texto no activa el interruptor: se toca el switch (el último, el del margen)
            await page.getByRole('switch').locator('visible=true').last().click();
            await page.getByText('Precio de venta calculado').waitFor();
            await page.locator('input[type="text"]:visible, input:not([type]):visible').nth(1).fill('30');
            await page.evaluate(() => document.activeElement?.blur());
            await page.waitForTimeout(1000);
        },
        markers: [
            { n: 1, target: { text: 'Precio de compra' }, placement: 'right' },
            { n: 2, target: { text: 'Margen de ganancia' }, placement: 'right' },
            { n: 3, target: { text: 'Precio de venta calculado' }, placement: 'right' },
        ],
    }),

    // ---------- Lite ----------
    appShot({
        mode: 'lite',
        signedOut: true,
        section: 'empezar',
        name: 'app-lite-registro',
        alt: 'Configura tu negocio: tu nombre, email y contraseña (1), el nombre del negocio (2) y Comenzar (3)',
        open: fillLiteSignup,
        markers: [
            { n: 1, target: { text: 'Nombre' }, placement: 'right' },
            { n: 2, target: { text: 'Nombre del negocio' }, placement: 'right' },
            { n: 3, target: { text: 'Comenzar' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'lite',
        section: 'empezar',
        name: 'app-lite-inicio',
        alt: 'Inicio de la app Lite con las ventas de hoy (1) y los módulos Ventas, Clientes, Productos y Caja (2)',
        ready: 'text=VENTAS DE HOY',
        markers: [
            { n: 1, target: { text: 'Ventas de hoy' }, placement: 'right' },
            { n: 2, target: { text: 'Módulos' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'lite',
        section: 'vender',
        name: 'app-lite-confirmar-credito',
        height: 900,
        alt: 'Confirmar venta en Lite: cliente (01), productos (02), pago a crédito con el abono inicial (1) y el saldo pendiente (2)',
        open: async (page) => {
            await productsLite(page);
            await confirmLite(page);
            await page.getByText('Crédito', { exact: true }).click();
            await page.locator('input').last().fill('20');
            await page.waitForTimeout(800);
        },
        markers: [
            { n: 1, target: { text: 'Abono inicial (opcional)' }, placement: 'right' },
            { n: 2, target: { has: 'Saldo pendiente', tag: 'div' }, placement: 'right' },
        ],
    }),
    appShot({
        mode: 'lite',
        section: 'vender',
        name: 'app-lite-ventas',
        alt: 'Ventas de Lite con el buscador por cliente, los filtros No pagados y Pagados (1), el estado de pago de cada venta (2) y Cobrar en las ventas con saldo (3)',
        open: async (page) => {
            await productsLite(page);
            await saleLite(page);
            await saleLite(page, { credit: true, payment: '20' });
            await page.getByText('Listado de ventas').first().click();
            await page.getByText('Cobrar').first().waitFor({ timeout: 30000 });
            await page.waitForTimeout(1200);
        },
        markers: [
            { n: 1, target: { text: 'No pagados' } },
            { n: 2, target: { text: 'Pago parcial' } },
            { n: 3, target: { text: 'Cobrar' }, placement: 'left' },
        ],
    }),
];
