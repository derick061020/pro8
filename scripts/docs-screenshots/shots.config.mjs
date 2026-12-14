import fs from 'fs';
import path from 'path';
// Configuración de cada captura de la documentación.
//
// Campos:
//   name        nombre del PNG (se genera además <name>-dark.png)
//   docImgDir   carpeta de imágenes de la doc donde se instala con --install
//   path        ruta del panel a abrir (ya autenticado)
//   ready       selector que debe estar visible antes de empezar
//   css         CSS extra solo para esta captura
//   before      acciones previas (abrir menú, modal, ocultar columnas…)
//   keepMouse   no aleja el mouse antes de capturar (menús que se abren con hover)
//   crop        target (o lista de targets) del componente a recortar; se suman 16px de aire
//   maxWidth    ancho máximo esperado en px CSS (avisa si se supera; por defecto 900)
//   markers     [{ n, target, placement? }] círculos numerados encima del elemento
//               (placement 'center', 'left' o 'top-left' para la esquina de un campo)
//   highlights  [target] rectángulos de resaltado
// Un target es un selector CSS o un objeto { text | has, tag?, within? } que busca por
// texto visible (ver FIND_SCRIPT en capture.mjs).

export const HOST = 'pro9.test';
export const BASE_URL = `http://${HOST}:${process.env.DOCS_PORT || 8099}`;
export const LOGIN = { email: 'admin@example.com', password: '123456' };

const PANEL_ADMIN_IMG = 'resources/docs/system/panel-admin/img';
const CLIENTS_TABLE = '.table-responsive > table.table';
const DIALOG = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';

// Controles de la tarjeta que quedan dentro del recorte de la tabla
const HIDE_TABLE_CONTROLS = `
.btn-show-filter, .data-table-visible-columns { visibility: hidden !important; }
#client-list .table-responsive > table.table { width: auto !important; }
`;

// Las filas de bootstrap llegan al borde derecho: sin margen el aire del recorte
// amplía el viewport y la fila crece con él
const ROW_AIR = (selector) => `${selector} { margin-right: 24px !important; }`;

// Fondo del panel detrás de los modales (en lugar del dashboard con el velo oscuro),
// igual que el resto de capturas. El cuerpo del modal se muestra completo, sin scroll interno.
const MODAL_CSS = `
.el-dialog__wrapper { background: rgb(245, 248, 255) !important; }
.el-dialog__body { max-height: none !important; overflow: visible !important; }
`;

// Barra lateral y encabezado de página que asoman en el aire de los recortes del resumen
const HIDE_PAGE_CHROME = `
.sidebar-left, .content-body header.page-header { visibility: hidden !important; }
`;

// Oculta columnas con el botón "Mostrar columnas" del propio listado
async function hideColumns(page, titles) {
    await page.click('.data-table-visible-columns .el-button');
    const menu = page.locator('.clients-columns-dropdown-menu');
    await menu.waitFor({ state: 'visible' });
    for (const title of titles) {
        const checkbox = menu.locator('.el-checkbox', { hasText: title }).first();
        if (await checkbox.locator('.is-checked').count()) await checkbox.click();
    }
    await page.mouse.click(5, 790);
    await menu.waitFor({ state: 'hidden' });
}

// Columnas que la doc no explica en "Secciones detalladas"
const EXTRA_COLUMNS = ['Mensajes WhatsApp', 'F.Creación'];

// Copia la tabla en dos bloques apilados (cada uno con # y Hostname como referencia)
// para que la imagen quepa en el ancho de la doc sin perder legibilidad.
async function splitClientsTable(page, groups) {
    await page.evaluate(({ selector, groups }) => {
        const table = document.querySelector(selector);
        const wrap = table.closest('.table-responsive');
        const norm = (s) => s.replace(/\s+/g, ' ').trim();
        const heads = [...table.tHead.rows[0].cells].map((c) => norm(c.innerText));
        const box = document.createElement('div');
        box.id = 'docs-split';
        box.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;gap:56px;padding-top:30px';
        groups.forEach((columns, i) => {
            const missing = columns.filter((c) => !heads.includes(c));
            if (missing.length) throw new Error(`Columnas no encontradas: ${missing.join(', ')}`);
            const keep = heads.map((h, idx) => (columns.includes(h) ? idx : -1)).filter((idx) => idx >= 0);
            const clone = table.cloneNode(true);
            clone.id = `docs-split-${i + 1}`;
            clone.style.width = 'auto';
            for (const row of clone.rows) {
                [...row.cells].forEach((cell, idx) => { if (!keep.includes(idx)) cell.remove(); });
            }
            box.appendChild(clone);
        });
        wrap.style.display = 'none';
        wrap.parentElement.appendChild(box);
        // Ambos bloques con el mismo ancho
        const width = Math.max(...[...box.children].map((t) => t.getBoundingClientRect().width));
        [...box.children].forEach((t) => { t.style.minWidth = `${Math.ceil(width)}px`; });
    }, { selector: CLIENTS_TABLE, groups });
}

async function openRowMenu(page, row = 1) {
    // Con espacio debajo el menú se abre hacia abajo y no tapa la tabla
    await page.setViewportSize({ width: 1280, height: 1400 });
    await page.click(`${CLIENTS_TABLE} tbody tr:nth-child(${row}) .dropdown-trigger`);
    await page.locator('.el-dropdown-menu:visible').waitFor();
}

async function openRowDialog(page, item, title, row = 1) {
    await openRowMenu(page, row);
    await page.locator('.el-dropdown-menu:visible li', { hasText: item }).first().click();
    await page.locator('.el-dialog__title:visible', { hasText: title }).waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
}

// Deja abiertas solo las secciones indicadas de un el-collapse
async function setCollapse(page, scope, openTitles) {
    const items = page.locator(`${scope} .el-collapse-item`);
    for (let i = 0; i < await items.count(); i++) {
        const item = items.nth(i);
        const title = (await item.locator('.el-collapse-item__header').innerText()).trim();
        const isOpen = (await item.getAttribute('class')).includes('is-active');
        if (isOpen !== openTitles.includes(title)) {
            await item.locator('.el-collapse-item__header').click();
        }
    }
    await page.waitForTimeout(300);
}

const NEW_BUTTON = 'button.primary-buton:has-text("Nuevo")';

// Formulario "Nuevo Cliente" con los datos de una empresa de ejemplo (no se guarda)
const NEW_CLIENT = {
    'Nombre de la Empresa': 'Inversiones Sol del Sur S.A.C.',
    'Nombre de Subdominio': 'soldelsur',
    'Correo de Acceso': 'admin@soldelsur.pe',
    'Contraseña': 'SolSur-2026',
};

const formGroup = (page, label) => page.locator(`${DIALOG} .form-group`, {
    has: page.locator('label', { hasText: new RegExp(`^\\s*${label}\\s*\\*?\\s*$`) }),
});

async function chooseOption(page, label, option) {
    await formGroup(page, label).locator('.el-select').click();
    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: option }).first().click();
    await page.waitForTimeout(300);
}

// El modal se ubica a 15vh del borde: con margen fijo no se desplaza cuando la captura
// amplía el viewport para que entren las secciones abiertas
const NEW_CLIENT_CSS = MODAL_CSS + `.el-dialog { margin-top: 40px !important; }`;

// Quita el foco del último campo llenado (sin el borde azul de campo activo)
const blur = (page) => page.evaluate(() => document.activeElement?.blur());

// Recortes dentro del modal: el exterior del modal en blanco, sin borde ni sombra
const INSIDE_DIALOG_CSS = `.el-dialog__wrapper { background: #fff !important; }
    .el-dialog { box-shadow: none !important; border-color: transparent !important; }`;

async function openNewClient(page) {
    // Alto de sobra: el pie fijo del modal no tapa los encabezados de las secciones
    await page.setViewportSize({ width: 1280, height: 2400 });
    await page.click(NEW_BUTTON);
    await page.locator('.el-dialog__title:visible', { hasText: 'Nuevo Cliente' }).waitFor();
    await settle(page);
    await page.waitForTimeout(800);
    await page.locator(`${DIALOG} .btn-sunat-reniec-container input`).first().fill('20607654321');
    for (const [label, value] of Object.entries(NEW_CLIENT)) {
        await formGroup(page, label).locator('input').first().fill(value);
    }
    await chooseOption(page, 'Plan', 'Básico');
    await formGroup(page, 'Nombre del cliente').locator('input').fill('Rosa Quispe Mamani');
    await formGroup(page, 'Correo de contacto').locator('input').fill('rosa.quispe@soldelsur.pe');
    await formGroup(page, 'Número de WhatsApp').locator('input').fill('987654321');
    await blur(page);
}

async function settle(page) {
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

const field = (label) => ({ tag: '.form-group', has: label, within: DIALOG });

// Vista general de una pantalla: sin barra lateral ni cabecera superior, como dashboard-1
const OVERVIEW_CSS = '.sidebar-left, header.header { visibility: hidden !important; }'
    + ROW_AIR('.content-body header.page-header');

// ---------- Administradores ----------
const ADMINS_PATH = '/admin-reseller/administrators';
const ADMINS_TABLE = '.card .table-responsive > table.table';
// El modal ocupa el 92% de la ventana: a 704px cabe en la doc a escala 1:1
const ADMIN_DIALOG_CSS = MODAL_CSS + `.dialog-administrator-form { width: 704px !important; margin-top: 40px !important; }
    .dialog-administrator-form p, .dialog-administrator-form small { word-break: normal !important; }`;

async function openAdminDialog(page, { edit, tab } = {}) {
    await page.setViewportSize({ width: 1280, height: 1400 });
    if (edit) {
        await page.locator(`${ADMINS_TABLE} tbody tr`, { hasText: edit }).locator('button', { hasText: 'Editar' }).click();
    } else {
        await page.click('button.primary-buton:has-text("Nuevo Administrador")');
    }
    await page.locator('.dialog-administrator-form').waitFor({ state: 'visible' });
    await page.waitForTimeout(500);
    if (tab) {
        await page.locator('.dialog-administrator-form .el-tabs__item', { hasText: tab }).click();
        await page.waitForTimeout(400);
    }
}

const ADMIN_DIALOG = '.dialog-administrator-form';
const adminField = (label) => ({ tag: '.form-group', has: label, within: ADMIN_DIALOG });

// ---------- Pagos ----------
const PAYMENTS_PATH = '/payment-orders';
const PAYMENTS_TABLE = '.table-responsive > table.table';
const PAYMENT_CARDS = '.col-md-12.container > .row';
// Columnas de monto, fecha y cliente más angostas para que la tabla quepa en la doc
const PAYMENTS_TABLE_CSS = `.btn-filter-content, .filter-section { display: none !important; }
    ${PAYMENTS_TABLE} { width: auto !important; }
    ${PAYMENTS_TABLE} .amount-column { width: 96px !important; min-width: 0 !important; }
    ${PAYMENTS_TABLE} .amount-column .el-input { width: 84px !important; }
    ${PAYMENTS_TABLE} .datetime-column { width: 144px !important; min-width: 0 !important; }
    ${PAYMENTS_TABLE} .datetime-column .el-date-editor { width: 132px !important; }
    ${PAYMENTS_TABLE} .client-column { width: 190px !important; min-width: 0 !important; white-space: normal !important; }`;

// Filtra el listado por un cliente para mostrar su ficha
async function filterPaymentsByClient(page, name) {
    if (!(await page.locator('.filter-section').count())) await page.click('.btn-show-filter');
    const select = page.locator('.filter-section .form-group', { hasText: 'Buscar cliente' }).locator('.el-select');
    await select.click();
    await page.keyboard.type(name.slice(0, 8));
    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: name }).first().click();
    await page.locator('.card-filters-client').waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
}

// ---------- Multi Usuarios ----------
const MULTI_PATH = '/multi-users';
const MULTI_TABLE = '.mu-table table';

async function openLinkForm(page, user) {
    await page.setViewportSize({ width: 1280, height: 1200 });
    await page.click('.page-header button:has-text("Vincular empresa")');
    const d = page.locator(DIALOG);
    await d.waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
    // Se espera la animación del desplegable y se usa el último abierto
    await d.locator('.form-group', { hasText: '1. Usuario' }).locator('.el-select').click();
    await page.waitForTimeout(700);
    await page.locator('.el-select-dropdown:visible').last().locator('.el-select-dropdown__item', { hasText: user }).first().click();
    await page.waitForTimeout(700);
    // Todas las empresas que le faltan, para que se vea la lista y el botón "Vincular N empresas"
    await d.locator('.mu-add-rest').click();
    await page.waitForTimeout(500);
    await page.evaluate(() => document.activeElement?.blur());
}

// ---------- Planes ----------
const PLANS_PATH = '/plans';
const PLAN_CARD = (name) => ({ tag: '.plan-card', has: name, within: '.pricing-table' });

async function openPlanForm(page, name) {
    await page.setViewportSize({ width: 1280, height: 1400 });
    await page.locator('.plan-card', { hasText: name }).locator('button', { hasText: 'Editar plan' }).click();
    await page.locator('.el-dialog__title:visible', { hasText: 'Editar' }).waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
}

// ---------- Giros de negocio ----------
const TURNS_PATH = '/business-turns';
const TURNS_TABLE = '.card .table-responsive > table.table';

async function openTurnForm(page, name) {
    await page.setViewportSize({ width: 1280, height: 1400 });
    await page.locator(`${TURNS_TABLE} tbody tr`, { hasText: name }).locator('button', { hasText: 'Editar' }).click();
    await page.locator('.el-dialog__title:visible', { hasText: 'Editar giro' }).waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
}

// ---------- Facturación masiva ----------
const MASSIVE_PATH = '/massive-invoice';
const MASSIVE_TABLE = '.card .table-responsive > table.table';
const MASSIVE_HEADER = '.content-body .card > .card-header';

async function openMassiveDialog(page, button, title) {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.locator(`${MASSIVE_HEADER} button`, { hasText: button }).click();
    await page.locator('.el-dialog__title:visible', { hasText: title }).waitFor();
    await page.waitForTimeout(600);
}

// ---------- Almacenamiento ----------
const STORAGE_PATH = '/storage-management';
const STORAGE_CARD = (title) => ({ tag: '.content-body .card', has: title });
const STORAGE_TABLE = (title) => ({ tag: 'table', has: '', within: STORAGE_CARD(title) });

async function openStorageMenu(page, card, row, item) {
    await page.setViewportSize({ width: 1280, height: 1100 });
    await page.locator('.content-body .card', { hasText: card }).locator('tbody tr', { hasText: row })
        .locator('.dropdown-trigger').click();
    await page.locator('.el-dropdown-menu:visible .el-dropdown-menu__item', { hasText: item }).click();
    await page.locator('.el-dialog__wrapper:not([style*="display: none"]) .el-dialog').waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
}

// ---------- Actualización ----------
// El entorno de docs no tiene token ni remoto de git: se simulan las respuestas del
// asistente. También evita correr de verdad migraciones o config:cache en el servidor de docs.
const UPDATE_PATH = '/auto-update';
const UPDATE_WIZARD = '.update-wizard-card';
const UPDATE_CHANGELOG = [
    ['2026-10-28', 'a41c9e2', 'feat(multiusuarios): permite vincular varias empresas a la vez'],
    ['2026-10-27', '9b07d51', 'fix(pagos): Pagar desbloquea la cuenta si no quedan órdenes vencidas'],
    ['2026-10-24', '3e8f1aa', 'feat(reseller): la contraseña de la empresa principal se copia a las vinculadas'],
    ['2026-10-21', 'c72d04b', 'fix(cuentas por cobrar): permite filtrar por todas las sucursales'],
    ['2026-10-18', '5f2a6e0', 'feat(almacenamiento): programación de limpieza por empresa'],
    ['2026-10-15', 'e19b3c7', 'fix(hotel): cobros del hotel alineados con las reglas de caja'],
];

async function mockUpdateApi(page) {
    const json = (body) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    await page.route(/\/auto-update\/(?!$)/, (route) => {
        const path = new URL(route.request().url()).pathname.replace(UPDATE_PATH, '');
        if (path.startsWith('/version')) return route.fulfill(json('v9.5.0'));
        if (path.startsWith('/changelog')) {
            return route.fulfill(json('<ul>' + UPDATE_CHANGELOG
                .map(([d, h, m]) => `<li><strong>${d}</strong> [${h}] - ${m}</li>`).join('') + '</ul>'));
        }
        if (path.startsWith('/pre-check')) {
            return route.fulfill(json({
                ready: true,
                token_valid: true, token_message: 'Token válido con acceso al repositorio',
                git_connected: true, git_message: 'Conexión con GitLab establecida',
                git_writable: true, git_writable_message: 'El usuario PHP (www-data) puede escribir en .git',
                has_git_dir: true, git_dir_message: 'Directorio .git presente en la aplicación',
                version_resolved: 'v9.5.0', version_message: 'Versión detectada: v9.5.0',
                setup_command: null,
            }));
        }
        if (path.startsWith('/branches')) return route.fulfill(json({ current: 'main', list: ['main'] }));
        if (path.startsWith('/pull')) {
            return route.fulfill(json({
                output: 'Updating a41c9e2..d83f20b\nFast-forward\n 12 files changed, 348 insertions(+), 41 deletions(-)',
                already_up_to_date: false, composer_lock_changed: false, restored_paths: [], cleaned_paths: [],
            }));
        }
        if (path.startsWith('/artisan/migrate/tenant')) return route.fulfill(json('Tenants migrados: 3'));
        if (path.startsWith('/artisan/migrate')) return route.fulfill(json('Nothing to migrate.'));
        if (path.startsWith('/artisan/config-cache')) return route.fulfill(json('Configuration cached successfully.'));
        if (path.startsWith('/artisan/cache-clear')) return route.fulfill(json('Application cache cleared.'));
        if (path.startsWith('/artisan/clear')) return route.fulfill(json('Compiled views cleared!\nRoute cache cleared!'));
        return route.fulfill(json(''));
    });
}

async function runUpdateChecks(page) {
    await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Comenzar Comprobaciones' }).click();
    await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Siguiente: Seleccionar Rama' }).waitFor();
    await page.waitForTimeout(600);
}

// ---------- Backup ----------
const BACKUP_PATH = '/backup';
const BACKUP_GENERATE = { tag: '.content-body .card', has: 'Clientes a respaldar' };
const BACKUP_FTP = { tag: '.content-body .card', has: 'Por seguridad, los datos FTP' };
const BACKUP_TRAY = { tag: '.content-body .card', has: 'Bandeja de descargas' };
// Las tarjetas llegan al borde derecho: con un ancho fijo el recorte se estabiliza
const BACKUP_CSS = '.content-body > div { width: 1180px !important; }';

// En macOS df no tiene --output y el dato queda vacío: se completa con un valor de ejemplo
async function fillBackupDiskInfo(page) {
    await page.evaluate(() => {
        const tile = [...document.querySelectorAll('.stat-tile')].find((el) => el.textContent.includes('Disponible en disco'));
        const value = tile && tile.querySelector('.stat-tile__value');
        if (value && !/\d/.test(value.textContent)) value.textContent = '38G';
    });
}

async function chooseBackupClient(page, name) {
    const card = page.locator('.content-body .card', { hasText: 'Clientes a respaldar' });
    await card.locator('.el-radio-button', { hasText: 'Un cliente' }).click();
    await card.locator('.el-select input').click();
    await page.waitForTimeout(500);
    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: name }).last().click();
    await page.waitForTimeout(400);
    await page.evaluate(() => document.activeElement?.blur());
}

// ---------- Configuración ----------
const CONFIG_PATH = '/configurations';
const CONFIG_IMG = PANEL_ADMIN_IMG + '/../configuracion/img';
const CONFIG_MENU = '.content-body .col-lg-3 .card';
const CONFIG_CARD = (title) => ({ tag: '.content-body .col-lg-9 .card', has: title });
// Las tarjetas ocupan el ancho que deja el menú: se fija para que quepan en la doc
const CONFIG_CSS = '.content-body > .row { width: 1180px !important; }';

async function openConfigCategory(page, label) {
    await page.setViewportSize({ width: 1280, height: 1400 });
    await page.locator(`${CONFIG_MENU} .el-menu-item`, { hasText: label }).click();
    await page.waitForTimeout(700);
}

// ---------- Información ----------
const INFO_PATH = '/information';
const INFO_PHP = { tag: '.content-body .card', has: 'Datos de PHP' };
const INFO_SERVER = { tag: '.content-body .card', has: 'CPU %' };

// ---------- Paso a paso: registro de invitados ----------
const PASO_IMG = PANEL_ADMIN_IMG + '/../paso-a-paso/img';
const REGISTER_PATH = '/register';
const REGISTER_FORM = '.auth__container';
const regField = (label) => ({ tag: '.form-group', has: label, within: REGISTER_FORM });

// Respuestas simuladas: no consulta SUNAT ni crea la empresa de verdad
async function mockGuestRegister(page) {
    const json = (body) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    await page.route('**/register/check-ruc/**', (r) => r.fulfill(json({ success: true, available: true, message: 'RUC disponible.' })));
    await page.route('**/register/check-subdomain/**', (r) => r.fulfill(json({ success: true, available: true, message: 'Subdominio disponible.' })));
    await page.route('**/register/service/ruc/**', (r) => r.fulfill(json({ success: true, data: { name: 'INVERSIONES COSTA VERDE S.A.C.', trade_name: null } })));
    await page.route('**/register/register', (r) => r.fulfill(json({ success: true, message: 'Cuenta registrada correctamente.' })));
}

async function fillGuestRegister(page) {
    await page.setViewportSize({ width: 1280, height: 1000 });
    const group = (label) => page.locator(`${REGISTER_FORM} .form-group`, { hasText: label }).first();
    await group('RUC').locator('input').first().fill('20611223344');
    await page.locator(`${REGISTER_FORM} button`, { hasText: 'SUNAT' }).click();
    await page.waitForTimeout(800);
    await group('Nombre de subdominio').locator('input').fill('costaverde');
    await group('Correo de acceso').locator('input').fill('gerencia@costaverde.pe');
    await group('Contraseña').locator('input').fill('CostaVerde2026');
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.activeElement?.blur());
}

// ---------- Paso a paso: buscador de comprobantes ----------
const SEARCH_WIDGET_PATH = '/consultas/widget/pro9.test';
const SEARCH_CARD = '.search-card';

// Boleta real de la base demo (Comercial Andina): la búsqueda devuelve resultado
async function fillPublicSearch(page) {
    await page.fill('#ruc_emisor', '20601234567');
    await page.fill('#series', 'BB01');
    await page.fill('#number', '1');
    await page.fill('#total', '267.13');
    await page.fill('#customer_number', '99999999');
    await page.evaluate(() => { document.querySelector('#date_of_issue').value = '2026-01-01'; });
    await page.evaluate(() => document.activeElement?.blur());
}

// Asigna datos al formulario de un componente Vue (para campos de editor enriquecido)
async function setVueForm(page, cardText, values) {
    await page.evaluate(({ cardText, values }) => {
        const card = [...document.querySelectorAll('.card')].filter((c) => c.innerText.includes(cardText)).pop();
        let el = card; while (el && !(el.__vue__ && el.__vue__.form)) el = el.parentElement;
        Object.assign(el.__vue__.form, values);
    }, { cardText, values });
    await page.waitForTimeout(800);
}

// ---------- Configuración: Mozo y Vendeya ----------
const MOZO_PATH = '/configurations/mozo';
const BRANDING_PANEL = (app) => ({ tag: '.branding-panel', has: `Configuración de ${app}` });

// ---------- Centro de ayuda ----------
// El panel de ayuda va pegado al borde y la página de atrás se cuela en el recorte:
// se fija su tamaño y se ocultan el resto de elementos
const HELP_DRAWER_CSS = 'body { width: 1280px !important; } .el-drawer__wrapper { right: auto !important; bottom: auto !important; width: 1280px !important; height: 900px !important; }';
const HELP_HIDE_PAGE = 'body * { visibility: hidden !important; } .el-drawer__wrapper, .el-drawer__wrapper *, #docs-annotations, #docs-annotations * { visibility: visible !important; } .el-drawer__container { background: transparent !important; } .el-drawer__wrapper { background: transparent !important; } .v-modal { display: none !important; }';

// ---------- Servicios Extras ----------
// El entorno de docs no tiene el servicio ApiDocs contratado: se simulan las respuestas
const EXTRA_PATH = '/extra-services';
const EXTRA_CARD = '.content-body .card';

async function mockExtraServices(page, active) {
    const json = (body) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    await page.route('**/extra-services/records', (r) => r.fulfill(json({
        data: { isActiveApidocs: active, urlObtainApidocs: 'https://apidocs.example/adquirir' },
    })));
    await page.route('**/extra-services/apidocs/usage/records**', (r) => r.fulfill(json({
        success: true,
        data: {
            system_usage: [{ quantity: 42, month: '2026-10' }],
            clients: [
                { client_id: 1, client_name: 'Comercial Andina S.A.C.', hostname: 'andina.tudominio.com', quantity: 318, month: '2026-10' },
                { client_id: 2, client_name: 'El Buen Sabor E.I.R.L.', hostname: 'buensabor.tudominio.com', quantity: 127, month: '2026-10' },
                { client_id: 3, client_name: 'Ferretería Los Andes S.R.L.', hostname: 'losandes.tudominio.com', quantity: 64, month: '2026-10' },
            ],
            pagination: { current_page: 1, per_page: 10, total: 3, last_page: 1 },
            quota: { monthly_limit: 5000, daily_limit: 500, overflow_days: 3, updated_at: '2026-10-30T09:15:00-05:00' },
            current_usage: { monthly: 551, daily: 38, overflow_used: 0, period: { month: '2026-10', day: '2026-10-30' } },
        },
    })));
}

// ---------- Logs ----------
const LOGS_PATH = '/logs';
// Entradas de ejemplo: los logs reales del entorno de docs tienen datos internos
const LOG_DEMO_ROWS = [
    ['error', 'text-danger', '2026-10-30 10:42:18', 'Error al enviar el comprobante F001-245 de 20601234567 a SUNAT: cURL error 28: Operation timed out after 30001 milliseconds'],
    ['warning', 'text-warning', '2026-10-30 10:40:03', 'Espacio en disco por debajo del 15 %: quedan 34.2 GB'],
    ['error', 'text-danger', '2026-10-30 09:58:41', 'SQLSTATE[HY000] [2002] Connection refused (SQL: select * from `configurations` limit 1)'],
    ['info', 'text-info', '2026-10-30 09:30:00', 'Backup encolado para El Buen Sabor E.I.R.L.'],
    ['info', 'text-info', '2026-10-30 02:14:07', 'Backup docsdemo_andina generado en storage/app/backups/zip/docsdemo_andina_20261030_020000.zip'],
    ['info', 'text-info', '2026-10-30 02:00:00', 'Limpieza programada de Comercial Andina S.A.C.: 135 archivo(s) eliminados'],
];

async function fillDemoLogs(page) {
    await page.evaluate((rows) => {
        const tbody = document.querySelector('tbody');
        const template = tbody.querySelector('tr');
        tbody.innerHTML = '';
        rows.forEach(([level, color, date, content], i) => {
            const tr = template.cloneNode(true);
            tr.className = i % 2 ? 'even' : 'odd';
            const [lvl, ctx, dt, txt] = tr.querySelectorAll('td');
            lvl.className = 'nowrap ' + color;
            [...lvl.childNodes].filter((n) => n.nodeType === 3).forEach((n) => n.remove());
            lvl.append('\u00a0\u00a0' + level);
            ctx.textContent = 'production';
            dt.textContent = date;
            txt.textContent = content;
            tbody.appendChild(tr);
        });
        const info = document.querySelector('.dataTables_info');
        if (info) info.textContent = 'Showing 1 to 6 of 6 entries';
        const pages = document.querySelector('.dataTables_paginate');
        if (pages) pages.style.visibility = 'hidden';
    }, LOG_DEMO_ROWS);
}

// ---------- Reportes ----------
const REPORTS_LIST_PATH = '/reports/list';
const LOCKOUT_PATH = '/reports/report-login-lockout';
const PASSWORD_REPORT_PATH = '/reports/user-not-change-password';
const ACCOUNTING_PATH = '/accounting';

// Bloqueos de ejemplo: la base demo no tiene intentos fallidos registrados
async function mockLockouts(page) {
    const row = (date_time, request_email, ip, city) => ({
        date_time, request_email, ip,
        system_activity_log_type_description: 'Bloqueo de inicio de sesión',
        location: { country_code: 'PE', country_name: 'Peru', region_code: 'LIM', region_name: 'Lima', city_name: city, timezone: 'America/Lima' },
        device_name: 'Windows 10', device_type_description: 'Computadora', platform_description: 'Windows', browser_description: 'Chrome',
    });
    await page.route('**/report-login-lockout/records**', (r) => r.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({
            data: [
                row('30/10/2026 08:47:12', 'vendedor@andina.example', '190.237.14.82', 'Lima'),
                row('28/10/2026 19:03:55', 'caja@andina.example', '181.65.120.9', 'Ate'),
            ],
            meta: { current_page: 1, last_page: 1, per_page: 20, total: 2 },
            links: {},
        }),
    }));
}

async function openReportRow(page, clientName, button) {
    await page.setViewportSize({ width: 1400, height: 1100 });
    await page.locator('tbody tr', { hasText: clientName }).locator('button', { hasText: button }).click();
    await page.locator('.el-dialog__wrapper:not([style*="display: none"]) .el-dialog').waitFor();
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
}

// ---------- Facturador: Empieza aquí ----------
const FACT_IMG = (folder) => `resources/docs/tenant/${folder}/img`;
// Administradora de la demo: ve todos los módulos
const ANDINA_ADMIN = {
    baseUrl: `http://andina.${HOST}:${process.env.DOCS_PORT || 8099}`,
    login: { email: 'rosa@comercialandina.pe', password: '123456' },
};
const ICONS_JSON = fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../public/json/icons/icons.json'), 'utf8');

// Los accesos directos de la barra superior dibujan sus íconos antes de cargarlos y la primera
// visita muestra "Icono no disponible": se precargan como si ya se hubiera entrado antes
async function preloadTenantIcons(page) {
    await page.addInitScript((icons) => { try { localStorage.setItem('icons', icons); } catch (e) { /* sin acceso */ } }, ICONS_JSON);
}

// Pantalla completa del facturador fijada a 1280×900, para recortes de toda la ventana
const TENANT_FULL_CSS = '#systemAdsToolbar { display: none !important; } html, body { height: 900px !important; overflow: hidden !important; }';

async function waitDashboard(page) {
    await page.locator('.wg-card', { hasText: 'Ventas del periodo' }).first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(2500);
}

const th = (text, within = CLIENTS_TABLE) => ({ tag: 'th', text, within });

// Bloques de columnas del listado (repartidos para que cada uno quepa en la doc a escala 1:1)
const CLIENT_COLUMN_BLOCKS = [
    {
        columns: ['#', 'Hostname', 'Bloquear cuenta', 'Nombre', 'RUC', 'Plan'],
        numbered: ['Hostname', 'Bloquear cuenta', 'Nombre', 'RUC', 'Plan'],
        first: 1,
        alt: 'Listado de Clientes con las columnas Hostname, Bloquear cuenta, Nombre, RUC y Plan numeradas del 1 al 5',
    },
    {
        columns: ['#', 'Correo', 'Entorno', 'Notificaciones', 'Comprobantes Ciclo Facturación'],
        numbered: ['Correo', 'Entorno', 'Notificaciones', 'Comprobantes Ciclo Facturación'],
        first: 6,
        alt: 'Listado de Clientes con las columnas Correo, Entorno, Notificaciones y Comprobantes Ciclo Facturación numeradas del 6 al 9',
    },
    {
        columns: ['#', 'Usuarios', 'Mensajes WhatsApp', 'F.Creación', 'Acciones'],
        numbered: ['Usuarios', 'Mensajes WhatsApp', 'F.Creación', 'Acciones'],
        first: 10,
        alt: 'Listado de Clientes con las columnas Usuarios, Mensajes WhatsApp, F.Creación y Acciones numeradas del 10 al 13',
    },
];


// ---------- Manual de usuario (facturador de una empresa de demo) ----------

// Empresa de demo de la base aislada de docs; se captura como vendedor (lo que ve un cajero)
const ANDINA = {
    baseUrl: `http://andina.${HOST}:${process.env.DOCS_PORT || 8099}`,
    login: { email: 'vendedor@andina.example', password: '123456' },
};
const USUARIO_IMG = 'resources/docs/usuario/img';
// El banner promocional tapa el encabezado de las páginas del facturador; la barra superior
// (accesos NC/POS/ME, ayuda, modo demo) asoma en el aire de los recortes
const TENANT_CSS = '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; }';
// La vista previa del PDF no carga en el navegador sin interfaz: se oculta y la ventana se angosta
const POS_SUCCESS_CSS = `
.pos-success__preview { display: none !important; }
.pos-success__side { width: 100% !important; max-width: none !important; flex: 1 1 auto !important; }
`;
const POS_DOC_CARD = '.pos-card:has(.pos-doctype)';
const POS_PAY_CARD = '.pos-card:has(.pos-method-grid)';
const DROPDOWN = '.el-dropdown-menu';

// Productos/Servicios → Productos → Importar → Productos
async function openProductsImport(page) {
    await page.locator('button.dropdown-toggle', { hasText: 'Importar' }).first().click();
    await page.locator('.dropdown-menu.show a.dropdown-item', { hasText: 'Productos' }).first().click();
    await page.locator('.imp-format').waitFor();
    await page.waitForTimeout(800);
}

async function posOpenCatalog(page) {
    await page.getByText('Todos', { exact: true }).first().click();
    await page.waitForSelector('input[placeholder="Buscar productos"]');
    await page.waitForTimeout(1200);
}

async function posAddItems(page, names) {
    for (const name of names) {
        // El catálogo puede mostrar la marca después del nombre: "Arroz Costeño Extra 5 kg - Costeño"
        const tile = page.locator('span', { hasText: name }).filter({ hasText: new RegExp('^\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first();
        // Con muchos productos el que se busca puede no estar en la primera página del catálogo
        if (!(await tile.isVisible())) {
            const search = page.locator('input[placeholder="Buscar productos"]');
            await search.fill(name); await page.waitForTimeout(1500);
        }
        await tile.click();
        await page.waitForTimeout(600);
    }
    await page.locator('input[placeholder="Buscar productos"]').fill('');
}

async function posSelectCustomer(page, query) {
    const input = page.locator('input[placeholder="Seleccione un cliente"]');
    await input.click();
    await input.pressSequentially(query, { delay: 80 });
    await page.waitForTimeout(1500);
    await page.locator('.el-select-dropdown__item:visible').first().click();
    await page.waitForTimeout(600);
}

// Carrito → pantalla de cobro con el tipo de comprobante elegido
async function posToPayment(page, { items, customer, doc }) {
    await posOpenCatalog(page);
    await posAddItems(page, items);
    await posSelectCustomer(page, customer);
    await page.getByRole('button', { name: /PAGAR/ }).first().click();
    await page.waitForSelector('.pos-doctype');
    await page.locator('.pos-doctype').getByText(doc, { exact: true }).click();
    await page.waitForTimeout(800);
}

async function posPayCashExact(page) {
    await page.locator('.pos-method-tile', { hasText: 'Efectivo' }).click();
    await page.getByRole('button', { name: 'Importe exacto' }).click();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /CONFIRMAR PAGO/ }).click();
    await page.waitForSelector('.pos-success', { timeout: 30000 });
    await page.waitForTimeout(1500);
}

async function openFirstRowMenu(page, trigger) {
    await page.locator(trigger).first().click({ force: true });
    await page.locator(`${DROPDOWN}:visible`).first().waitFor();
    await page.waitForTimeout(300);
}

async function clickMenuItem(page, text) {
    await page.locator(`${DROPDOWN}:visible li`, { hasText: text }).first().click();
}

const SALE = { items: ['Arroz Costeño Extra 5 kg', 'Aceite Primor 1 L', 'Coca Cola 1.5 L', 'Coca Cola 1.5 L'], customer: '4587' };
const menuItem = (text) => ({ tag: 'li', has: text, within: DROPDOWN });


// Marketplace (tools/tutorials/fixtures/marketplace-demo.sql: Residencial Los Álamos con 3
// tiendas aprobadas, 2 pendientes y una denuncia abierta). Requiere ENABLE_MARKETPLACE=true.
const MKT_PATH = '/marketplace/admin';
const MKT_TABLE = '.el-tab-pane:not([style*="display: none"]) table';
const MKT_CSS = '.mkt-cookies { display: none !important; }';

const marketplaceShots = [
    {
        name: 'marketplace-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Marketplace con el estado Publicado (1), el botón Ver el marketplace (2) y las pestañas Tiendas, Denuncias, Categorías y Ajustes (3)',
        path: MKT_PATH,
        ready: '#tab-stores',
        before: async (page) => { await page.setViewportSize({ width: 1200, height: 900 }); },
        css: '.content-body { width: 900px !important; max-width: 900px !important; } .sidebar-left, header.header { visibility: hidden !important; }',
        crop: ['header.page-header', '.el-tabs__header'],
        markers: [
            { n: 1, target: '.mkt-state', placement: 'right' },
            { n: 2, target: { tag: 'button', has: 'Ver el marketplace' }, placement: 'left' },
            { n: 3, target: '#tab-stores', placement: 'left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-ajustes',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña Ajustes con el interruptor Marketplace publicado (1), el Nombre de la comunidad (2), el Titular de la portada con su remate (3), los saludos de WhatsApp (4), el Bloqueo automático por denuncias (5), el Umbral del ranking (6), los Motivos de denuncia (7) y el botón Guardar ajustes (8)',
        path: MKT_PATH,
        ready: '#tab-settings',
        before: async (page) => {
            await page.setViewportSize({ width: 1440, height: 1200 });
            await page.click('#tab-settings');
            await page.waitForSelector('.mkt-switch');
        },
        crop: '.el-tab-pane:not([style*="display: none"]) form',
        markers: [
            { n: 1, target: '.mkt-switch', placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Nombre de la comunidad' }, placement: 'left' },
            { n: 3, target: { tag: 'label', has: 'Titular de la portada' }, placement: 'left' },
            { n: 4, target: { tag: 'label', has: 'Saludo de WhatsApp' }, placement: 'left' },
            { n: 5, target: { tag: 'label', has: 'Bloqueo automático' }, placement: 'left' },
            { n: 6, target: { tag: 'label', has: 'Umbral del ranking' }, placement: 'left' },
            { n: 7, target: { tag: 'label', has: 'Motivos de denuncia' }, placement: 'left' },
            { n: 8, target: { tag: 'button', has: 'Guardar ajustes' }, placement: 'left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-tiendas',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña Tiendas con cinco tiendas: la flecha para ver el catálogo (1), el estado Pendiente (2), las Denuncias (3), las Recomendaciones (4) y el menú de acciones (5)',
        path: MKT_PATH,
        ready: '#tab-stores',
        before: async (page) => {
            await page.setViewportSize({ width: 1440, height: 900 });
            await page.waitForSelector('tr:has-text("Minimarket El Álamo")');
        },
        crop: MKT_TABLE,
        markers: [
            { n: 1, target: { tag: '.mkt-expand', has: '', within: { tag: 'tr', has: 'Minimarket El Álamo' } }, placement: 'left' },
            { n: 2, target: { tag: '.badge', has: 'Pendiente', within: { tag: 'tr', has: 'Minimarket El Álamo' } }, placement: 'left' },
            { n: 3, target: { tag: '.badge-danger', has: '', within: { tag: 'tr', has: 'Botica Vecinal' } }, placement: 'left' },
            { n: 4, target: { tag: '.badge-success', has: '23' }, placement: 'left' },
            { n: 5, target: { tag: '.dropdown-trigger', has: '', within: { tag: 'tr', has: 'Minimarket El Álamo' } }, placement: 'left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-catalogo',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Catálogo de Minimarket El Álamo desplegado bajo su fila, con cuatro productos, el botón Bloquear de cada uno (1) y el enlace Ver todo el catálogo (2)',
        path: MKT_PATH,
        ready: '#tab-stores',
        before: async (page) => {
            await page.setViewportSize({ width: 1440, height: 900 });
            await page.click('tr:has-text("Minimarket El Álamo") .mkt-expand');
            await page.waitForSelector('.mkt-catalog img');
            await page.waitForTimeout(800);
        },
        crop: [{ tag: 'tr', has: 'Minimarket El Álamo' }, '.mkt-catalog-row'],
        markers: [
            { n: 1, target: { tag: 'button', has: 'Bloquear', within: '.mkt-catalog-row' }, placement: 'left' },
            { n: 2, target: { tag: '.mkt-catalog__footer *', has: 'Ver todo el catálogo' }, placement: 'left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-denuncias',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña Denuncias con tres denuncias abiertas de la Amoxicilina de Botica Vecinal: el producto (1), el Motivo (2), las Acumuladas (3) y el menú de acciones (4)',
        path: MKT_PATH,
        ready: '#tab-reports',
        before: async (page) => {
            await page.setViewportSize({ width: 1440, height: 900 });
            await page.click('#tab-reports');
            await page.waitForSelector('tr:has-text("Amoxicilina")');
        },
        crop: MKT_TABLE,
        markers: [
            { n: 1, target: { tag: 'strong', has: 'Amoxicilina' }, placement: 'left' },
            { n: 2, target: { tag: 'td', text: 'Información falsa' }, placement: 'left' },
            { n: 3, target: { tag: '.badge', has: '3', within: { tag: 'tr', has: 'Información falsa' } }, placement: 'left' },
            { n: 4, target: { tag: '.dropdown-trigger', has: '', within: { tag: 'tr', has: 'Información falsa' } }, placement: 'left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-portada',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Portada pública del marketplace de Residencial Los Álamos con el titular, el buscador (1), las pestañas Productos y Tiendas (2), las categorías (3) y las tarjetas de productos con foto, precio y tienda (4)',
        path: '/marketplace',
        css: MKT_CSS + '.mkt-grid > :nth-child(n+5) { display: none !important; }',
        ready: 'article.mkt-card',
        before: async (page) => { await page.setViewportSize({ width: 1280, height: 1000 }); await page.waitForTimeout(800); },
        crop: ['.mkt-search-band', '.mkt-toolbar', '.mkt-grid'],
        markers: [
            { n: 1, target: '.mkt-search', placement: 'left' },
            { n: 2, target: '.tabs-line', placement: 'left' },
            { n: 3, target: '.mkt-pills', placement: 'left' },
            { n: 4, target: 'article.mkt-card', placement: 'top-left' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'marketplace-contacto',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Ventana Antes de abrir WhatsApp con Tu nombre (1), Tu WhatsApp (2), la casilla No soy un robot (3) y el botón Generar enlace de WhatsApp (4)',
        path: '/marketplace',
        css: MKT_CSS,
        ready: 'article.mkt-card',
        before: async (page) => {
            await page.click('article.mkt-card:has-text("Lomo saltado") .mkt-card__media');
            await page.click('.mkt-modal__cta');
            await page.waitForSelector('.mkt-gate__box');
            await page.waitForTimeout(500);
        },
        crop: '.mkt-gate__box',
        markers: [
            { n: 1, target: { tag: 'label', has: 'Tu nombre', within: '.mkt-gate__box' }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Tu WhatsApp', within: '.mkt-gate__box' }, placement: 'left' },
            { n: 3, target: '.mkt-gate__captcha', placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Generar enlace', within: '.mkt-gate__box' }, placement: 'left' },
        ],
    },
];

export const shots = [
    ...marketplaceShots,
    // ---------- Importar productos con series y lotes (tenant/esenciales/productos-servicios) ----------
    {
        name: 'importar-series-lotes-01',
        docImgDir: FACT_IMG('productos'),
        alt: 'Ventana Importar productos con las columnas del archivo y la casilla Incluir hoja de series marcada junto a Descargar formato',
        ...ANDINA_ADMIN,
        path: '/items',
        css: TENANT_CSS,
        before: async (page) => {
            await page.setViewportSize({ width: 1280, height: 1300 });
            await openProductsImport(page);
            await page.getByText('Incluir hoja de series').click();
            await page.locator('.imp-format').scrollIntoViewIfNeeded();
        },
        crop: ['.imp-format'],
        highlights: [{ tag: 'label', has: 'Incluir hoja de series' }, { tag: 'a', has: 'Descargar formato con estas' }],
    },
    {
        name: 'importar-series-lotes-02',
        docImgDir: FACT_IMG('productos'),
        alt: 'Archivo productos-con-series-y-lotes.xlsx procesado en la Oficina Principal con 2 productos creados y 3 series registradas',
        ...ANDINA_ADMIN,
        path: '/items',
        // El detalle del resultado se recorta a 2 líneas en pantalla: completo para la captura
        css: TENANT_CSS + '.imp-status__message { -webkit-line-clamp: unset !important; display: block !important; max-height: none !important; overflow: visible !important; }',
        before: async (page) => {
            await page.setViewportSize({ width: 1280, height: 1300 });
            await openProductsImport(page);
            await page.locator('.imp-files input[type=file]').setInputFiles(new URL('./fixtures/productos-con-series-y-lotes.xlsx', import.meta.url).pathname);
            await page.locator('.imp-table .el-select').first().click();
            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Oficina' }).first().click();
            await page.getByRole('button', { name: /Procesar/ }).click();
            await page.locator('.imp-status--success, .imp-status--error').first().waitFor({ timeout: 60000 });
            await page.locator('.imp-table').scrollIntoViewIfNeeded();
        },
        crop: ['.imp-table'],
        highlights: ['.imp-status__message'],
    },
    {
        name: 'importar-series-lotes-03',
        docImgDir: FACT_IMG('productos'),
        alt: 'Listado de Series con las tres series del celular Samsung Galaxy A15 importadas',
        ...ANDINA_ADMIN,
        path: '/item-lots',
        css: TENANT_CSS,
        ready: 'table tbody tr',
        crop: [{ tag: 'table', has: '356789104512301' }],
        highlights: [{ tag: 'tr', has: '356789104512301' }],
    },
    // ---------- Guía de puntos (tenant/ventas/casos-especiales) ----------
    {
        name: 'puntos-01',
        docImgDir: FACT_IMG('ventas/casos-especiales'),
        alt: 'Tarjeta Sistema por puntos con Habilitar sistema por puntos (1), Monto de venta (2) y N° de puntos (3), y en Descuento por puntos: Puntos (4), Equivalen a S/ (5), Mínimo de puntos para canjear (6) y Tope de descuento por venta (7)',
        ...ANDINA_ADMIN,
        path: '/advanced?tab=extra',
        css: TENANT_CSS,
        before: async (page) => {
            const card = page.locator('.card-body', { hasText: 'Sistema por puntos' }).last();
            await card.evaluate((el) => { el.id = 'docs-points-card'; });
            await card.scrollIntoViewIfNeeded();
            await page.waitForTimeout(400);
        },
        crop: ['#docs-points-card'],
        markers: [
            { n: 1, target: { tag: '*', text: 'Habilitar sistema por puntos', within: '#docs-points-card' }, placement: 'left', dx: -50 },
            { n: 2, target: { tag: 'label', has: 'Monto de venta', within: '#docs-points-card' }, placement: 'left' },
            { n: 3, target: { tag: 'label', has: 'N° de puntos', within: '#docs-points-card' }, placement: 'left' },
            { n: 4, target: { tag: 'label', text: 'Puntos', within: '#docs-points-card' }, placement: 'left' },
            { n: 5, target: { tag: 'label', has: 'Equivalen a S/', within: '#docs-points-card' }, placement: 'left' },
            { n: 6, target: { tag: 'label', has: 'Mínimo de puntos para canjear', within: '#docs-points-card' }, placement: 'left' },
            { n: 7, target: { tag: 'label', has: 'Tope de descuento por venta', within: '#docs-points-card' }, placement: 'left' },
        ],
    },
    {
        name: 'puntos-02',
        docImgDir: FACT_IMG('ventas/casos-especiales'),
        alt: 'Tarjeta Puntos de la pantalla de cobro con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: async (page) => {
            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
            // Se escribe con el mismo método que usan las flechas del campo (emite input y change)
            await page.waitForFunction(() => {
                const vm = document.querySelector('.pos-checkout__points .el-input-number')?.__vue__;
                return vm && vm.max >= 100 && !vm.inputNumberDisabled;
            }, null, { timeout: 15000 });
            await page.evaluate(() => document.querySelector('.pos-checkout__points .el-input-number').__vue__.setCurrentValue(100));
            await page.waitForTimeout(800);
        },
        crop: ['.pos-checkout__points'],
        markers: [
            { n: 1, target: { tag: '*', has: 'Puntos acumulados', within: '.pos-checkout__points' }, placement: 'left' },
            { n: 2, target: { tag: '*', has: 'Puntos por la compra', within: '.pos-checkout__points' }, placement: 'left' },
            { n: 3, target: { tag: '*', has: 'Canjear puntos', within: '.pos-checkout__points' }, placement: 'left' },
            { n: 4, target: { tag: '*', has: 'Descuento por puntos', within: '.pos-checkout__points' }, placement: 'left' },
        ],
    },
    {
        name: 'puntos-03',
        docImgDir: FACT_IMG('ventas/casos-especiales'),
        alt: 'Pestaña Puntos de la ficha del cliente con los puntos Acumulados (1), Canjeados (2) y el Saldo con su valor en soles (3)',
        ...ANDINA_ADMIN,
        path: '/persons/customers',
        css: TENANT_CSS,
        before: async (page) => {
            await page.locator('.customer-link', { hasText: 'María Fernanda' }).first().click();
            await page.locator('.person-detail-drawer .el-tabs__item', { hasText: 'Puntos' }).click();
            await page.waitForTimeout(1200);
        },
        crop: ['.person-detail-drawer .el-tab-pane:not([style*="display: none"])'],
        markers: [
            { n: 1, target: { tag: '*', text: 'Acumulados', within: '.person-detail-drawer' }, placement: 'left' },
            { n: 2, target: { tag: '*', text: 'Canjeados', within: '.person-detail-drawer' }, placement: 'left' },
            { n: 3, target: { tag: '*', text: 'Saldo', within: '.person-detail-drawer' }, placement: 'left' },
        ],
    },

    {
        name: 'dashboard-1',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Dashboard del Panel Reseller con las tarjetas de resumen, el gráfico de comprobantes por mes y la barra Listado de Clientes resaltada',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        // Solo el área principal: con barra lateral la imagen se reduciría demasiado en la doc
        css: ROW_AIR('.content-body header.page-header') + ROW_AIR('.row.px-2.mb-3') + ROW_AIR('.row.px-2.mb-md-4')
            + HIDE_PAGE_CHROME + 'header.header { visibility: hidden !important; }',
        crop: ['.content-body header.page-header', { tag: 'header', has: 'Listado de Clientes' }],
        highlights: [{ tag: 'header', has: 'Listado de Clientes' }],
    },
    {
        name: 'dashboard_kpi',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjetas de resumen del dashboard: Total Clientes, En Producción, En Demo, Total Comprobantes, Docs. este Mes y Con Alertas',
        path: '/dashboard',
        ready: '.shad-kpi',
        // Viewport angosto: 3 tarjetas por fila para que quepa a escala 1:1
        before: (page) => page.setViewportSize({ width: 960, height: 800 }),
        css: ROW_AIR('.row.px-2.mb-3') + HIDE_PAGE_CHROME,
        crop: ['.row.px-2.mb-3 > div:first-child .shad-kpi', '.row.px-2.mb-3 > div:last-child .shad-kpi'],
        maxWidth: 1300,
    },
    {
        name: 'dashboard_graficos',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Gráfico de comprobantes generados por mes junto a las donas Distribución por Entorno y Planes más usados',
        path: '/dashboard',
        ready: '.donut-card-title',
        // El encabezado del listado asoma en el aire del recorte
        css: ROW_AIR('.row.px-2.mb-md-4') + HIDE_PAGE_CHROME + '.row.mb-0.mt-3, #client-list { visibility: hidden !important; }',
        crop: '.row.px-2.mb-md-4',
        maxWidth: 1300,
    },
    {
        name: 'dashboard_filtros',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Filtros del Listado de Clientes: Buscar, Filtrar por Entorno, Filtrar por Plan y Estado de Cuenta',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        before: async (page) => {
            // Viewport angosto: 2 filtros por fila para que quepa a escala 1:1
            await page.setViewportSize({ width: 960, height: 800 });
            await page.click('.btn-show-filter');
            await page.locator('.filter-section').waitFor();
        },
        crop: ['.btn-filter-content', '.filter-section'],
        maxWidth: 1300,
    },
    {
        name: 'dashboard_columnas',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Menú Mostrar columnas abierto con la lista de columnas que se pueden activar o desactivar',
        path: '/dashboard',
        ready: '.data-table-visible-columns .el-button',
        before: async (page) => {
            // Alto suficiente para que el menú se abra completo, sin scroll interno
            await page.setViewportSize({ width: 1500, height: 2000 });
            await page.hover('.data-table-visible-columns .el-button');
            await page.locator('.clients-columns-dropdown-menu').waitFor({ state: 'visible' });
        },
        // El menú se abre con hover: el mouse se queda sobre el botón
        keepMouse: true,
        // Oculta el contenido que queda detrás del menú
        css: ROW_AIR('#client-list') + `
            .clients-columns-dropdown-menu { max-height: none !important; }
            .row.px-2, header.page-header, #client-list .card-body > *:not(.row) { visibility: hidden !important; }
            #client-list .table-responsive { visibility: hidden !important; }`,
        crop: ['.data-table-visible-columns', '.clients-columns-dropdown-menu'],
    },
    {
        name: 'dashboard_acciones',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Menú de acciones de un cliente con Editar, Acceso Maestro, Configurar Demo, Pagos, Estado de cuenta y Restablecer contraseña',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        before: async (page) => {
            await hideColumns(page, [...EXTRA_COLUMNS, 'Bloquear cuenta', 'Correo', 'Notificaciones', 'Comprobantes Ciclo Facturación', 'Usuarios']);
            await page.addStyleTag({ content: HIDE_TABLE_CONTROLS });
            await openRowMenu(page, 1);
        },
        crop: [CLIENTS_TABLE, '.el-dropdown-menu'],
    },
    {
        name: 'dashboard_demo',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Configuración de entornos para demos y pruebas con las opciones para crear, restaurar y restaurar automáticamente una demo',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        css: MODAL_CSS,
        before: (page) => openRowDialog(page, 'Configurar Demo', 'Configuración de entornos para demos y pruebas'),
        crop: DIALOG,
    },
    // Columnas visibles por defecto del listado, en tres imágenes (una por bloque).
    // Se arman los tres bloques en cada captura para que tengan el mismo ancho.
    ...CLIENT_COLUMN_BLOCKS.map((block, b) => ({
        name: `dashboard-2${'abc'[b]}`,
        docImgDir: PANEL_ADMIN_IMG,
        alt: block.alt,
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        before: async (page) => {
            await page.addStyleTag({ content: HIDE_TABLE_CONTROLS });
            await splitClientsTable(page, CLIENT_COLUMN_BLOCKS.map((x) => x.columns));
        },
        crop: `#docs-split-${b + 1}`,
        markers: block.numbered.map((text, i) => ({ n: block.first + i, target: th(text, `#docs-split-${b + 1}`) })),
    })),
    {
        name: 'resetear',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Menú Acciones abierto en la fila de Comercial Andina S.A.C. con la opción Restablecer contraseña resaltada',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        before: async (page) => {
            await hideColumns(page, [...EXTRA_COLUMNS, 'Bloquear cuenta', 'Correo', 'Notificaciones', 'Comprobantes Ciclo Facturación', 'Usuarios']);
            await page.addStyleTag({ content: HIDE_TABLE_CONTROLS });
            await openRowMenu(page, 1);
        },
        crop: [CLIENTS_TABLE, '.el-dropdown-menu'],
        highlights: [{ tag: 'li', has: 'Restablecer contraseña', within: '.el-dropdown-menu' }],
    },
    {
        name: 'pago1',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Órdenes de pago pendientes del cliente Comercial Andina S.A.C. con la mensualidad de noviembre de 2026',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        // Ancho máximo que cabe en la doc a escala 1:1; solo la descripción pasa a dos líneas
        css: MODAL_CSS + `.el-dialog { width: 704px !important; }
            .el-dialog .table td:nth-child(2) { white-space: normal !important; word-break: normal !important; }`,
        before: (page) => openRowDialog(page, 'Pagos', 'Órdenes de pago pendientes del cliente'),
        crop: DIALOG,
    },
    {
        name: 'dashboard_estado_cuenta',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Estado de cuenta de Comercial Andina S.A.C. sin deuda y con tres pagos confirmados en 2026',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        css: MODAL_CSS,
        before: (page) => openRowDialog(page, 'Estado de cuenta', 'Estado de cuenta'),
        crop: DIALOG,
    },
    {
        name: 'dashboard_editar',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Editar Cliente con plan, precio, periodo, información de contacto y las secciones Módulos, Entorno del sistema y Configuración de correo, esta última abierta',
        path: '/dashboard',
        ready: `${CLIENTS_TABLE} tbody tr`,
        css: MODAL_CSS,
        before: async (page) => {
            await openRowDialog(page, 'Editar', 'Editar Cliente');
            await setCollapse(page, DIALOG, ['Configuracion de correo']);
        },
        crop: DIALOG,
    },
    // ---------- Crear empresa (formulario Nuevo Cliente) ----------
    {
        name: 'crear-empresa-boton-nuevo',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Barra Listado de Clientes del dashboard con el botón Nuevo resaltado',
        path: '/dashboard',
        ready: NEW_BUTTON,
        before: (page) => page.setViewportSize({ width: 900, height: 800 }),
        css: '.sidebar-left { visibility: hidden !important; }' + ROW_AIR('header.page-header'),
        crop: { tag: 'header', has: 'Listado de Clientes' },
        highlights: [{ tag: 'button', has: 'Nuevo' }],
        maxWidth: 1300,
    },
    {
        name: 'crear-empresa-datos-principales',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Formulario Nuevo Cliente con los datos de Inversiones Sol del Sur S.A.C. y los campos numerados del 1 al 11, desde RUC hasta Régimen NRUS',
        path: '/dashboard',
        ready: NEW_BUTTON,
        css: NEW_CLIENT_CSS,
        before: openNewClient,
        crop: [`${DIALOG} .el-dialog__header`, field('Régimen NRUS')],
        markers: [
            ['RUC', 1], ['Nombre de la Empresa', 2], ['Nombre de Subdominio', 3], ['Correo de Acceso', 4],
            ['Contraseña', 5], ['Plan', 6], ['Perfil', 7], ['Precio', 8], ['Periodo', 9],
        ].map(([label, n]) => ({ n, target: field(label), placement: 'top-left' })).concat([
            { n: 10, target: { tag: '.el-checkbox', has: 'Limitar emisión de documentos', within: DIALOG }, placement: 'left' },
            { n: 11, target: { tag: '.form-group', has: 'Régimen NRUS', within: DIALOG }, placement: 'left' },
        ]),
    },
    {
        name: 'crear-empresa-modulos',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Sección Módulos del formulario Nuevo Cliente con el giro Restaurante elegido, los árboles Habilitar módulos y Habilitar apps y la casilla de listas de precios, numerados del 1 al 4',
        path: '/dashboard',
        ready: NEW_BUTTON,
        css: NEW_CLIENT_CSS + INSIDE_DIALOG_CSS,
        before: async (page) => {
            await openNewClient(page);
            await setCollapse(page, DIALOG, ['Módulos']);
            await page.locator(`${DIALOG} .el-radio`, { hasText: 'Restaurante' }).click();
            await page.waitForTimeout(500);
        },
        crop: { tag: '.el-collapse-item', has: 'Habilitar módulos', within: DIALOG },
        markers: [
            { n: 1, target: { tag: 'span', text: 'Giro de negocio (opcional)', within: DIALOG }, placement: 'left' },
            { n: 2, target: { tag: 'span', text: 'Habilitar módulos', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: 'span', text: 'Habilitar apps', within: DIALOG }, placement: 'left' },
            { n: 4, target: { tag: '.el-checkbox', has: 'listas de precios', within: DIALOG }, placement: 'left' },
        ],
    },
    {
        name: 'crear-empresa-entorno',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Sección Entorno del sistema con SOAP Tipo Producción y los campos de usuario secundario SUNAT y certificado digital numerados del 1 al 6',
        path: '/dashboard',
        ready: NEW_BUTTON,
        css: NEW_CLIENT_CSS,
        before: async (page) => {
            await openNewClient(page);
            await setCollapse(page, DIALOG, ['Entorno del sistema']);
            await chooseOption(page, 'SOAP Tipo', 'Producción');
            await formGroup(page, 'SOAP Usuario').locator('input').fill('20607654321FACTURA1');
            await formGroup(page, 'SOAP Password').locator('input').fill('Clave-SOL-1');
            await formGroup(page, 'Contraseña certificado').locator('input').fill('certificado');
            await blur(page);
        },
        crop: { tag: '.el-collapse-item', has: 'SOAP Envio', within: DIALOG },
        markers: [
            ['SOAP Envio', 1], ['SOAP Tipo', 2], ['SOAP Usuario', 3], ['SOAP Password', 4],
            ['Contraseña certificado', 5],
        ].map(([label, n]) => ({ n, target: field(label), placement: 'top-left' })).concat([
            // Encima del título, que no es flotante como el de los demás campos
            { n: 6, target: field('Certificado digital (.pfx)'), placement: 'top-left', dy: -14 },
        ]),
    },
    {
        name: 'crear-empresa-correo',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Sección Configuracion de correo con los datos SMTP de Gmail numerados del 1 al 6, la casilla para permitir el cambio a producción (7) y el botón Guardar (8)',
        path: '/dashboard',
        ready: NEW_BUTTON,
        css: NEW_CLIENT_CSS,
        before: async (page) => {
            await openNewClient(page);
            await setCollapse(page, DIALOG, ['Configuracion de correo']);
            await formGroup(page, 'Dirección del host de correo').locator('input').fill('smtp.gmail.com');
            await formGroup(page, 'Puerto del host de correo').locator('input').fill('465');
            await formGroup(page, 'Nombre de usuario de correo').locator('input').fill('comprobantes@soldelsur.pe');
            await formGroup(page, 'Contraseña del usuario de correo').locator('input').fill('clave-de-aplicacion');
            await chooseOption(page, 'Encriptación de correo', 'SSL');
            await blur(page);
        },
        crop: [{ tag: '.el-collapse-item', has: 'Dirección del host de correo', within: DIALOG }, `${DIALOG} .el-dialog__footer`],
        markers: [
            ['Dirección del host de correo', 1], ['Puerto del host de correo', 2], ['Nombre de usuario de correo', 3],
            ['Contraseña del usuario de correo', 4], ['Encriptación de correo', 5],
        ].map(([label, n]) => ({ n, target: field(label), placement: 'top-left' })).concat([
            { n: 6, target: { tag: '.form-group', has: 'Hacer prueba', within: DIALOG }, placement: 'top-left' },
            { n: 7, target: { tag: '.el-checkbox', has: 'Permitir a la empresa', within: DIALOG }, placement: 'left' },
            { n: 8, target: { tag: 'button', has: 'Guardar', within: DIALOG } },
        ]),
    },
    // ---------- Administradores ----------
    {
        name: 'administradores-listado',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla de administradores con tres usuarios de ejemplo y las columnas Nombre, Email, Módulos, Empresas, Crear Cliente, Estado y Acciones numeradas del 1 al 7',
        path: ADMINS_PATH,
        ready: `${ADMINS_TABLE} tbody tr`,
        css: '.btn-filter-content, .filter-section { display: none !important; } ' + `${ADMINS_TABLE} { width: auto !important; }`,
        crop: ADMINS_TABLE,
        markers: ['Nombre', 'Email', 'Módulos', 'Empresas', 'Crear Cliente', 'Estado', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: ADMINS_TABLE } })),
    },
    {
        name: 'administradores-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña General del formulario Nuevo Administrador con los datos de Ana Torres Vega y los campos numerados del 1 al 6',
        path: ADMINS_PATH,
        ready: `${ADMINS_TABLE} tbody tr`,
        css: ADMIN_DIALOG_CSS,
        before: async (page) => {
            await openAdminDialog(page);
            const d = page.locator(ADMIN_DIALOG);
            await d.locator('.form-group', { hasText: 'Nombre' }).locator('input').fill('Ana Torres Vega');
            await d.locator('.form-group', { hasText: 'Email' }).locator('input').fill('ana.torres@facturaperu.pe');
            await d.locator('.form-group', { hasText: /^\s*Contraseña/ }).locator('input').fill('Ana-Torres-2026');
            await d.locator('.form-group', { hasText: 'Confirmar contraseña' }).locator('input').fill('Ana-Torres-2026');
            await d.locator('.admin-can-create-clients-switch:visible').first().click();
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: ADMIN_DIALOG,
        markers: [
            { n: 1, target: { tag: '.admin-super-box', has: 'Super Administrador', within: ADMIN_DIALOG }, placement: 'top-left' },
            { n: 2, target: adminField('Nombre'), placement: 'top-left' },
            { n: 3, target: adminField('Email'), placement: 'top-left' },
            { n: 4, target: { tag: '.form-group', text: 'Contraseña', within: ADMIN_DIALOG }, placement: 'top-left' },
            { n: 5, target: adminField('Confirmar contraseña'), placement: 'top-left' },
            { n: 6, target: { tag: '.admin-can-create-clients-box', has: 'Permitir crear nuevos clientes', within: ADMIN_DIALOG }, placement: 'top-left' },
        ],
    },
    {
        name: 'administradores-modulos',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña Módulos del sistema de Lucía Fernández Torres con el switch Activar todos los módulos (1) y la lista de módulos (2), con Dashboard, Pagos y Planes marcados',
        path: ADMINS_PATH,
        ready: `${ADMINS_TABLE} tbody tr`,
        css: ADMIN_DIALOG_CSS,
        before: (page) => openAdminDialog(page, { edit: 'Lucía Fernández Torres', tab: 'Módulos del sistema' }),
        crop: ADMIN_DIALOG,
        markers: [
            { n: 1, target: { tag: '.admin-can-create-clients-box', has: 'Activar todos los módulos', within: ADMIN_DIALOG }, placement: 'top-left' },
            { n: 2, target: { tag: '.el-checkbox', text: 'Administradores', within: ADMIN_DIALOG }, placement: 'left' },
        ],
    },
    {
        name: 'administradores-clientes',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pestaña Clientes asignados de Lucía Fernández Torres con dos de tres empresas seleccionadas: buscador (1), botones de selección (2) y lista de empresas (3)',
        path: ADMINS_PATH,
        ready: `${ADMINS_TABLE} tbody tr`,
        css: ADMIN_DIALOG_CSS,
        before: (page) => openAdminDialog(page, { edit: 'Lucía Fernández Torres', tab: 'Clientes asignados' }),
        crop: ADMIN_DIALOG,
        markers: [
            { n: 1, target: `${ADMIN_DIALOG} .admin-clients-picker-search`, placement: 'top-left' },
            { n: 2, target: { tag: '.el-checkbox', has: 'Solo seleccionadas', within: ADMIN_DIALOG }, placement: 'left' },
            { n: 3, target: `${ADMIN_DIALOG} .admin-clients-picker-list`, placement: 'top-left' },
        ],
    },
    // ---------- Pagos ----------
    {
        name: 'pagos-resumen',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjetas de resumen de Pagos con los totales en soles de órdenes Pendiente, Pagado, Vencido y Anulado',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        before: (page) => page.setViewportSize({ width: 960, height: 800 }),
        css: HIDE_PAGE_CHROME + ROW_AIR(PAYMENT_CARDS),
        crop: PAYMENT_CARDS,
        maxWidth: 1300,
    },
    {
        name: 'pagos-listado',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla de órdenes de pago con seis órdenes de ejemplo en los cuatro estados y las columnas numeradas del 1 al 8, desde ID de orden hasta Acciones',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        css: PAYMENTS_TABLE_CSS,
        crop: PAYMENTS_TABLE,
        markers: ['ID de orden', 'Cliente', 'Monto', 'Fecha de vencimiento', 'Estado', 'Notificaciones', 'Link de pago', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: PAYMENTS_TABLE } })),
    },
    {
        name: 'pagos-nueva-orden',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Crear Orden de Pago Manual para Comercial Andina S.A.C. con los campos numerados del 1 al 4 y los botones Crear orden (5) y Crear y notificar Orden (6)',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: async (page) => {
            await page.setViewportSize({ width: 1280, height: 1200 });
            await page.click('button:has-text("Nueva Orden")');
            const d = page.locator(DIALOG);
            await d.waitFor();
            await d.locator('.form-group', { hasText: 'Empresa' }).locator('.el-select').click();
            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Comercial Andina' }).first().click();
            await d.locator('.form-group', { hasText: 'Fecha de vencimiento' }).locator('input').fill('2026-11-15');
            await page.keyboard.press('Enter');
            await d.locator('.form-group', { hasText: 'Monto' }).locator('input').fill('120.00');
            await d.locator('.form-group', { hasText: 'Concepto' }).locator('input').fill('Capacitación de usuarios');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: '.form-group', has: 'Empresa', within: DIALOG }, placement: 'top-left' },
            { n: 2, target: { tag: '.form-group', has: 'Fecha de vencimiento', within: DIALOG }, placement: 'top-left' },
            { n: 3, target: { tag: '.form-group', has: 'Monto', within: DIALOG }, placement: 'top-left' },
            { n: 4, target: { tag: '.form-group', has: 'Concepto', within: DIALOG }, placement: 'top-left' },
            { n: 5, target: { tag: 'button', text: 'Crear orden', within: DIALOG } },
            { n: 6, target: { tag: 'button', text: 'Crear y notificar Orden', within: DIALOG } },
        ],
    },
    {
        name: 'pagos-ficha-cliente',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Ficha de Comercial Andina S.A.C. al filtrar por cliente, con sus datos de contacto, totales por estado y datos del plan, y los botones Editar cliente (1) y Nueva orden (2)',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        before: async (page) => {
            await page.setViewportSize({ width: 960, height: 1000 });
            await filterPaymentsByClient(page, 'Comercial Andina S.A.C.');
            // Los filtros asoman en el aire del recorte (se ocultan después de usarlos)
            await page.addStyleTag({ content: '.btn-filter-content, .filter-section { visibility: hidden !important; }' });
        },
        css: HIDE_PAGE_CHROME + ROW_AIR('.card-filters-client') + '.card-filters-client strong { word-break: normal !important; }',
        crop: '.card-filters-client',
        markers: [
            { n: 1, target: '.card-filters-client button[title="Editar cliente"]' },
            { n: 2, target: '.card-filters-client button[title="Nueva orden"]' },
        ],
        maxWidth: 1300,
    },
    {
        name: 'pagos-editar-cliente',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Actualizar Información de Contacto y del Servicio de Comercial Andina S.A.C. con los campos numerados del 1 al 8',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; } .el-dialog .sub-title { margin-bottom: 18px; }',
        before: async (page) => {
            await filterPaymentsByClient(page, 'Comercial Andina S.A.C.');
            await page.setViewportSize({ width: 1280, height: 1200 });
            await page.click('.card-filters-client button[title="Editar cliente"]');
            await page.locator('.el-dialog__title:visible', { hasText: 'Actualizar Información' }).waitFor();
            await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
            await page.waitForTimeout(600);
        },
        crop: DIALOG,
        markers: ['Nombre', 'Correo', 'Whatsapp', 'Plan', 'Fecha de activación', 'Precio', 'Periodos', 'Fecha de finalización']
            .map((label, i) => ({ n: i + 1, target: { tag: '.form-group', has: label, within: DIALOG }, placement: 'top-left' })),
    },
    {
        name: 'pagos-tareas-automaticas',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Configuración de tareas automáticas con el CRON activo, 3 días antes del vencimiento, hora 09:00, notificaciones habilitadas y la plantilla de mensaje, numerados del 1 al 5',
        path: '/configurations#pagos',
        ready: '.form-days-cron',
        before: (page) => page.setViewportSize({ width: 1280, height: 1400 }),
        // La tarjeta va en la columna derecha, pegada al borde: se oculta la pasarela de pago
        // y se fija su columna a la izquierda con ancho fijo para que no crezca con el viewport
        css: HIDE_PAGE_CHROME + `.row > div:has(> .card):not(:has(.form-days-cron)) { display: none !important; }
            .row > div:has(> .card .form-days-cron) { flex: 0 0 680px !important; max-width: 680px !important; }`,
        crop: { tag: '.card', has: 'Configuración de tareas automáticas' },
        markers: [
            { n: 1, target: { tag: '.el-checkbox', has: 'Activar tareas automáticas CRON' }, placement: 'left' },
            { n: 2, target: '.form-days-cron', placement: 'top-left' },
            { n: 3, target: { tag: '.form-group', has: 'Hora para generar la orden' }, placement: 'top-left' },
            { n: 4, target: { tag: 'div', has: 'Habilitar notificaciones', within: { tag: '.card', has: 'Configuración de tareas automáticas' } }, placement: 'left' },
            { n: 5, target: '.message-editor-container', placement: 'top-left' },
        ],
    },
    // ---------- Vistas generales (área principal sin barra lateral ni cabecera) ----------
    {
        name: 'administradores-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Administradores con el listado de tres administradores de ejemplo y el botón Nuevo Administrador resaltado',
        path: ADMINS_PATH,
        ready: `${ADMINS_TABLE} tbody tr`,
        css: OVERVIEW_CSS + '.content-body > div > .card { margin-right: 24px !important; }',
        crop: ['.content-body header.page-header', '.content-body .card'],
        highlights: [{ tag: 'button', has: 'Nuevo Administrador' }],
        maxWidth: 1300,
    },
    {
        name: 'pagos-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Administración de pagos con las tarjetas de totales, el listado de órdenes y el botón Nueva Orden resaltado',
        path: PAYMENTS_PATH,
        ready: `${PAYMENTS_TABLE} tbody tr`,
        css: OVERVIEW_CSS + '.content-body .card { margin-right: 24px !important; }' + ROW_AIR(PAYMENT_CARDS),
        crop: ['.content-body header.page-header', '.content-body .card'],
        highlights: [{ tag: 'button', has: 'Nueva Orden' }],
        maxWidth: 1300,
    },
    // ---------- Multi Usuarios ----------
    {
        name: 'multiusuario-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Multi Usuarios con la ayuda ¿Qué hace este módulo?, el listado de usuarios con sus empresas vinculadas y el botón Vincular empresa resaltado',
        path: MULTI_PATH,
        ready: `${MULTI_TABLE} tbody tr`,
        css: OVERVIEW_CSS + ROW_AIR('.content-body .page-header') + '.content-body .card { margin-right: 24px !important; }',
        crop: ['.content-body .page-header', { tag: '.card', has: 'Empresas vinculadas' }],
        highlights: ['.page-header .btn-custom'],
        maxWidth: 1300,
    },
    {
        name: 'multiusuario-listado',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Listado de Multi Usuarios con Rosa Quispe Mamani y Luis Ccama Flores: columnas Usuario (1), Empresa principal (2) y Empresas vinculadas (3), botón para desvincular (4) y botón Vincular empresa de la fila (5)',
        path: MULTI_PATH,
        ready: `${MULTI_TABLE} tbody tr`,
        // Los filtros de la tabla asoman en el aire del recorte
        css: `${MULTI_TABLE} { width: auto !important; } .mu-table .el-select, .mu-table .el-input { visibility: hidden !important; }`,
        crop: MULTI_TABLE,
        markers: [
            { n: 1, target: { tag: 'th', text: 'Usuario', within: MULTI_TABLE } },
            { n: 2, target: { tag: 'th', text: 'Empresa principal', within: MULTI_TABLE } },
            { n: 3, target: { tag: 'th', text: 'Empresas vinculadas', within: MULTI_TABLE } },
            // Fila de Rosa: la X de su último vínculo y su botón para vincular otra empresa
            { n: 4, target: { tag: '.mu-chip-remove', has: '', within: { tag: 'tr', has: 'Rosa Quispe', within: MULTI_TABLE } } },
            { n: 5, target: { tag: '.mu-links-add', has: 'Vincular empresa', within: { tag: 'tr', has: 'Rosa Quispe', within: MULTI_TABLE } } },
        ],
    },
    {
        name: 'multiusuario-vincular',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Vincular otra empresa al usuario con el Vendedor de Comercial Andina (1), el selector de empresas (2), las dos empresas elegidas con su botón Quitar (3) y el botón Vincular 2 empresas (4)',
        path: MULTI_PATH,
        ready: `${MULTI_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; } .el-dialog p { word-break: normal !important; overflow-wrap: break-word; }',
        before: (page) => openLinkForm(page, 'vendedor@andina'),
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: '.form-group', has: '1. Usuario', within: DIALOG }, placement: 'top-left' },
            { n: 2, target: { tag: '.el-select', has: '', within: { tag: '.form-group', has: '2. Empresas', within: DIALOG } }, placement: 'top-left' },
            { n: 3, target: `${DIALOG} .mu-picked`, placement: 'top-left' },
            { n: 4, target: { tag: 'button', has: 'Vincular', within: `${DIALOG} .el-dialog__footer` } },
        ],
    },
    // ---------- Planes ----------
    {
        name: 'planes-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Planes con las tarjetas de los planes NRUS, Ilimitado, Básico y Pyme y el botón Nuevo resaltado',
        path: PLANS_PATH,
        ready: '.plan-card',
        css: OVERVIEW_CSS + ROW_AIR('.pricing-table'),
        crop: ['.content-body header.page-header', '.pricing-table'],
        highlights: [{ tag: 'button', has: 'Nuevo', within: '.content-body header.page-header' }],
        maxWidth: 1300,
    },
    {
        name: 'planes-tarjeta',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta del plan Pyme con la etiqueta Popular (1), el precio (2), las características (3), el switch Visible en listados (4) y los botones Eliminar plan y Editar plan (5)',
        path: PLANS_PATH,
        ready: '.plan-card',
        crop: PLAN_CARD('Pyme'),
        markers: [
            { n: 1, target: { tag: '.tag-popular', has: 'Popular', within: PLAN_CARD('Pyme') }, placement: 'center', dx: 70 },
            { n: 2, target: { tag: 'h1', has: '79', within: PLAN_CARD('Pyme') }, placement: 'center', dx: 52 },
            { n: 3, target: { tag: '.price-content', has: 'Características', within: PLAN_CARD('Pyme') }, placement: 'top-left' },
            { n: 4, target: { tag: '.plan-visibility', has: 'Visible en listados', within: PLAN_CARD('Pyme') }, placement: 'top-left' },
            { n: 5, target: { tag: '.plan-actions', has: 'Editar plan', within: PLAN_CARD('Pyme') }, placement: 'top-left' },
        ],
    },
    {
        name: 'planes-formulario',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Formulario Editar Plan del plan Básico con los campos numerados del 1 al 9, desde Nombre hasta Régimen NRUS',
        path: PLANS_PATH,
        ready: '.plan-card',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; width: 704px !important; }',
        before: (page) => openPlanForm(page, 'Básico'),
        crop: [`${DIALOG} .el-dialog__header`, `${DIALOG} .el-collapse`],
        markers: [
            ['Nombre', 1], ['Dias de prueba', 2], ['Precio', 3], ['Límite de usuarios', 4], ['Límite de documentos', 5],
            ['Límite de sucursales', 6], ['Límite de ventas mensual', 7], ['Límite de mensajes de WhatsApp', 8],
        ].map(([label, n]) => ({ n, target: { tag: '.form-group', has: label, within: DIALOG }, placement: 'top-left' })).concat([
            { n: 9, target: { tag: '.form-group', has: 'Régimen NRUS', within: DIALOG }, placement: 'left' },
        ]),
    },
    {
        name: 'planes-modulos',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Sección Módulos predeterminados sugeridos del plan Básico con el giro Básico elegido (1) y sus módulos marcados en Habilitar módulos (2) y Habilitar apps (3)',
        path: PLANS_PATH,
        ready: '.plan-card',
        css: MODAL_CSS + INSIDE_DIALOG_CSS + '.el-dialog { margin-top: 40px !important; width: 704px !important; }',
        before: async (page) => {
            await openPlanForm(page, 'Básico');
            await setCollapse(page, DIALOG, ['Módulos predeterminados sugeridos (Opcional)']);
            // Con un giro elegido se ven módulos marcados (no se guarda)
            await page.locator(`${DIALOG} .el-radio`, { hasText: 'Básico' }).click();
            await page.waitForTimeout(500);
        },
        crop: `${DIALOG} .el-collapse-item`,
        markers: [
            { n: 1, target: { tag: 'span', has: 'Giro de negocio', within: `${DIALOG} .el-collapse-item` }, placement: 'left' },
            { n: 2, target: { tag: 'span', text: 'Habilitar módulos', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: 'span', text: 'Habilitar apps', within: DIALOG }, placement: 'left' },
        ],
    },
    // ---------- Giros de negocio ----------
    {
        name: 'giros-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Giro de Negocio con el listado de giros Básico, Farmacia, Hotel, Restaurante y Ferretería y el botón Nuevo resaltado',
        path: TURNS_PATH,
        ready: `${TURNS_TABLE} tbody tr`,
        css: OVERVIEW_CSS + '.content-body > div > .card { width: 1000px !important; }',
        crop: ['.content-body header.page-header', '.content-body .card'],
        highlights: [{ tag: 'button', has: 'Nuevo', within: '.content-body header.page-header' }],
        maxWidth: 1300,
    },
    {
        name: 'giros-listado',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla de giros de negocio con las columnas Nombre, Descripción, Módulos, Apps, Activo y Acciones numeradas del 1 al 6',
        path: TURNS_PATH,
        ready: `${TURNS_TABLE} tbody tr`,
        css: `${TURNS_TABLE} { width: auto !important; }`,
        crop: TURNS_TABLE,
        markers: ['Nombre', 'Descripción', 'Módulos', 'Apps', 'Activo', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: TURNS_TABLE } })),
    },
    {
        name: 'giros-formulario',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Formulario Editar giro de negocio de Ferretería con Nombre (1), Descripción (2), Habilitar módulos (3), Habilitar apps (4), la casilla Activo (5) y el botón Guardar (6)',
        path: TURNS_PATH,
        ready: `${TURNS_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: (page) => openTurnForm(page, 'Ferretería'),
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: '.form-group', has: 'Nombre', within: DIALOG }, placement: 'top-left' },
            { n: 2, target: { tag: '.form-group', has: 'Descripción', within: DIALOG }, placement: 'top-left' },
            { n: 3, target: { tag: 'span', text: 'Habilitar módulos', within: DIALOG }, placement: 'left' },
            { n: 4, target: { tag: 'span', text: 'Habilitar apps', within: DIALOG }, placement: 'left' },
            { n: 5, target: { tag: '.el-checkbox', has: 'Activo', within: DIALOG }, placement: 'left' },
            { n: 6, target: { tag: 'button', has: 'Guardar', within: `${DIALOG} .el-dialog__footer` } },
        ],
    },
    // ---------- Facturación masiva ----------
    {
        name: 'facturacion-masiva-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Facturas Masivas con los botones Subir Facturas (1), Exportar Excel (2) y Filtros (3) y el listado de comprobantes emitidos',
        path: MASSIVE_PATH,
        ready: `${MASSIVE_TABLE} tbody tr`,
        css: OVERVIEW_CSS + '.content-body .card { width: 1100px !important; }',
        crop: ['.content-body header.page-header', '.content-body .card'],
        markers: [
            { n: 1, target: { tag: 'button', has: 'Subir Facturas', within: MASSIVE_HEADER } },
            { n: 2, target: { tag: 'button', has: 'Exportar Excel', within: MASSIVE_HEADER } },
            { n: 3, target: { tag: 'button', has: 'Filtros', within: MASSIVE_HEADER } },
        ],
        maxWidth: 1300,
    },
    {
        name: 'facturacion-masiva-listado',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla de comprobantes masivos con las columnas Emisión, Emisor, Cliente, Número, Estado, T.Gravado, T.IGV, Total y Acciones numeradas del 1 al 9',
        path: MASSIVE_PATH,
        ready: `${MASSIVE_TABLE} tbody tr`,
        css: `${MASSIVE_TABLE} { width: auto !important; } .table-responsive { overflow: visible !important; } ${MASSIVE_TABLE} td:last-child { white-space: nowrap; }`,
        crop: MASSIVE_TABLE,
        markers: ['Emisión', 'Emisor', 'Cliente', 'Número', 'Estado', 'T.Gravado', 'T.IGV', 'Total', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: MASSIVE_TABLE } })),
    },
    {
        name: 'facturacion-masiva-subir',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Subir Facturas Masivas con el botón Descargar Formato Excel (1), el archivo elegido facturas-octubre.xlsx (2) y el botón Procesar Facturas (3)',
        path: MASSIVE_PATH,
        ready: `${MASSIVE_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; } .el-dialog p.mb-2 { display: table; margin: 0 auto 8px !important; }',
        before: async (page) => {
            await openMassiveDialog(page, 'Subir Facturas', 'Subir Facturas Masivas');
            await page.locator(`${DIALOG} input[type=file]`).setInputFiles({
                name: 'facturas-octubre.xlsx',
                mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                buffer: Buffer.from('demo'),
            });
            await page.locator(`${DIALOG} button`, { hasText: 'Procesar Facturas' }).waitFor();
        },
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: 'button', has: 'Descargar Formato Excel', within: DIALOG }, placement: 'top-left' },
            { n: 2, target: { tag: 'p', has: 'facturas-octubre', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: 'button', has: 'Procesar Facturas', within: DIALOG }, placement: 'left' },
        ],
    },
    {
        name: 'facturacion-masiva-filtros',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Filtros de Búsqueda con los campos Mes, Fecha Específica, Emisor, Número de Factura y RUC/DNI Receptor numerados del 1 al 5 y el botón Aplicar Filtros (6)',
        path: MASSIVE_PATH,
        ready: `${MASSIVE_TABLE} tbody tr`,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: (page) => openMassiveDialog(page, 'Filtros', 'Filtros de Búsqueda'),
        crop: DIALOG,
        markers: ['Mes:', 'Fecha Específica:', 'Emisor:', 'Número de Factura:', 'RUC/DNI Receptor:']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', text, within: DIALOG }, placement: 'left' }))
            .concat([{ n: 6, target: { tag: 'button', has: 'Aplicar Filtros', within: `${DIALOG} .el-dialog__footer` } }]),
    },
    // ---------- Almacenamiento ----------
    {
        name: 'almacenamiento-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Manejo de almacenamiento con las secciones Uso del disco, Almacenamiento por empresa y Programación de limpieza',
        path: STORAGE_PATH,
        ready: '.content-body .card tbody tr',
        css: OVERVIEW_CSS + '.content-body .card { width: 1200px !important; }',
        crop: ['.content-body header.page-header', STORAGE_CARD('Programación de limpieza')],
        maxWidth: 1300,
    },
    {
        name: 'almacenamiento-uso-disco',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Uso del disco con Capacidad total (1), Ocupado (2), Disponible (3), Usado por empresas (4) y la barra de uso (5)',
        path: STORAGE_PATH,
        ready: '.sm-stat',
        css: '.content-body .card { width: 900px !important; }',
        crop: STORAGE_CARD('Uso del disco'),
        markers: ['Capacidad total', 'Ocupado', 'Disponible', 'Usado por empresas']
            .map((text, i) => ({ n: i + 1, target: { tag: '.sm-stat', has: text, within: STORAGE_CARD('Uso del disco') }, placement: 'top-left' }))
            .concat([{ n: 5, target: { tag: '.sm-meter__state', has: '', within: STORAGE_CARD('Uso del disco') }, placement: 'center', dx: 100 }]),
    },
    {
        name: 'almacenamiento-por-empresa',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla Almacenamiento por empresa con las columnas Empresa, Dominio, Tamaño, Proporción y Acciones numeradas del 1 al 5',
        path: STORAGE_PATH,
        ready: '.content-body .card tbody tr',
        css: '.content-body .card { width: 900px !important; }',
        crop: STORAGE_CARD('Almacenamiento por empresa'),
        markers: ['Empresa', 'Dominio', 'Tamaño', 'Proporción', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: STORAGE_CARD('Almacenamiento por empresa') } })),
    },
    {
        name: 'almacenamiento-limpiar',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Modal Limpiar almacenamiento de Comercial Andina con las carpetas a limpiar (1), los archivos y el peso de cada una (2), el Espacio a liberar (3) y el botón Limpiar (4)',
        path: STORAGE_PATH,
        ready: '.content-body .card tbody tr',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; width: 640px !important; } .cs-package__description { word-break: normal !important; }',
        before: async (page) => {
            await openStorageMenu(page, 'Almacenamiento por empresa', 'Comercial Andina', 'Limpiar');
            for (const label of ['Comprobantes electrónicos', 'Cotizaciones']) {
                await page.locator(`${DIALOG} .el-checkbox`, { hasText: label }).click();
            }
            await page.waitForTimeout(300);
        },
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: 'label', has: 'Seleccione qué carpetas limpiar', within: DIALOG }, placement: 'left' },
            { n: 2, target: { tag: '.cs-package__meta', has: '120 archivo', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: '.cs-detail', has: 'Espacio a liberar', within: DIALOG }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Limpiar', within: `${DIALOG} .el-dialog__footer` } },
        ],
    },
    {
        name: 'almacenamiento-programaciones',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tabla Programación de limpieza con tres programaciones de ejemplo y las columnas Empresa, Carpetas, Cuándo, Hora, Estado, Última corrida y Acciones numeradas del 1 al 7, y el botón Nueva programación',
        path: STORAGE_PATH,
        ready: '.content-body .card tbody tr',
        css: '.content-body .card { width: 1200px !important; }',
        crop: STORAGE_CARD('Programación de limpieza'),
        maxWidth: 1300,
        highlights: [{ tag: 'button', has: 'Nueva programación' }],
        markers: ['Empresa', 'Carpetas', 'Cuándo', 'Hora', 'Estado', 'Última corrida', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: STORAGE_CARD('Programación de limpieza') } })),
    },
    {
        name: 'almacenamiento-programacion-form',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Formulario de programación de limpieza de Comercial Andina con Empresa (1), Carpetas a limpiar (2), Frecuencia (3), Hora (4), Día del mes (5) y Programación activa (6)',
        path: STORAGE_PATH,
        ready: '.content-body .card tbody tr',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; width: 704px !important; }',
        before: (page) => openStorageMenu(page, 'Programación de limpieza', 'Comercial Andina', 'Editar'),
        crop: DIALOG,
        markers: ['Empresa', 'Carpetas a limpiar', 'Frecuencia', 'Hora', 'Día del mes']
            .map((label, i) => ({ n: i + 1, target: { tag: '.form-group', has: label, within: DIALOG }, placement: 'top-left' }))
            .concat([{ n: 6, target: { tag: '.el-checkbox', has: 'Programación activa', within: DIALOG }, placement: 'left' }]),
    },
    // ---------- Actualización ----------
    {
        name: 'actualizacion-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Actualización del Sistema con la versión actual v9.5.0, el asistente en el paso Validaciones y el Registro de Cambios a la derecha',
        path: UPDATE_PATH,
        routes: mockUpdateApi,
        ready: UPDATE_WIZARD,
        css: OVERVIEW_CSS,
        crop: ['.content-body header.page-header', '.update-changelog-body'],
        highlights: [{ tag: 'button', has: 'Comenzar Comprobaciones' }],
        maxWidth: 1300,
    },
    {
        name: 'actualizacion-validaciones',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Paso 1 Pre-Validaciones del Servidor con las tarjetas Token GitLab (1), Conexión Git (2), Permisos .git (3), Repositorio .git (4) y Versión detectada (5) en verde, y el botón Siguiente: Seleccionar Rama (6)',
        path: UPDATE_PATH,
        routes: mockUpdateApi,
        ready: UPDATE_WIZARD,
        before: runUpdateChecks,
        crop: UPDATE_WIZARD,
        markers: ['Token GitLab', 'Conexión Git', 'Permisos .git (pull)', 'Repositorio .git', 'Versión detectada']
            .map((text, i) => ({ n: i + 1, target: { tag: '.card', has: text, within: UPDATE_WIZARD }, placement: 'top-left' }))
            .concat([{ n: 6, target: { tag: 'button', has: 'Siguiente: Seleccionar Rama', within: UPDATE_WIZARD } }]),
    },
    {
        name: 'actualizacion-rama',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Paso 2 Selección y Cambio de Rama con Rama del Repositorio main (1), Rama Actual en Host (2), la casilla Ejecutar migraciones de base de datos (3) y el botón Actualizar Sistema (4)',
        path: UPDATE_PATH,
        routes: mockUpdateApi,
        ready: UPDATE_WIZARD,
        before: async (page) => {
            await runUpdateChecks(page);
            await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Siguiente: Seleccionar Rama' }).click();
            await page.locator(`${UPDATE_WIZARD} label`, { hasText: 'Rama del Repositorio' }).waitFor();
            await page.waitForTimeout(600);
        },
        crop: UPDATE_WIZARD,
        markers: [
            { n: 1, target: { tag: 'label', has: 'Rama del Repositorio', within: UPDATE_WIZARD }, placement: 'left' },
            { n: 2, target: { tag: '.alert', has: 'Rama Actual en Host', within: UPDATE_WIZARD }, placement: 'top-left' },
            { n: 3, target: { tag: '.el-checkbox', has: 'Ejecutar migraciones', within: UPDATE_WIZARD }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Actualizar Sistema', within: UPDATE_WIZARD } },
        ],
    },
    {
        name: 'actualizacion-completada',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Paso 5 con el log del servidor terminado en ACTUALIZACIÓN COMPLETADA CON ÉXITO (1), el recuadro Validación post-actualización (2) y el botón Terminar y Reiniciar (3)',
        path: UPDATE_PATH,
        routes: mockUpdateApi,
        ready: UPDATE_WIZARD,
        css: '.terminal-console { max-height: 260px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; position: relative; } .terminal-console::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 70px; background: linear-gradient(#1e1e24, rgba(30,30,36,0)); z-index: 1; }',
        before: async (page) => {
            await runUpdateChecks(page);
            await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Siguiente: Seleccionar Rama' }).click();
            await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Actualizar Sistema' }).click();
            await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Terminar y Reiniciar' }).waitFor();
            await page.waitForTimeout(800);
        },
        crop: UPDATE_WIZARD,
        markers: [
            { n: 1, target: { tag: '.terminal-console', has: '', within: UPDATE_WIZARD }, placement: 'top-left' },
            { n: 2, target: { tag: '.alert-success', has: 'Validación post-actualización', within: UPDATE_WIZARD }, placement: 'top-left' },
            { n: 3, target: { tag: 'button', has: 'Terminar y Reiniciar', within: UPDATE_WIZARD } },
        ],
    },
    // ---------- Backup ----------
    {
        name: 'backup-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Backup con las tarjetas Generar backup y Enviar por FTP, la Bandeja de descargas con cuatro backups de ejemplo y Cómo restaurar un backup',
        path: BACKUP_PATH,
        ready: '.content-body .card tbody tr',
        css: OVERVIEW_CSS + BACKUP_CSS,
        before: async (page) => {
            await page.setViewportSize({ width: 1500, height: 1800 });
            await fillBackupDiskInfo(page);
        },
        crop: ['.content-body header.page-header', BACKUP_TRAY],
        maxWidth: 1300,
    },
    {
        name: 'backup-generar',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Generar backup con el espacio en disco (1), Clientes a respaldar con Un cliente elegido (2), el Cliente Comercial Andina (3), el switch Incluir archivos (4) y el botón Generar backup (5)',
        css: BACKUP_CSS,
        path: BACKUP_PATH,
        ready: '.content-body .card',
        before: async (page) => {
            await page.setViewportSize({ width: 1500, height: 1400 });
            await chooseBackupClient(page, 'Comercial Andina');
            await fillBackupDiskInfo(page);
        },
        crop: BACKUP_GENERATE,
        markers: [
            { n: 1, target: { tag: '.stat-tiles', has: '', within: BACKUP_GENERATE }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Clientes a respaldar', within: BACKUP_GENERATE }, placement: 'left' },
            { n: 3, target: { tag: 'label', text: 'Cliente', within: BACKUP_GENERATE }, placement: 'left' },
            { n: 4, target: { tag: '.el-switch', has: 'Incluir archivos', within: BACKUP_GENERATE }, placement: 'left' },
            { n: 5, target: { tag: 'button', has: 'Generar backup', within: BACKUP_GENERATE }, placement: 'left' },
        ],
    },
    {
        name: 'backup-bandeja',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Bandeja de descargas con cuatro backups de ejemplo y las columnas Cliente, Tipo, Estado, Solicitado, Finalizado, Tamaño y Acciones numeradas del 1 al 7, y el botón Actualizar',
        css: BACKUP_CSS,
        path: BACKUP_PATH,
        ready: '.content-body .card tbody tr',
        before: (page) => page.setViewportSize({ width: 1500, height: 1600 }),
        crop: BACKUP_TRAY,
        markers: ['Cliente', 'Tipo', 'Estado', 'Solicitado', 'Finalizado', 'Tamaño', 'Acciones']
            .map((text, i) => ({ n: i + 1, target: { tag: 'th', text, within: BACKUP_TRAY } })),
        maxWidth: 1100,
    },
    {
        name: 'backup-ftp',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Enviar por FTP con el último backup, los campos Host/IP, Puerto, Usuario y Contraseña numerados del 1 al 4 y el botón Enviar (5)',
        css: BACKUP_CSS,
        path: BACKUP_PATH,
        ready: '.content-body .card',
        before: async (page) => {
            await page.setViewportSize({ width: 1500, height: 1400 });
            const card = page.locator('.content-body .card', { hasText: 'Por seguridad, los datos FTP' });
            await card.locator('.form-group', { hasText: 'Host/IP' }).locator('input').fill('ftp.respaldos-andina.pe');
            await card.locator('.form-group', { hasText: 'Puerto' }).locator('input').fill('21');
            await card.locator('.form-group', { hasText: 'Usuario' }).locator('input').fill('respaldos');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: BACKUP_FTP,
        markers: ['Host/IP', 'Puerto', 'Usuario', 'Contraseña']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: BACKUP_FTP }, placement: 'left' }))
            .concat([{ n: 5, target: { tag: 'button', has: 'Enviar', within: BACKUP_FTP }, placement: 'left' }]),
    },
    // ---------- Configuración: General ----------
    {
        name: 'configuracion-menu',
        docImgDir: CONFIG_IMG,
        alt: 'Menú Secciones de Configuración con el buscador (1) y las categorías General, Apariencia, Integraciones, Pagos, Notificaciones y Soporte y legal (2)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        crop: CONFIG_MENU,
        markers: [
            { n: 1, target: `${CONFIG_MENU} .el-input`, placement: 'top-left' },
            { n: 2, target: `${CONFIG_MENU} .el-menu`, placement: 'top-left' },
        ],
    },
    {
        name: 'configuracion-general-otras',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Otras configuraciones con Habilitar Registro de invitados (1), Validar RUC en el registro (2), URL de registro (3), Plan por defecto para nuevos registrados (4), Habilitar contraseña segura (5) y Habilitar descuento global en todos los clientes (6)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'General'),
        crop: CONFIG_CARD('Habilitar Registro de invitados'),
        markers: ['Habilitar Registro de invitados', 'Validar RUC en el registro', 'URL de registro', 'Plan por defecto para nuevos registrados', 'Habilitar contraseña segura', 'Habilitar descuento global']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: CONFIG_CARD('Habilitar Registro de invitados') }, placement: 'left' })),
    },
    {
        name: 'configuracion-general-ayuda',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Centro de ayuda y Documentación pública con los switches Centro de ayuda (1) y Documentación pública (2) y las direcciones URL del manual admin (3) y URL del manual app (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'General'),
        crop: CONFIG_CARD('URL del manual admin'),
        markers: ['Centro de ayuda', 'Documentación pública', 'URL del manual admin', 'URL del manual app']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: CONFIG_CARD('URL del manual admin') }, placement: 'left' })),
    },
    {
        name: 'configuracion-general-novedades',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Sincronización de Novedades de Documentación con el Método de redacción Reglas Fijas o Con IA (1), la última sincronización (2), el botón Sincronizar Novedades (3) y los próximos cambios detectados (4)',
        path: CONFIG_PATH,
        // Estado simulado: sin esto la tarjeta lista commits internos reales del repositorio
        routes: (page) => page.route('**/docs-novedades/status', (r) => r.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                last_synced_commit: '3e8f1aa',
                last_synced_date: '24/10/2026 18:05',
                pending_count: 3,
                has_openai: true,
                openai_model: 'gpt-4o-mini',
                pending_commits: [
                    { hash: 'a41c9e2', date: '2026-10-28', subject: 'feat(multiusuarios): permite vincular varias empresas a la vez' },
                    { hash: '9b07d51', date: '2026-10-27', subject: 'fix(pagos): Pagar desbloquea la cuenta si no quedan órdenes vencidas' },
                    { hash: '5f2a6e0', date: '2026-10-25', subject: 'feat(almacenamiento): programación de limpieza por empresa' },
                ],
            }),
        })),
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'General');
            await page.getByText('Próximos cambios detectados').waitFor();
        },
        crop: CONFIG_CARD('Sincronización de Novedades'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Método de redacción', within: CONFIG_CARD('Sincronización de Novedades') }, placement: 'left' },
            { n: 2, target: { tag: 'div', text: 'Última sincronización: 24/10/2026 18:05', within: CONFIG_CARD('Sincronización de Novedades') }, placement: 'left' },
            { n: 3, target: { tag: 'button', has: 'Sincronizar Novedades', within: CONFIG_CARD('Sincronización de Novedades') } },
            { n: 4, target: { tag: 'span', has: 'Próximos cambios detectados', within: CONFIG_CARD('Sincronización de Novedades') }, placement: 'left' },
        ],
    },
    {
        name: 'configuracion-general-publicidad',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Publicidad con Modal con imagen (1), Barra superior activada con su mensaje, enlace, colores y vista previa (2) y Notificación (3)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'General'),
        crop: CONFIG_CARD('Modal con imagen'),
        markers: ['Modal con imagen', 'Barra superior', 'Notificación']
            .map((text, i) => ({ n: i + 1, target: { tag: 'h4', text, within: CONFIG_CARD('Modal con imagen') }, placement: 'left' })),
        maxWidth: 1000,
    },
    {
        name: 'configuracion-general-apk',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta URL de descarga de Aplicación móvil con el enlace del instalador (1) y el botón Guardar (2)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'General'),
        crop: CONFIG_CARD('URL de descarga'),
        markers: [
            { n: 1, target: { tag: '.form-group', has: 'URL', within: CONFIG_CARD('URL de descarga') }, placement: 'top-left' },
            { n: 2, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('URL de descarga') } },
        ],
    },
    // ---------- Configuración: Apariencia ----------
    {
        name: 'configuracion-apariencia-login',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Configuración global para el login de los clientes con Usar configuración personalizada activado (1) y las secciones Apariencia del Login (2), Marca y Logo (3), Favicon (4), Redes Sociales y Enlaces Externos (5) y el botón Guardar (6)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Apariencia');
            await page.locator('.card', { hasText: 'Usar configuración personalizada' }).locator('.el-switch').first().click();
            await page.waitForTimeout(600);
        },
        crop: CONFIG_CARD('Usar configuración personalizada'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Usar configuración personalizada', within: CONFIG_CARD('Usar configuración personalizada') }, placement: 'left' },
            ...['Apariencia del Login', 'Marca y Logo', 'Favicon', 'Redes Sociales y Enlaces Externos']
                .map((text, i) => ({ n: i + 2, target: { tag: 'h4', text, within: CONFIG_CARD('Usar configuración personalizada') }, placement: 'left' })),
            { n: 6, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Usar configuración personalizada') } },
        ],
    },
    {
        name: 'configuracion-apariencia-temas',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Temas del sistema con el listado de temas disponibles, su switch para los clientes, las acciones de cada tema y el área para subir un tema nuevo',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'Apariencia'),
        crop: CONFIG_CARD('Temas disponibles'),
        markers: [
            { n: 1, target: { tag: 'th', text: 'Activo', within: CONFIG_CARD('Temas disponibles') } },
            { n: 2, target: { tag: 'th', text: 'Estado', within: CONFIG_CARD('Temas disponibles') } },
            { n: 3, target: { tag: 'th', text: 'Acciones', within: CONFIG_CARD('Temas disponibles') } },
            { n: 4, target: { tag: '.el-upload-dragger', has: 'Arrastra tu archivo CSS', within: CONFIG_CARD('Temas disponibles') }, placement: 'top-left' },
        ],
    },
    {
        name: 'configuracion-apariencia-columnas',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Columnas por defecto con los listados agrupados en Preventa, Ventas, Compras y Productos / Servicios',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Apariencia');
            await page.locator('.card', { hasText: 'Configure qué columnas' }).locator('.el-collapse-item__header').evaluateAll((els) => els.forEach((el) => { if (!el.classList.contains('is-active')) el.click(); }));
            await page.waitForTimeout(600);
        },
        crop: CONFIG_CARD('Configure qué columnas'),
        markers: [
            { n: 1, target: { tag: '.el-collapse-item__header', has: 'Preventa', within: CONFIG_CARD('Configure qué columnas') }, placement: 'left' },
            { n: 2, target: { tag: 'button', has: 'Editar columnas', within: { tag: '.vc-module-item', has: 'Oportunidad de venta' } } },
        ],
    },
    {
        name: 'configuracion-apariencia-columnas-editar',
        docImgDir: CONFIG_IMG,
        alt: 'Ventana Columnas de Notas de venta con la lista COLUMNAS (1), la lista COLUMNAS ACTIVAS en orden (2), la VISTA PREVIA del listado (3) y el botón Guardar (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: async (page) => {
            await openConfigCategory(page, 'Apariencia');
            const ventas = page.locator('.el-collapse-item__header', { hasText: 'Ventas' });
            if (!(await ventas.getAttribute('class')).includes('is-active')) await ventas.click();
            await page.waitForTimeout(500);
            await page.locator('.vc-module-item', { hasText: 'Notas de venta' }).locator('button', { hasText: 'Editar columnas' }).click();
            await page.locator('.el-dialog__title:visible', { hasText: 'Columnas' }).waitFor();
            await page.waitForTimeout(800);
        },
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: '.dp-panel__label', text: 'COLUMNAS', within: DIALOG }, placement: 'left' },
            { n: 2, target: { tag: '.dp-panel__label', text: 'COLUMNAS ACTIVAS', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: 'p', text: 'VISTA PREVIA', within: DIALOG }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: `${DIALOG} .el-dialog__footer` } },
        ],
    },
    // ---------- Información ----------
    {
        name: 'informacion-vista-general',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Información con la tarjeta Datos de PHP a la izquierda y los gráficos de uso de CPU y RAM del servidor a la derecha',
        path: INFO_PATH,
        ready: '.content-body .card',
        css: OVERVIEW_CSS + '.content-body > .row { width: 1200px !important; }',
        before: (page) => page.waitForSelector('.content-body canvas'),
        crop: '.content-body > .row',
        maxWidth: 1300,
    },
    {
        name: 'informacion-php',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Datos de PHP con los indicadores de memoria, pcre.backtrack_limit, tiempos máximos, tamaños máximos de envío y subida, zona horaria y versión de Laravel',
        path: INFO_PATH,
        ready: '.content-body .card',
        css: '.content-body > .row { width: 1200px !important; }',
        crop: INFO_PHP,
    },
    {
        name: 'informacion-servidor',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Gráficos de uso del servidor con el porcentaje de CPU (1) y la memoria RAM usada en GB (2) minuto a minuto',
        path: INFO_PATH,
        ready: '.content-body .card',
        css: '.content-body > .row { width: 1200px !important; }',
        before: (page) => page.waitForSelector('.content-body canvas'),
        crop: INFO_SERVER,
        markers: [
            { n: 1, target: { tag: 'p', text: 'CPU %', within: INFO_SERVER }, placement: 'left' },
            { n: 2, target: { tag: 'p', text: 'RAM GB', within: INFO_SERVER }, placement: 'left' },
        ],
    },
    // ----- Manual de usuario -----
    {
        name: 'abrir-caja-01',
        docImgDir: USUARIO_IMG,
        alt: 'Lista Cajas chicas con el botón Aperturar caja chica resaltado y una caja en estado Aperturada',
        ...ANDINA,
        path: '/cash',
        ready: 'table',
        css: TENANT_CSS,
        crop: ['.content-body .page-header', '.content-body table'],
        highlights: [{ tag: 'button', has: 'Aperturar caja chica' }],
    },
    {
        name: 'abrir-caja-02',
        docImgDir: USUARIO_IMG,
        alt: 'Ventana Aperturar Caja chica POS con el saldo inicial de 100 soles y la referencia MAÑANA',
        ...ANDINA,
        path: '/cash',
        ready: 'table',
        css: TENANT_CSS + MODAL_CSS,
        before: async (page) => {
            await page.getByRole('button', { name: /Aperturar caja chica/ }).click({ force: true });
            const dialog = page.locator(`${DIALOG}:visible`).last();
            await dialog.waitFor();
            await dialog.locator('.el-form-item, .form-group', { hasText: 'Saldo inicial en soles' }).locator('input').first().fill('100.00');
            await dialog.locator('.el-form-item, .form-group', { hasText: 'Número de Referencia' }).locator('input').first().fill('MAÑANA');
        },
        crop: DIALOG,
    },
    {
        name: 'abrir-caja-03',
        docImgDir: USUARIO_IMG,
        alt: 'Menú del usuario abierto con la opción Abrir caja resaltada',
        ...ANDINA,
        // El administrador de la demo no tiene caja abierta: su menú muestra "Abrir caja"
        login: { email: 'rosa@comercialandina.pe', password: '123456' },
        path: '/dashboard',
        // Aquí sí se necesita la barra superior: solo se oculta el banner. El menú llega al borde
        // derecho: margen para que el aire del recorte no amplíe el viewport
        css: '#systemAdsToolbar { display: none !important; } #userbox { margin-right: 32px !important; }',
        before: async (page) => {
            await page.locator('#userbox .user-profile-content').first().click();
            await page.locator('.dropdown-menu-desktop a', { hasText: 'Abrir caja' }).first().waitFor();
            await page.waitForTimeout(400);
        },
        keepMouse: true,
        crop: ['#userbox .user-profile-content', '.dropdown-menu-desktop'],
        highlights: [{ tag: 'a', has: 'Abrir caja', within: '.dropdown-menu-desktop' }],
    },
    {
        name: 'emitir-comprobante-01',
        docImgDir: USUARIO_IMG,
        alt: 'Punto de venta con el buscador Buscar productos y las tarjetas de productos',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: posOpenCatalog,
        crop: ['input[placeholder="Buscar productos"]', { text: 'Atún Florida Trozos 170 g' }, '.pos-card-action'],
        highlights: ['input[placeholder="Buscar productos"]'],
    },
    {
        name: 'emitir-comprobante-02',
        docImgDir: USUARIO_IMG,
        alt: 'Carrito del punto de venta con tres productos, el cliente con DNI elegido y el botón PAGAR',
        ...ANDINA,
        path: '/pos',
                before: async (page) => {
            await posOpenCatalog(page);
            await posAddItems(page, SALE.items);
            await posSelectCustomer(page, SALE.customer);
        },
        // El carrito ocupa todo el alto y el ancho restante: margen a la derecha y abajo para el aire del recorte
        css: TENANT_CSS + '.pos-cart__body, .pos-cart__footer { margin-right: 24px !important; } .pos-cart__footer { margin-bottom: 24px !important; } .pos-toolbar { visibility: hidden !important; }',
        crop: ['.pos-cart__body', '.pos-cart__footer'],
        highlights: ['.pos-cart__customer-row', '.pos-cart__pay'],
    },
    {
        name: 'emitir-comprobante-03',
        docImgDir: USUARIO_IMG,
        alt: 'Pantalla de cobro con BOLETA seleccionada, la serie BB01 y las formas de pago',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: (page) => posToPayment(page, { ...SALE, doc: 'BOLETA' }),
        crop: [POS_DOC_CARD, POS_PAY_CARD],
        highlights: [{ text: 'BOLETA', within: '.pos-doctype' }],
    },
    {
        name: 'emitir-comprobante-04',
        docImgDir: USUARIO_IMG,
        alt: 'Ventana Venta registrada con los bloques Enviar comprobante, Imprimir o descargar y el botón Nueva venta',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS + MODAL_CSS + POS_SUCCESS_CSS,
        before: async (page) => {
            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
            await posPayCashExact(page);
        },
        crop: DIALOG,
    },
    {
        name: 'emitir-comprobante-05',
        docImgDir: USUARIO_IMG,
        alt: 'Menú de acciones de una nota de venta con la opción Generar comprobante resaltada',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: async (page) => {
            // Nota de venta real para que la lista tenga una fila
            await posToPayment(page, { ...SALE, doc: 'N. VENTA' });
            await posPayCashExact(page);
            await page.goto(`${ANDINA.baseUrl}/sale-notes`);
            await page.waitForSelector('table tbody tr');
            await page.addStyleTag({ content: TENANT_CSS });
            await openFirstRowMenu(page, 'table tbody tr td .el-dropdown button, table tbody tr td .el-dropdown .el-button');
        },
        crop: `${DROPDOWN}`,
        highlights: [menuItem('Generar comprobante')],
    },
    {
        name: 'cobrar-01',
        docImgDir: USUARIO_IMG,
        alt: 'Formas de pago con Efectivo elegido, 100 soles en Con cuánto paga el cliente y el vuelto calculado',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: async (page) => {
            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
            await page.locator('.pos-method-tile', { hasText: 'Efectivo' }).click();
            await page.locator('.pos-money-input input').first().fill('100');
            await page.waitForTimeout(500);
        },
        crop: POS_PAY_CARD,
    },
    {
        name: 'cobrar-02',
        docImgDir: USUARIO_IMG,
        alt: 'Pago dividido entre Tarjeta de crédito y Efectivo con el botón Agregar restante',
        ...ANDINA,
        path: '/pos',
        css: TENANT_CSS,
        before: async (page) => {
            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
            await page.getByRole('button', { name: /Dividir pago/ }).click();
            await page.locator('.pos-method-tile', { hasText: 'Tarjeta de crédito' }).click();
            await page.locator('.pos-method-tile', { hasText: 'Efectivo' }).click();
            await page.waitForTimeout(400);
            await page.locator('.pos-payment-split input').first().fill('30');
            // Destino de la tarjeta y el resto en efectivo, para mostrar un pago dividido completo
            await page.locator('.pos-payment-split', { hasText: 'Pago 1' }).click();
            await page.waitForTimeout(300);
            await page.locator('.pos-payment-details .el-select').first().click();
            await page.locator('.el-select-dropdown__item:visible', { hasText: 'BCP' }).first().click();
            await page.getByText(/Agregar restante/).first().click();
            await page.waitForTimeout(500);
        },
        crop: POS_PAY_CARD,
    },
    {
        name: 'imprimir-o-enviar-01',
        docImgDir: USUARIO_IMG,
        alt: 'Menú de acciones de un comprobante con la opción Opciones resaltada',
        ...ANDINA,
        path: '/documents',
        ready: 'table tbody tr',
        css: TENANT_CSS,
        before: (page) => openFirstRowMenu(page, 'table tbody tr td .el-dropdown .el-button'),
        crop: DROPDOWN,
        highlights: [menuItem('Opciones')],
    },
    {
        name: 'imprimir-o-enviar-02',
        docImgDir: USUARIO_IMG,
        alt: 'Ventana Comprobante Generado con los formatos A4, 80MM y A5 y los campos para enviar por correo y WhatsApp',
        ...ANDINA,
        path: '/documents',
        ready: 'table tbody tr',
        css: TENANT_CSS + MODAL_CSS,
        before: async (page) => {
            await openFirstRowMenu(page, 'table tbody tr td .el-dropdown .el-button');
            await clickMenuItem(page, 'Opciones');
            await page.locator('.el-dialog__title:visible', { hasText: 'Comprobante Generado' }).waitFor();
            await page.waitForTimeout(800);
        },
        crop: DIALOG,
    },
    {
        name: 'anular-o-nota-de-credito-01',
        docImgDir: USUARIO_IMG,
        alt: 'Menú de acciones de un comprobante con las opciones Nota y Anular resaltadas',
        ...ANDINA,
        path: '/documents',
        ready: 'table tbody tr',
        css: TENANT_CSS,
        before: (page) => openFirstRowMenu(page, 'table tbody tr td .el-dropdown .el-button'),
        crop: DROPDOWN,
        highlights: [menuItem('Nota'), menuItem('Anular')],
    },
    {
        name: 'anular-o-nota-de-credito-02',
        docImgDir: USUARIO_IMG,
        alt: 'Ventana de anulación con el campo Descripción del motivo de anulación y el botón Anular',
        ...ANDINA,
        path: '/documents',
        ready: 'table tbody tr',
        css: TENANT_CSS + MODAL_CSS,
        before: async (page) => {
            await openFirstRowMenu(page, 'table tbody tr td .el-dropdown .el-button');
            await clickMenuItem(page, 'Anular');
            const dialog = page.locator(`${DIALOG}:visible`).last();
            await dialog.waitFor();
            await dialog.locator('input, textarea').first().fill('Error en el monto cobrado');
        },
        crop: DIALOG,
    },
    {
        name: 'anular-o-nota-de-credito-03',
        docImgDir: USUARIO_IMG,
        alt: 'Formulario de nota de crédito con Tipo comprobante, Serie, Tipo nota de crédito y Descripción',
        ...ANDINA,
        path: '/documents',
        ready: 'table tbody tr',
        css: TENANT_CSS,
        before: async (page) => {
            await openFirstRowMenu(page, 'table tbody tr td .el-dropdown .el-button');
            await clickMenuItem(page, 'Nota');
            await page.waitForURL(/documents\/note/);
            await page.waitForSelector('text=Tipo nota de crédito');
            await page.addStyleTag({ content: TENANT_CSS });
            await page.waitForTimeout(1500);
            const type = page.locator('input[placeholder="Buscar tipo"]');
            await type.click();
            await type.pressSequentially('Devolución total', { delay: 60 });
            await page.waitForTimeout(800);
            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Devolución total' }).first().click();
            // Del rótulo Tipo comprobante hasta el campo Descripción
            await page.evaluate(() => {
                const label = (text) => [...document.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(text));
                const row = label('Tipo nota de crédito').closest('.row');
                row.id = 'docs-note-row';
                label('Tipo comprobante').id = 'docs-note-start';
                // Oculta los campos vecinos que asoman en el aire del recorte
                [...row.children].forEach((col, i) => { if (i > 3) col.style.visibility = 'hidden'; });
                [row.previousElementSibling, row.nextElementSibling].forEach((el) => { if (el) el.style.visibility = 'hidden'; });
            });
            const description = page.locator('#docs-note-row .form-group, #docs-note-row .el-form-item', { hasText: 'Descripción' }).locator('input, textarea').first();
            await description.fill('Cliente devolvió todos los productos');
            await description.evaluate((el) => { el.id = 'docs-note-end'; });
            await page.mouse.click(5, 5);
            await page.waitForTimeout(500);
        },
        crop: ['#docs-note-start', '#docs-note-end'],
        highlights: [{ tag: 'label', has: 'Tipo nota de crédito' }],
    },
    {
        name: 'cerrar-caja-01',
        docImgDir: USUARIO_IMG,
        alt: 'Ventana Arqueo y cierre de caja con el efectivo teórico, el efectivo contado y la diferencia Cuadra',
        ...ANDINA,
        path: '/cash',
        ready: 'table tbody tr',
        css: TENANT_CSS + MODAL_CSS,
        before: async (page) => {
            await openFirstRowMenu(page, 'table tbody tr td .btn-dropdown-toggle');
            await clickMenuItem(page, 'Cerrar caja');
            const dialog = page.locator(`${DIALOG}:visible`).last();
            await dialog.getByText('Efectivo teórico').first().waitFor();
            await page.waitForTimeout(800);
            // Declara exactamente el efectivo teórico para que el arqueo cuadre
            const expected = await dialog.evaluate((el) => {
                const label = [...el.querySelectorAll('*')].find((n) => n.children.length === 0 && n.textContent.trim() === 'Efectivo teórico');
                const row = label && label.closest('div, li, tr');
                return row ? (row.textContent.match(/([\d.,]+)\s*$/) || [])[1] : null;
            });
            await dialog.locator('.pos-money-input input, input[placeholder="0.00"]').first().fill(expected || '0');
            await page.waitForTimeout(500);
        },
        crop: DIALOG,
    },
    // ---------- Paso a paso: registro de invitados ----------
    {
        name: 'registro-invitados-formulario',
        docImgDir: PASO_IMG,
        alt: 'Formulario público Regístrate gratis con el plan elegido a la izquierda (1) y los campos RUC con el botón SUNAT (2), Nombre de la empresa (3), Nombre de subdominio (4), Seleccionar plan (5), Correo de acceso (6), Contraseña (7) y el botón EMPEZAR PRUEBA GRATIS (8)',
        path: REGISTER_PATH,
        routes: mockGuestRegister,
        ready: REGISTER_FORM,
        before: fillGuestRegister,
        crop: REGISTER_FORM,
        markers: [
            { n: 1, target: { tag: '*', text: 'TU PLAN SELECCIONADO', within: REGISTER_FORM }, placement: 'left' },
            ...['RUC', 'Nombre de la empresa', 'Nombre de subdominio', 'Seleccionar plan', 'Correo de acceso', 'Contraseña']
                .map((label, i) => ({ n: i + 2, target: { tag: 'label', text: label, within: REGISTER_FORM }, placement: 'left' })),
            { n: 8, target: { tag: 'button', has: 'EMPEZAR PRUEBA GRATIS', within: REGISTER_FORM } },
        ],
        maxWidth: 1100,
    },
    {
        name: 'registro-invitados-exito',
        docImgDir: PASO_IMG,
        alt: 'Pantalla Cliente creado con éxito con el nombre de la empresa y el enlace de acceso a su sistema',
        path: REGISTER_PATH,
        routes: mockGuestRegister,
        ready: REGISTER_FORM,
        before: async (page) => {
            await fillGuestRegister(page);
            await page.locator(`${REGISTER_FORM} button`, { hasText: 'EMPEZAR PRUEBA GRATIS' }).click();
            await page.getByText('Cliente creado con éxito').waitFor({ timeout: 60000 });
            await page.waitForTimeout(1000);
        },
        crop: REGISTER_FORM,
        maxWidth: 1100,
    },
    // ---------- Configuración: Integraciones ----------
    {
        name: 'configuracion-integraciones-ia',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Configuración de IA con OpenAI API Key (1), Modelo (2) y los botones Probar conexión (3) y Guardar (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Integraciones');
            const card = page.locator('.card', { hasText: 'OpenAI API Key' });
            await card.locator('.form-group', { hasText: 'OpenAI API Key' }).locator('input').fill('sk-proj-4fT9xQ2mN7vL1pR8kW3z');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('OpenAI API Key'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'OpenAI API Key', within: CONFIG_CARD('OpenAI API Key') }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Modelo', within: CONFIG_CARD('OpenAI API Key') }, placement: 'left' },
            { n: 3, target: { tag: 'button', has: 'Probar conexión', within: CONFIG_CARD('OpenAI API Key') }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('OpenAI API Key') }, placement: 'center', dx: 78 },
        ],
    },
    {
        name: 'configuracion-integraciones-maps',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Configuración de Google Maps con el campo Api Key (1), el botón Guardar (2) y la lista de APIs necesarias (3)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Integraciones');
            await page.locator('.card', { hasText: 'Configuración de Google Maps' }).locator('.form-group', { hasText: 'Api Key' }).locator('input').fill('AIzaSyB8k2-Xq4mT7vN1pL9rW3zH6cJ0dF5gS2a');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Configuración de Google Maps'),
        markers: [
            { n: 1, target: { tag: 'label', text: 'Api Key', within: CONFIG_CARD('Configuración de Google Maps') }, placement: 'left' },
            { n: 2, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Configuración de Google Maps') }, placement: 'center', dx: 78 },
            { n: 3, target: { tag: 'strong', has: 'Las APIs necesarias', within: CONFIG_CARD('Configuración de Google Maps') }, placement: 'left' },
        ],
    },
    {
        name: 'configuracion-integraciones-ruc',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Consulta RUC/DNIe con la casilla Usar consulta interna (1), los campos URL (2) y Token (3) del proveedor y el botón Guardar (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Integraciones');
            const card = page.locator('.card', { hasText: 'Consulta RUC/DNIe' });
            const internal = card.locator('.el-checkbox', { hasText: 'Usar consulta interna' });
            if ((await internal.getAttribute('class')).includes('is-checked')) await internal.click();
            await card.locator('.form-group', { hasText: 'URL' }).locator('input').fill('https://apiperu.dev');
            await card.locator('.form-group', { hasText: 'Token' }).locator('input').fill('9f2c1e7a4b8d3f6e0a5c2b9d7e1f4a8c');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Consulta RUC/DNIe'),
        markers: [
            { n: 1, target: { tag: '.el-checkbox', has: 'Usar consulta interna', within: CONFIG_CARD('Consulta RUC/DNIe') }, placement: 'left' },
            { n: 2, target: { tag: 'label', text: 'URL', within: CONFIG_CARD('Consulta RUC/DNIe') }, placement: 'left' },
            { n: 3, target: { tag: 'label', text: 'Token', within: CONFIG_CARD('Consulta RUC/DNIe') }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Consulta RUC/DNIe') }, placement: 'left' },
        ],
    },
    {
        name: 'configuracion-integraciones-git',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Repositorio remoto con URL remota (1), Proveedor (2), Usuario (3), Access Token (4) y el botón Guardar (5)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Integraciones');
            const card = page.locator('.card', { hasText: 'Repositorio remoto' });
            await card.locator('.form-group', { hasText: 'URL remota' }).locator('input').fill('https://gitlab.com/tu-empresa/facturador.git');
            await card.locator('.form-group', { hasText: 'Usuario de' }).locator('input').fill('tu-empresa');
            await card.locator('.form-group', { hasText: 'Access Token' }).locator('input').fill('glpat-REDACTADO');
            await page.waitForTimeout(400);
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Repositorio remoto'),
        markers: ['URL remota', 'Proveedor', 'Usuario de', 'Access Token']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: CONFIG_CARD('Repositorio remoto') }, placement: 'left' }))
            .concat([{ n: 5, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Repositorio remoto') }, placement: 'left' }]),
    },
    // ---------- Paso a paso: repositorio remoto ----------
    {
        name: 'repositorio-comprobacion-error',
        docImgDir: PASO_IMG,
        alt: 'Paso 1 de Actualización con la tarjeta Token GitLab en rojo y el mensaje Token inválido o sin permisos suficientes (1), y el aviso No se cumplen todos los requisitos (2)',
        path: UPDATE_PATH,
        routes: async (page) => {
            await mockUpdateApi(page);
            // Comprobación fallida: el token no tiene permisos
            await page.route('**/auto-update/pre-check', (r) => r.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    ready: false,
                    token_valid: false, token_message: 'Token inválido o sin permisos suficientes (código 401)',
                    git_connected: false, git_message: 'Error en conexión Git: Authentication failed',
                    git_writable: true, git_writable_message: 'El usuario PHP (www-data) puede escribir en .git',
                    has_git_dir: true, git_dir_message: 'Directorio .git presente en la aplicación',
                    version_resolved: 'v9.5.0', version_message: 'Versión detectada: v9.5.0',
                    setup_command: null,
                }),
            }));
        },
        ready: UPDATE_WIZARD,
        before: async (page) => {
            await page.locator(`${UPDATE_WIZARD} button`, { hasText: 'Comenzar Comprobaciones' }).click();
            await page.getByText('No se cumplen todos los requisitos').waitFor();
            await page.waitForTimeout(600);
        },
        crop: UPDATE_WIZARD,
        markers: [
            { n: 1, target: { tag: '.card', has: 'Token GitLab', within: UPDATE_WIZARD }, placement: 'top-left' },
            { n: 2, target: { tag: '.el-alert', has: 'No se cumplen todos los requisitos', within: UPDATE_WIZARD }, placement: 'top-left' },
        ],
    },
    // ---------- Configuración: Pagos ----------
    {
        name: 'configuracion-pagos-pasarela',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Pasarela de pago con el Método de pago Culqi (1), los campos Token Público (2) y Token Privado (3) y el botón Guardar (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Pagos');
            const card = page.locator('.card', { hasText: 'Pasarela de pago' });
            await card.locator('.el-select').first().click();
            await page.waitForTimeout(500);
            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Culqi' }).last().click();
            await page.waitForTimeout(400);
            await card.locator('.form-group', { hasText: 'Token Público' }).locator('input').fill('pk_live_7Hq2Xc9LmR4vT1sN');
            await card.locator('.form-group', { hasText: 'Token Privado' }).locator('input').fill('sk_live_3Bf8Kw5PzQ1yD6gJ');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Pasarela de pago'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Método de pago', within: CONFIG_CARD('Pasarela de pago') }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Token Público', within: CONFIG_CARD('Pasarela de pago') }, placement: 'left' },
            { n: 3, target: { tag: 'label', has: 'Token Privado', within: CONFIG_CARD('Pasarela de pago') }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Pasarela de pago') }, placement: 'left' },
        ],
    },
    // ---------- Configuración: Notificaciones ----------
    {
        name: 'configuracion-notificaciones-correo',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Configuración de correo con el Proveedor de correo Google / Gmail Workspace (1), Dirección del host (2), Puerto (3), Encriptación (4), Nombre de usuario (5), Contraseña (6) el botón Hacer prueba de envío (7) y el botón Guardar configuración (8)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Notificaciones');
            await page.setViewportSize({ width: 1500, height: 2000 });
            const card = page.locator('.card', { hasText: 'Proveedor de correo' });
            await card.locator('.el-select').first().click();
            await page.waitForTimeout(500);
            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Google / Gmail' }).last().click();
            await page.waitForTimeout(500);
            await card.locator('.form-group', { hasText: 'Nombre de usuario' }).locator('input').fill('avisos@facturaperu.pe');
            await card.locator('.form-group', { hasText: 'Contraseña' }).locator('input').fill('abcd efgh ijkl mnop');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Proveedor de correo'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Proveedor de correo', within: CONFIG_CARD('Proveedor de correo') }, placement: 'left' },
            ...['Dirección del host', 'Puerto', 'Encriptación', 'Nombre de usuario', 'Contraseña (Password)']
                .map((text, i) => ({ n: i + 2, target: { tag: 'label', has: text, within: CONFIG_CARD('Proveedor de correo') }, placement: 'left' })),
            { n: 7, target: { tag: 'button', has: 'Hacer prueba de envío', within: CONFIG_CARD('Proveedor de correo') }, placement: 'left' },
            { n: 8, target: { tag: 'button', has: 'Guardar configuración', within: CONFIG_CARD('Proveedor de correo') }, placement: 'left' },
        ],
        maxWidth: 1000,
    },
    {
        name: 'configuracion-notificaciones-buscador',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Buscador de documentos embebido con Personalizar el color e imagen de fondo (1), el Script de integración con su botón Copiar (2), la URL pública (3) y la API pública (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'Notificaciones'),
        crop: CONFIG_CARD('Script de integración'),
        markers: [
            { n: 1, target: { tag: '*', text: 'Personalizar', within: CONFIG_CARD('Script de integración') }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Script de integración', within: CONFIG_CARD('Script de integración') }, placement: 'left' },
            { n: 3, target: { tag: 'label', has: 'URL pública', within: CONFIG_CARD('Script de integración') }, placement: 'left' },
            { n: 4, target: { tag: 'label', has: 'API pública', within: CONFIG_CARD('Script de integración') }, placement: 'left' },
        ],
        maxWidth: 1000,
    },
    {
        name: 'configuracion-notificaciones-whatsapp-conectar',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Número de WhatsApp con el campo Nombre de la instancia (1) y el botón Conectar (2)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Notificaciones');
            await page.locator('.card', { hasText: 'Nombre de la instancia' }).locator('input').first().fill('facturaperu-avisos');
            await page.evaluate(() => document.activeElement?.blur());
        },
        crop: CONFIG_CARD('Nombre de la instancia'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Nombre de la instancia', within: CONFIG_CARD('Nombre de la instancia') }, placement: 'left' },
            { n: 2, target: { tag: 'button', has: 'Conectar', within: CONFIG_CARD('Nombre de la instancia') }, placement: 'left' },
        ],
    },
    {
        name: 'configuracion-notificaciones-whatsapp-conectado',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Número de WhatsApp conectada con el número y su estado (1), el switch Usar este número para notificaciones (2), los botones de la conexión (3) y la sección API para servicios externos (4)',
        path: CONFIG_PATH,
        // El entorno de docs no tiene servidor de WhatsApp: se simula una instancia conectada
        routes: (page) => page.route('**/configurations/whatsapp-notify/state', (r) => r.fulfill({
            status: 200, contentType: 'application/json',
            body: JSON.stringify({ success: true, connected: true, state: 'open', phone: '51987654321', profile_name: 'FacturaPeru Avisos' }),
        })),
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Notificaciones');
            await page.evaluate(() => {
                const card = [...document.querySelectorAll('.card')].find((c) => c.innerText.includes('Nombre de la instancia'));
                let el = card; while (el && !(el.__vue__ && el.__vue__.form && 'connection_state' in el.__vue__.form)) el = el.parentElement;
                const vm = el.__vue__;
                Object.assign(vm.form, {
                    instance: 'facturaperu-avisos', connection_state: 'open', connected_phone: '51987654321',
                    profile_name: 'FacturaPeru Avisos', enabled: true, api_token: 'wa_7Hq2Xc9LmR4vT1sN3Bf8Kw5PzQ1yD6gJ',
                });
                vm.lastState = 'open';
            });
            await page.waitForTimeout(800);
        },
        crop: CONFIG_CARD('Número conectado'),
        markers: [
            { n: 1, target: { tag: '*', text: 'Número conectado', within: CONFIG_CARD('Número conectado') }, placement: 'left' },
            { n: 2, target: { tag: '*', text: 'Usar este número para notificaciones', within: CONFIG_CARD('Número conectado') }, placement: 'left' },
            { n: 3, target: { tag: 'button', has: 'Enviar mensaje', within: CONFIG_CARD('Número conectado') }, placement: 'left' },
            { n: 4, target: { tag: '*', text: 'API para servicios externos', within: CONFIG_CARD('Número conectado') }, placement: 'left' },
        ],
    },
    // ---------- Paso a paso: buscador de comprobantes ----------
    {
        name: 'buscador-formulario',
        docImgDir: PASO_IMG,
        alt: 'Buscador público de comprobantes con RUC Emisor (1), Serie (2), Número (3), Monto total (4), Número de documento del comprador (5), Fecha de emisión (6) y el botón Buscar comprobante (7)',
        path: SEARCH_WIDGET_PATH,
        ready: SEARCH_CARD,
        before: fillPublicSearch,
        crop: SEARCH_CARD,
        markers: [
            { n: 1, target: { tag: 'label', has: 'RUC Emisor', within: SEARCH_CARD }, placement: 'left' },
            ...['Serie', 'Número *', 'Monto total', 'Número de documento', 'Fecha de emisión']
                .map((text, i) => ({ n: i + 2, target: text === 'Número *' ? { tag: 'label', text, within: SEARCH_CARD } : { tag: 'label', has: text, within: SEARCH_CARD }, placement: 'left' })),
            { n: 7, target: { tag: 'button', has: 'Buscar comprobante', within: SEARCH_CARD }, placement: 'left' },
        ],
    },
    {
        name: 'buscador-resultado',
        docImgDir: PASO_IMG,
        alt: 'Resultado del buscador con la boleta BB01-1 por S/ 267.13 y sus botones de descarga XML y PDF (1)',
        path: SEARCH_WIDGET_PATH,
        ready: SEARCH_CARD,
        before: async (page) => {
            await fillPublicSearch(page);
            await page.click('button.btn-search');
            await page.waitForLoadState('networkidle');
            await page.getByText('BB01-1').waitFor();
        },
        crop: SEARCH_CARD,
        markers: [
            { n: 1, target: { tag: '*', text: 'XML', within: SEARCH_CARD }, placement: 'left' },
        ],
    },
    // ---------- Configuración: Soporte y legal ----------
    {
        name: 'configuracion-soporte',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Configuración de Soporte con Teléfono (1), Número de WhatsApp (2), Correo Electrónico (3), Mostrar botón flotante de WhatsApp (4), Mensaje de introducción (5) y el botón Guardar (6)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Soporte y legal');
            await page.setViewportSize({ width: 1500, height: 1600 });
            await setVueForm(page, 'Mensaje de introducción', {
                phone: '51014567890', whatsapp_number: '51955955955', address_contact: 'soporte@facturaperu.pe',
                introduction: '<p><strong>Horario de atención:</strong> lunes a viernes de 9:00 a. m. a 6:00 p. m. y sábados de 9:00 a. m. a 1:00 p. m.</p><p>Escríbenos por WhatsApp y te respondemos en menos de 1 hora.</p>',
            });
        },
        crop: CONFIG_CARD('Mensaje de introducción'),
        markers: [
            ...['Teléfono', 'Número de WhatsApp', 'Correo Electrónico', 'Mostrar botón flotante', 'Mensaje de introducción']
                .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: CONFIG_CARD('Mensaje de introducción') }, placement: 'left' })),
            { n: 6, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Mensaje de introducción') }, placement: 'left' },
        ],
    },
    {
        name: 'configuracion-terminos',
        docImgDir: CONFIG_IMG,
        alt: 'Tarjeta Términos y Condiciones con las opciones Desactivado, Contenido propio y URL externa (1), el editor de Contenido (2), la dirección de la Página pública (3) y el botón Guardar (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: async (page) => {
            await openConfigCategory(page, 'Soporte y legal');
            await page.setViewportSize({ width: 1500, height: 1800 });
            await setVueForm(page, 'Solo puede usarse una fuente', { terms_mode: 'content' });
            await page.waitForTimeout(800);
            await setVueForm(page, 'Solo puede usarse una fuente', {
                terms_content: '<h3>Términos y condiciones del servicio</h3><p>Al crear tu cuenta aceptas estas condiciones de uso del sistema de facturación electrónica.</p><p><strong>1. Pago del servicio.</strong> El servicio se paga por adelantado según el plan elegido.</p>',
            });
        },
        crop: CONFIG_CARD('Solo puede usarse una fuente'),
        markers: [
            { n: 1, target: { tag: '.el-radio-group', has: '', within: CONFIG_CARD('Solo puede usarse una fuente') }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Contenido', within: CONFIG_CARD('Solo puede usarse una fuente') }, placement: 'left' },
            { n: 3, target: { tag: '*', has: 'Página pública:', within: CONFIG_CARD('Solo puede usarse una fuente') }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: CONFIG_CARD('Solo puede usarse una fuente') }, placement: 'left' },
        ],
    },
    // ---------- Configuración: Mozo y Vendeya ----------
    {
        name: 'mozo-vendeya-vista-general',
        docImgDir: CONFIG_IMG,
        alt: 'Pantalla Mozo y Vendeya con el panel Configuración de Mozo a la izquierda y Configuración de Vendeya a la derecha',
        path: MOZO_PATH,
        ready: '.branding-panel',
        css: OVERVIEW_CSS + '.content-body .branding-grid { width: 1200px !important; }',
        before: (page) => page.setViewportSize({ width: 1500, height: 1500 }),
        crop: ['.content-body header.page-header', '.content-body .branding-grid'],
        maxWidth: 1300,
    },
    {
        name: 'mozo-vendeya-panel',
        docImgDir: CONFIG_IMG,
        alt: 'Panel Configuración de Mozo con Nombre de la marca (1), Logo (2), Paleta de colores con el botón Claro u Oscuro (3), las paletas predeterminadas (4), los colores personalizados (5) y el botón Guardar cambios (6)',
        path: MOZO_PATH,
        ready: '.branding-panel',
        before: (page) => page.setViewportSize({ width: 1500, height: 1600 }),
        crop: BRANDING_PANEL('Mozo'),
        markers: [
            { n: 1, target: { tag: 'label', has: 'Nombre de la marca', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
            { n: 2, target: { tag: '*', text: 'Logo', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
            { n: 3, target: { tag: '*', text: 'Paleta de colores', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
            { n: 4, target: { tag: '.palette-presets', has: '', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
            { n: 5, target: { tag: '.color-row', has: 'Color Primario', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
            { n: 6, target: { tag: 'button', has: 'Guardar cambios', within: BRANDING_PANEL('Mozo') }, placement: 'left' },
        ],
    },
    // ---------- Servicios Extras ----------
    {
        name: 'servicios-extra-adquirir',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Servicios Extras con el switch Habilitar servicio extra para el sistema apagado (1) y el botón Adquirir servicio (2)',
        path: EXTRA_PATH,
        routes: (page) => mockExtraServices(page, false),
        ready: EXTRA_CARD,
        css: OVERVIEW_CSS + '.content-body > div { width: 1100px !important; }',
        before: (page) => page.getByText('Adquirir servicio').waitFor(),
        crop: ['.content-body header.page-header', EXTRA_CARD],
        markers: [
            { n: 1, target: { tag: 'label', has: 'Habilitar servicio extra', within: EXTRA_CARD }, placement: 'left' },
            { n: 2, target: { tag: '*', text: 'Adquirir servicio', within: EXTRA_CARD }, placement: 'left' },
        ],
        maxWidth: 1200,
    },
    {
        name: 'servicios-extra-uso',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Servicio ApiDocs activo con Uso mensual (1), Uso diario (2), Días de overflow (3), Uso por administrador (4) y Uso por cliente (5)',
        path: EXTRA_PATH,
        routes: (page) => mockExtraServices(page, true),
        ready: EXTRA_CARD,
        css: '.content-body > div { width: 1100px !important; }',
        before: async (page) => {
            await page.setViewportSize({ width: 1500, height: 1600 });
            await page.getByText('Comercial Andina S.A.C.').waitFor();
            await page.waitForTimeout(600);
        },
        crop: EXTRA_CARD,
        markers: [
            ...['Uso mensual', 'Uso diario', 'Días de overflow']
                .map((text, i) => ({ n: i + 1, target: { tag: '*', text, within: EXTRA_CARD }, placement: 'left' })),
            { n: 4, target: { tag: '*', text: 'Uso por administrador', within: EXTRA_CARD }, placement: 'left' },
            { n: 5, target: { tag: '*', text: 'Uso por cliente', within: EXTRA_CARD }, placement: 'left' },
        ],
        maxWidth: 1200,
    },
    // ---------- Logs ----------
    {
        name: 'logs-visor',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Visor de logs con la lista de archivos por día (1), el buscador Search (2), la tabla con las columnas Level (3), Date (4) y Content (5) y los enlaces Download file, Clean file, Delete file y Delete all files (6)',
        path: LOGS_PATH,
        ready: 'tbody tr',
        // El visor ocupa todo el ancho: con ancho fijo el recorte se estabiliza
        css: 'body > .container-fluid { width: 1200px !important; margin: 0 !important; } body > .container-fluid, body > .container-fluid .row, .sidebar, .table-container, .list-group { height: auto !important; min-height: 0 !important; max-height: none !important; } td.text { word-break: normal !important; overflow-wrap: anywhere; }',
        before: async (page) => {
            await page.setViewportSize({ width: 1280, height: 900 });
            await fillDemoLogs(page);
        },
        crop: 'body > .container-fluid',
        markers: [
            { n: 1, target: '.list-group', placement: 'top-left' },
            { n: 2, target: { tag: 'label', has: 'Search', within: 'body' }, placement: 'left' },
            { n: 3, target: { tag: 'th', text: 'Level', within: 'body' } },
            { n: 4, target: { tag: 'th', text: 'Date', within: 'body' } },
            { n: 5, target: { tag: 'th', text: 'Content', within: 'body' } },
            { n: 6, target: { tag: 'a', has: 'Download file', within: 'body' }, placement: 'left' },
        ],
        maxWidth: 1300,
    },
    // ---------- Reportes ----------
    {
        name: 'reportes-lista',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Pantalla Reportes con Reportes de Seguridad, que incluye Cuentas bloqueadas (1) y Usuarios con contraseña desactualizada (2), y Contabilidad con Vista Contable (3)',
        path: REPORTS_LIST_PATH,
        ready: '.content-body',
        css: OVERVIEW_CSS + '.content-body .row.mt-5 { width: 1100px !important; }',
        crop: '.content-body .row.mt-5',
        markers: [
            { n: 1, target: { tag: 'a', has: 'Cuentas bloq', within: '.content-body' }, placement: 'left' },
            { n: 2, target: { tag: 'a', has: 'contraseña desactualizada', within: '.content-body' }, placement: 'left' },
            { n: 3, target: { tag: 'a', has: 'Vista Contable', within: '.content-body' }, placement: 'left' },
        ],
        maxWidth: 1200,
    },
    {
        name: 'reportes-bloqueos',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Ventana de bloqueos de Comercial Andina con dos bloqueos de ejemplo: fecha y hora, correo, transacción, IP, ubicación, dispositivo, plataforma y navegador',
        path: LOCKOUT_PATH,
        routes: mockLockouts,
        ready: 'tbody tr',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: async (page) => {
            await openReportRow(page, 'Comercial Andina', 'Visualizar');
            await page.getByText('vendedor@andina.example').waitFor();
        },
        crop: DIALOG,
        maxWidth: 1300,
    },
    {
        name: 'reportes-contrasena',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Ventana de usuarios con contraseña desactualizada de Comercial Andina con las columnas Email, Nombre, Perfil y Sucursal',
        path: PASSWORD_REPORT_PATH,
        ready: 'tbody tr',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: (page) => openReportRow(page, 'Comercial Andina', 'Visualizar'),
        crop: DIALOG,
    },
    {
        name: 'reportes-contable',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Ventana para exportar la contabilidad de Comercial Andina con el Periodo (1), el programa en Exportar a (2) y el botón Generar (3)',
        path: ACCOUNTING_PATH,
        ready: 'tbody tr',
        css: MODAL_CSS + '.el-dialog { margin-top: 40px !important; }',
        before: (page) => openReportRow(page, 'Comercial Andina', 'Exportar'),
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: 'label', has: 'Periodo', within: DIALOG }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Exportar a', within: DIALOG }, placement: 'left' },
            { n: 3, target: { tag: 'button', has: 'Generar', within: `${DIALOG} .el-dialog__footer` } },
        ],
    },
    // ---------- Centro de ayuda ----------
    {
        name: 'centro-ayuda-activar',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Tarjeta Centro de ayuda y Documentación pública con los switches Centro de ayuda (1) y Documentación pública (2) y las direcciones URL del manual admin (3) y URL del manual app (4)',
        path: CONFIG_PATH,
        ready: CONFIG_MENU,
        css: CONFIG_CSS,
        before: (page) => openConfigCategory(page, 'General'),
        crop: CONFIG_CARD('URL del manual admin'),
        markers: ['Centro de ayuda', 'Documentación pública', 'URL del manual admin', 'URL del manual app']
            .map((text, i) => ({ n: i + 1, target: { tag: 'label', has: text, within: CONFIG_CARD('URL del manual admin') }, placement: 'left' })),
    },
    {
        name: 'centro-ayuda-menu',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Panel Centro de Ayuda con el buscador Buscar manual (1) y las carpetas Panel Admin, Errores SUNAT y Preguntas Comunes (2)',
        path: '/dashboard',
        ready: '[data-open-help="system"]',
        css: HELP_DRAWER_CSS + ' .el-drawer__wrapper { height: 560px !important; }',
        before: async (page) => {
            await page.locator('[data-open-help="system"]').scrollIntoViewIfNeeded();
            await page.locator('[data-open-help="system"]').click();
            await page.getByText('Manuales de esta sección').waitFor();
            await page.addStyleTag({ content: HELP_HIDE_PAGE });
            await page.waitForTimeout(800);
        },
        crop: '.help-drawer-custom',
        markers: [
            { n: 1, target: '.help-drawer-custom .el-input', placement: 'left' },
            { n: 2, target: '.help-drawer-custom .manual-list__card', placement: 'left' },
        ],
    },
    {
        name: 'centro-ayuda-manual',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Manual del Dashboard abierto en el Centro de Ayuda, con la flecha para volver (1) y la X para cerrar (2)',
        path: '/dashboard',
        ready: '[data-open-help="system"]',
        css: HELP_DRAWER_CSS,
        before: async (page) => {
            await page.locator('[data-open-help="system"]').scrollIntoViewIfNeeded();
            await page.locator('[data-open-help="system"]').click();
            await page.getByText('Manuales de esta sección').waitFor();
            await page.locator('.help-drawer-custom .manual-item', { hasText: 'Panel Admin' }).click();
            await page.locator('.help-drawer-custom .manual-item', { hasText: 'Dashboard' }).first().click();
            await page.locator('.help-drawer-custom .markdown-body h1').first().waitFor();
            await page.addStyleTag({ content: HELP_HIDE_PAGE });
            await page.waitForTimeout(1200);
        },
        crop: '.help-drawer-custom',
        markers: [
            { n: 1, target: '.help-drawer-custom .help-header .el-icon-back', placement: 'bottom' },
            { n: 2, target: '.help-drawer-custom .help-header .el-icon-close', placement: 'bottom' },
        ],
    },
    {
        name: 'centro-ayuda-botones',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Barra superior del panel con el botón Versión 9.5 (1) y el botón Manual (2)',
        path: '/dashboard',
        ready: 'header [data-open-help="novedades"]',
        crop: 'header .header-right > div:first-child',
        markers: [
            { n: 1, target: 'header [data-open-help="novedades"]', placement: 'left' },
            { n: 2, target: 'header a[href="/docs"]', placement: 'right' },
        ],
    },
    {
        name: 'centro-ayuda-novedades',
        docImgDir: PANEL_ADMIN_IMG,
        alt: 'Panel Novedades con las últimas funciones del sistema y el enlace Ver todas',
        path: '/dashboard',
        ready: 'header [data-open-help="novedades"]',
        css: HELP_DRAWER_CSS,
        before: async (page) => {
            await page.locator('header [data-open-help="novedades"]').click();
            await page.locator('.help-drawer-custom .help-news-item').first().waitFor();
            await page.addStyleTag({ content: HELP_HIDE_PAGE });
            await page.waitForTimeout(1500);
        },
        crop: '.help-drawer-custom',
    },

    // ---------- Facturador: Empieza aquí ----------
    {
        name: 'recorrido-pantalla',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Pantalla del facturador con el menú lateral (1), los accesos directos (2), el botón Ayuda (3), el modo DEMO o Producción (4), las notificaciones (5), el menú del usuario (6) y el título de la pantalla (7)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/dashboard',
        ready: '.sidebar-left',
        css: TENANT_FULL_CSS,
        before: waitDashboard,
        crop: 'body',
        markers: [
            { n: 1, target: { tag: 'a', has: 'Preventa', within: '.sidebar-left' }, placement: 'left', dx: 16 },
            { n: 2, target: { tag: '*', text: 'NC', within: 'header.header' }, placement: 'left' },
            { n: 3, target: { tag: '*', has: 'Ayuda', within: 'header.header .header-right' }, placement: 'left' },
            { n: 4, target: '.btn-sunat', placement: 'top-left' },
            { n: 5, target: 'header.header .notifications .notification-icon', placement: 'left' },
            { n: 6, target: '#userbox', placement: 'top-left', dx: 22 },
            { n: 7, target: { tag: '*', text: 'Dashboard', within: '.page-header' }, placement: 'left' },
        ],
        maxWidth: 1200,
    },
    {
        name: 'accesos-directos-barra',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Barra superior con los accesos directos NC, POS y ME (1) y el lápiz para editarlos (2)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/dashboard',
        ready: '.sidebar-left',
        css: TENANT_FULL_CSS,
        before: waitDashboard,
        crop: ['.topbar-links-container > a:first-of-type', '.topbar-links-container > a:last-of-type'],
        markers: [
            { n: 1, target: { tag: '*', text: 'NC', within: 'header.header' }, placement: 'left' },
            { n: 2, target: '.topbar-links-container > a:last-of-type', placement: 'top-left' },
        ],
        maxWidth: 700,
    },
    {
        name: 'accesos-directos-ventana',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Ventana Accesos Directos con los cuatro menús (1), el botón rojo para quitar un acceso (2), los accesos personalizados (3) y Guardar (4)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/dashboard',
        ready: '.sidebar-left',
        css: TENANT_FULL_CSS + MODAL_CSS,
        before: async (page) => {
            await waitDashboard(page);
            await page.locator('.topbar-links-container > a:last-of-type').click();
            await page.locator('.el-dialog:visible', { hasText: 'Accesos Directos' }).first().waitFor();
            await page.waitForTimeout(1200);
        },
        crop: DIALOG,
        markers: [
            { n: 1, target: { tag: '*', text: 'Accesos Directos', within: DIALOG }, placement: 'left' },
            { n: 2, target: `${DIALOG} .el-button--danger`, placement: 'top-left' },
            { n: 3, target: { tag: '*', text: 'Accesos Personalizados', within: DIALOG }, placement: 'left' },
            { n: 4, target: { tag: 'button', has: 'Guardar', within: DIALOG }, placement: 'top-left' },
        ],
        maxWidth: 900,
    },
    {
        name: 'dashboard-filtros',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Dashboard con los filtros abiertos: Sucursal (1), Periodo (2), los botones de widgets Añadir (3), Personalizar (4) y Restablecer (5), el botón Mostrar filtros (6) y los indicadores de la semana',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/dashboard',
        ready: '.page-header',
        css: '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } body { width: 1280px !important; }',
        before: async (page) => {
            await waitDashboard(page);
            await page.locator('.page-header button[title="Mostrar filtros"]').click();
            await page.locator('.content-body label', { hasText: /^Periodo$/ }).first().waitFor();
            await page.waitForTimeout(800);
        },
        crop: ['.page-header', { tag: '.wg-card', has: 'Utilidad neta' }],
        markers: [
            { n: 1, target: { tag: 'label', text: 'Sucursal', within: '.content-body' }, placement: 'left' },
            { n: 2, target: { tag: 'label', text: 'Periodo', within: '.content-body' }, placement: 'left' },
            { n: 3, target: '.widget-btns > :nth-child(1)', placement: 'left' },
            { n: 4, target: '.widget-btns > :nth-child(2)' },
            { n: 5, target: '.widget-btns > :nth-child(3)' },
            { n: 6, target: '.page-header button[title]' },
        ],
        maxWidth: 1100,
    },
    // ── Facturador › Empieza aquí › Primeros pasos ──
    {
        name: 'primeros-pasos-empresa',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Pantalla Empresa con Nombre (1), Logo modo claro (2), SOAP Tipo (3), Usuario secundario SOL (4) y Certificado digital (5)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/companies/create',
        ready: '.page-header',
        css: TENANT_FULL_CSS,
        before: async (page) => { await page.waitForTimeout(2500); },
        crop: [{ tag: 'h3', text: 'Datos de la Empresa' }, { tag: 'button', has: 'Aceptar' }],
        markers: [
            { n: 1, target: { tag: 'label', text: 'Nombre *' }, placement: 'left' },
            { n: 2, target: { tag: 'label', text: 'Logo (modo claro)' }, placement: 'left' },
            { n: 3, target: { tag: 'label', text: 'SOAP Tipo' }, placement: 'left' },
            { n: 4, target: { tag: 'label', text: 'Usuario secundario SOL' }, placement: 'left' },
            { n: 5, target: { tag: 'label', text: 'Certificado digital (.pfx)' }, placement: 'left' },
        ],
        maxWidth: 1100,
    },
    {
        name: 'primeros-pasos-modo',
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Barra superior con el botón Modo DEMO, Conectado a SUNAT, resaltado',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/dashboard',
        ready: '.btn-sunat',
        css: TENANT_FULL_CSS,
        before: async (page) => { await page.waitForTimeout(2000); },
        crop: [{ tag: '*', has: 'Ayuda', within: 'header.header .header-right' }, '.btn-sunat'],
        highlights: ['.btn-sunat'],
        maxWidth: 700,
    },
    ...[
        ['primeros-pasos-sucursales', '/establishments', 'Oficina Principal', [
            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
            { n: 2, target: { tag: 'button', text: 'Series' }, placement: 'left' },
        ]],
        ['primeros-pasos-usuarios', '/users', 'vendedor@andina.example', [
            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
            { n: 2, target: { tag: 'th', text: 'Perfil' }, placement: 'left' },
        ]],
        ['primeros-pasos-productos', '/items', 'Leche Gloria', [
            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
            { n: 2, target: { tag: '*', text: 'Importar', within: '.page-header' }, placement: 'top-left' },
        ]],
    ].map(([name, route, lastRow, markers]) => ({
        name,
        docImgDir: FACT_IMG('empieza-aqui'),
        alt: 'Pantalla ' + name.replace('primeros-pasos-', '') + ' con el botón Nuevo (1)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: route,
        ready: '.page-header',
        css: TENANT_FULL_CSS + ' header.header { visibility: hidden !important; }',
        before: async (page) => { await page.waitForTimeout(2500); },
        crop: ['.page-header', { tag: 'tr', has: lastRow }],
        markers,
        maxWidth: 1100,
    })),
    // ── Facturador › Infórmate › Tipos de conexión con SUNAT ──
    {
        name: 'conexion-ose',
        docImgDir: FACT_IMG('informate'),
        alt: 'Tarjeta Entorno del sistema con SOAP Tipo en Producción (1), SOAP Envio en Ose (2), Credenciales del OSE (3), SOAP Url (4) y Credenciales SUNAT (5)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/companies/create',
        ready: '.sidebar-left',
        css: '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .row-mx-0 > .col-lg-6:first-child { visibility: hidden !important; }',
        before: async (page) => {
            await page.waitForTimeout(2500);
            await setVueForm(page, 'Entorno del sistema', { config_system_env: true, soap_type_id: '02', soap_send_id: '02', soap_url: 'https://ose.proveedor.pe/ol-ti-itcpe/billService' });
        },
        crop: { tag: '.card', has: 'Entorno del sistema' },
        markers: [
            { n: 1, target: { tag: 'label', text: 'SOAP Tipo' }, placement: 'left' },
            { n: 2, target: { tag: 'label', text: 'SOAP Envio' }, placement: 'left' },
            { n: 3, target: { tag: 'h4', text: 'Credenciales del OSE' }, placement: 'left' },
            { n: 4, target: { tag: 'label', text: 'SOAP Url' }, placement: 'left' },
            { n: 5, target: { tag: 'h4', text: 'Credenciales SUNAT (usuario secundario)' }, placement: 'left' },
        ],
        maxWidth: 760,
    },
    {
        name: 'conexion-pse',
        docImgDir: FACT_IMG('informate'),
        alt: 'Tarjeta Servicio PSE con Habilitar en Si (1), Proveedor PSE (2) y Usuario autenticación (3)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/companies/create',
        ready: '.sidebar-left',
        css: '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .row-mx-0 > .col-lg-6:first-child { visibility: hidden !important; }',
        before: async (page) => {
            await page.waitForTimeout(2500);
            await setVueForm(page, 'Servicio PSE', { send_document_to_pse: true });
        },
        crop: { tag: '.card', has: 'Servicio PSE' },
        markers: [
            { n: 1, target: { tag: 'label', text: 'Habilitar' }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Proveedor PSE' }, placement: 'left' },
            { n: 3, target: { tag: 'label', has: 'Usuario autenticación' }, placement: 'left' },
        ],
        maxWidth: 760,
    },
    // ── Facturador › Infórmate › Configura tus guías de remisión electrónicas ──
    {
        name: 'gre-credenciales-sistema',
        docImgDir: FACT_IMG('informate'),
        alt: 'Credenciales SUNAT con Usuario secundario SOL (1), Clave del usuario secundario SOL (2), Client ID (3) y Client Secret (4)',
        ...ANDINA_ADMIN,
        routes: preloadTenantIcons,
        path: '/companies/create',
        ready: '.sidebar-left',
        css: '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .row-mx-0 > .col-lg-6:first-child { visibility: hidden !important; }',
        before: async (page) => {
            await page.waitForTimeout(2500);
            await setVueForm(page, 'Entorno del sistema', { config_system_env: true, soap_type_id: '02', soap_send_id: '01' });
        },
        crop: { tag: '.card', has: 'Entorno del sistema' },
        markers: [
            { n: 1, target: { tag: 'label', text: 'Usuario secundario SOL *' }, placement: 'left' },
            { n: 2, target: { tag: 'label', has: 'Clave del usuario secundario SOL' }, placement: 'left' },
            { n: 3, target: { tag: 'label', text: 'Client ID' }, placement: 'left' },
            { n: 4, target: { tag: 'label', has: 'Client Secret' }, placement: 'left' },
        ],
        maxWidth: 760,
    },
    // ── Facturador › Ventas › Emitir una boleta o factura ──
    ...(() => {
        const VENTAS_IMG = FACT_IMG('ventas');
        const DOC_CSS = '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .ws-flotante, .minitour-fab { display: none !important; }';
        // Oculta la página detrás de la ventana: se aplica después de abrirla, porque esconde el menú que se espera al cargar
        const hideBehind = (page) => page.addStyleTag({ content: 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }' });
        // Sin la caja abierta el sistema no deja crear comprobantes: se usa al vendedor (tiene su caja abierta)
        const docRoutes = async (page) => {
            await preloadTenantIcons(page);
            await page.addInitScript(() => { try { localStorage.setItem('tour_doc_generate_buttons', '2'); } catch (e) {} });
        };
        const pickCustomer = async (page) => {
            await page.waitForTimeout(2500);
            const cli = page.locator('input[placeholder*="nombre o número de documento del cliente"]');
            await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click();
            await page.waitForTimeout(1200);
        };
        const openProduct = async (page) => {
            await pickCustomer(page);
            await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click();
            await page.waitForTimeout(1200);
            await page.mouse.click(5, 5);
        };
        const openProductOnly = async (page) => { await openProduct(page); await hideBehind(page); };
        const addProduct = async (page) => {
            await openProduct(page);
            const dlg = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
            await dlg.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
            if (await close.count()) await close.last().click();
            await page.waitForTimeout(1000);
        };
        const base = { docImgDir: VENTAS_IMG, ...ANDINA, routes: docRoutes, path: '/documents/create', ready: '.sidebar-left', css: DOC_CSS };
        return [
            {
                ...base,
                name: 'emitir-datos',
                alt: 'Cabecera de Nuevo Comprobante con Tipo comprobante (1), Serie (2), Cliente (3), Fec. Emisión (4), Moneda (5) e Información adicional (6)',
                before: pickCustomer,
                crop: ['header.clearfix-default', '.document-form-pinned-bar'],
                markers: [
                    { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                    { n: 3, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                    { n: 4, target: { tag: 'label', text: 'Fec. Emisión' }, placement: 'left' },
                    { n: 5, target: { tag: 'label', text: 'Moneda' }, placement: 'left' },
                    { n: 6, target: { tag: 'button', has: 'Información adicional' }, placement: 'top-left' },
                ],
                maxWidth: 1100,
            },
            {
                ...base,
                name: 'emitir-producto',
                alt: 'Ventana Agregar Producto o Servicio con Producto/Servicio (1), Cantidad (2), Precio Unitario (3) y el botón Agregar (4)',
                before: openProductOnly,
                crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                markers: [
                    { n: 1, target: { tag: 'label', text: 'Producto/Servicio' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', text: 'Cantidad' }, placement: 'left' },
                    { n: 3, target: { tag: 'label', has: 'Precio Unitario' }, placement: 'left' },
                    { n: 4, target: { tag: 'button', text: 'Agregar', within: '.el-dialog__footer' }, placement: 'top-left' },
                ],
                maxWidth: 900,
            },
            {
                ...base,
                name: 'emitir-totales',
                alt: 'Detalle con un producto y su lápiz para editarlo (1), Total a pagar (2), Condición de pago (3), Método de pago (4), Agregar pago (5), Vista Previa (6) y Generar (7)',
                before: addProduct,
                crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                markers: [
                    { n: 1, target: { tag: 'td', has: 'Arroz Costeño' }, placement: 'left' },
                    { n: 2, target: { tag: '*', text: 'Total a pagar' }, placement: 'left' },
                    { n: 3, target: { tag: '*', text: 'Condición de pago' }, placement: 'left' },
                    { n: 4, target: { tag: '*', text: 'Método de pago' }, placement: 'left' },
                    { n: 5, target: { tag: '*', has: 'Agregar pago' }, placement: 'left' },
                    { n: 6, target: { tag: 'button', has: 'Vista Previa' }, placement: 'top-left' },
                    { n: 7, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                ],
                maxWidth: 1100,
            },
            {
                ...base,
                name: 'emitir-credito',
                alt: 'Condición de pago Crédito con el plazo en Método de pago (1), la Fecha de pago (2), el Monto (3) y Agregar cuota (4)',
                before: async (page) => {
                    await addProduct(page);
                    await page.locator('.el-select', { hasText: 'Contado' }).first().click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Crédito' }).click();
                    await page.waitForTimeout(1200);
                    await page.mouse.click(5, 5);
                },
                crop: '.checkout-panel__payment',
                markers: [
                    { n: 1, target: { tag: '*', text: 'Método de pago', within: '.checkout-panel__payment' }, placement: 'left' },
                    { n: 2, target: { tag: '*', text: 'Fecha' }, placement: 'left' },
                    { n: 3, target: { tag: '*', text: 'Monto' }, placement: 'left' },
                    { n: 4, target: { tag: '*', has: 'Agregar cuota' }, placement: 'left' },
                ],
                maxWidth: 700,
            },
            {
                ...base,
                name: 'emitir-resultado',
                alt: 'Ventana Comprobante Generado con el mensaje de aceptación (1), los formatos A4, 80MM y A5 (2), el envío por correo (3) y por WhatsApp (4), Ir al listado (5) y Nuevo comprobante (6)',
                before: async (page) => {
                    await addProduct(page);
                    await page.locator('button:visible', { hasText: 'Generar' }).last().click();
                    await page.locator('.el-dialog:visible', { hasText: 'Comprobante Generado' }).waitFor({ timeout: 90000 });
                    await page.waitForTimeout(1500);
                    await hideBehind(page);
                },
                crop: { tag: '.el-dialog', has: 'Comprobante Generado' },
                markers: [
                    { n: 1, target: { tag: '.el-alert', has: 'aceptada' }, placement: 'left' },
                    { n: 2, target: { tag: 'button', text: 'A4' }, placement: 'left' },
                    { n: 3, target: { tag: '.el-input-group', text: 'Enviar' }, placement: 'left' },
                    { n: 4, target: { tag: '*', text: '+51' }, placement: 'left' },
                    { n: 5, target: { tag: 'button', has: 'Ir al listado' }, placement: 'left' },
                    { n: 6, target: { tag: 'button', has: 'Nuevo comprobante' }, placement: 'top-left' },
                ],
                maxWidth: 700,
            },
            {
                ...base,
                ...ANDINA_ADMIN,
                name: 'producto-manual-crear',
                docImgDir: FACT_IMG('ventas/casos-especiales'),
                alt: 'Ventana Nuevo Producto con Nombre (1), Precio Unitario (2), la pestaña General (3), Código de barra con VARIOUS_ITEM (4) y Guardar (5)',
                routes: preloadTenantIcons,
                path: '/items',
                before: async (page) => {
                    await page.waitForTimeout(2000);
                    await page.locator('.page-header button, .page-header a', { hasText: 'Nuevo' }).first().click(); await page.waitForTimeout(2500);
                    const d = page.locator('.el-dialog:visible').last();
                    const field = (label) => d.locator('.form-group', { has: page.locator('label', { hasText: label }) }).first().locator('input').first();
                    await field('Nombre').fill('Producto manual');
                    await field('Precio Unitario').fill('1');
                    await d.getByText('General', { exact: true }).first().click(); await page.waitForTimeout(800);
                    await field('Código de barra').fill('VARIOUS_ITEM');
                    await page.mouse.click(5, 5);
                    await hideBehind(page);
                },
                crop: { tag: '.el-dialog', has: 'Nuevo Producto' },
                markers: [
                    { n: 1, target: { tag: 'label', text: 'Nombre*' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', has: 'Precio Unitario' }, placement: 'left' },
                    { n: 3, target: { tag: '*', text: 'General', within: '.el-dialog' }, placement: 'left' },
                    { n: 4, target: { tag: 'label', has: 'Código de barra' }, placement: 'left' },
                    { n: 5, target: { tag: 'button', has: 'Guardar' }, placement: 'top-left' },
                ],
                maxWidth: 900,
            },
            {
                ...base,
                name: 'producto-manual-venta',
                docImgDir: FACT_IMG('ventas/casos-especiales'),
                alt: 'Ventana Agregar Producto o Servicio con Producto manual marcado (1), la Descripción escrita (2), Cantidad (3), Precio Unitario (4) y Agregar (5)',
                before: async (page) => {
                    await page.waitForTimeout(2500);
                    await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                    await page.mouse.click(5, 5);
                    const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await d.getByText('Producto manual').click(); await page.waitForTimeout(2500);
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Descripción del Producto' }) }).locator('input').fill('Canasta navideña armada');
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Precio Unitario' }) }).locator('input').last().fill('85');
                    await page.mouse.click(5, 5); await page.waitForTimeout(800);
                    await hideBehind(page);
                },
                crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                markers: [
                    { n: 1, target: { tag: 'label', has: 'Producto manual' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', has: 'Descripción del Producto' }, placement: 'left' },
                    { n: 3, target: { tag: 'label', text: 'Cantidad' }, placement: 'left' },
                    { n: 4, target: { tag: 'label', has: 'Precio Unitario' }, placement: 'left' },
                    { n: 5, target: { tag: 'button', text: 'Agregar', within: '.el-dialog__footer' }, placement: 'top-left' },
                ],
                maxWidth: 900,
            },
            ...(() => {
                const listBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, path: '/documents', css: DOC_CSS };
                const waitList = async (page) => { await page.locator('tbody tr', { hasText: 'FF01-219' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); };
                return [
                    {
                        ...listBase,
                        name: 'lista-comprobantes',
                        alt: 'Listado de comprobantes con Mostrar filtros (1), el Número (2), el Estado (3), las descargas XML, PDF y CDR (4), el Saldo (5), el menú de acciones (6) y el botón Nuevo (7)',
                        before: waitList,
                        crop: ['.page-header', { tag: 'tr', has: 'BB01-431' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'FF01-219', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 3, target: { tag: '*', text: 'Aceptado', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', text: 'XML', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 5, target: { tag: '*', text: 'S/ 0.00', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', within: 'tbody tr:first-child td:last-child' }, placement: 'top-left' },
                            { n: 7, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...listBase,
                        name: 'lista-filtros',
                        alt: 'Filtros del listado con Tipo comprobante (1), Fecha inicio y Fecha término (2), Clientes (3), Estado (4), Pend. de pago (5) y Buscar (6)',
                        before: async (page) => {
                            await waitList(page);
                            await page.getByText('Mostrar filtros').click(); await page.waitForTimeout(1200);
                        },
                        crop: ['.page-header', { tag: 'button', has: 'Buscar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Fecha inicio' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Clientes' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Estado' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'PEND. DE PAGO' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Buscar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...listBase,
                        name: 'lista-acciones',
                        alt: 'Menú de acciones de la factura FF01-219 con Ver detalle (1), Nota (2), Guía (3), Pagos (4), Opciones (5), Link de pago (6) y Anular (7)',
                        before: async (page) => {
                            await waitList(page);
                            await page.locator('tbody tr', { hasText: 'FF01-219' }).first().locator('td').last().locator('button').first().click();
                            await page.waitForTimeout(1200);
                        },
                        crop: [{ tag: 'th', text: 'Emisión' }, { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }],
                        markers: [
                            { n: 1, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 2, target: { tag: 'li', text: 'Nota', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 3, target: { tag: 'li', text: 'Guía', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', text: 'Pagos', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', has: 'Link de pago', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', text: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const snBase = { ...base, routes: preloadTenantIcons, docImgDir: VENTAS_IMG };
                const waitRows = async (page) => { await page.locator('tbody tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); };
                const openRowMenu = async (page, note) => {
                    await waitRows(page);
                    await page.locator('tbody tr', { hasText: note }).first().locator('td').last().locator('button').first().click();
                    await page.waitForTimeout(1200);
                };
                return [
                    {
                        ...snBase,
                        name: 'nota-venta-formulario',
                        path: '/sale-notes/create',
                        alt: 'Formulario de nota de venta con Cliente (1), Serie (2), Agregar Producto (3), Condición de pago (4) y Generar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const cli = page.locator('input[placeholder*="nombre o número de documento"]').first();
                            await cli.click(); await cli.type('4587', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible').first().click(); await page.waitForTimeout(1000);
                            await page.getByText('Agregar Producto').first().click(); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Leche Gloria' }).first().click(); await page.waitForTimeout(1200);
                            await page.mouse.click(5, 5);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1500);
                            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                            if (await close.count()) await close.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: '*', text: 'NOTA DE VENTA' }, { tag: 'label', text: 'Fec. Vencimiento' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Condición de pago' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...snBase,
                        name: 'nota-venta-lista',
                        path: '/sale-notes',
                        alt: 'Lista de notas de venta con el botón Nuevo (1), Generar comprobante desde múltiples Notas (2), la columna Comprobantes con la boleta BB01-432 (3), Estado pago (4) y el menú de acciones con Ver detalle (5), Generar comprobante (6), Generar guía (7), Imprimir (8), Duplicar nota de venta (9) y Anular (10)',
                        before: (page) => openRowMenu(page, 'NV01-1'),
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'a', has: 'múltiples Notas' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Comprobantes' }, placement: 'top-left' },
                            { n: 4, target: { tag: '*', text: 'Pagado', within: 'tbody tr:first-child' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', has: 'Generar comprobante', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', has: 'Generar guía', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 8, target: { tag: 'li', has: 'Imprimir', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 9, target: { tag: 'li', has: 'Duplicar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 10, target: { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...snBase,
                        name: 'nota-venta-generar',
                        path: '/sale-notes',
                        alt: 'Ventana para generar el comprobante de una nota de venta con Tipo comprobante (1), Serie (2), Condición de pago (3), Generar Guía Remisión (4), los pagos (5) y Generar (6)',
                        before: async (page) => {
                            await openRowMenu(page, 'NV01-1');
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Generar comprobante' }).click();
                            await page.waitForTimeout(2500);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Tipo comprobante' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Condición de pago' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Generar Guía Remisión' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Método de pago', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', text: 'Generar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                ];
            })(),
            ...(() => {
                const posBase = { ...base, routes: preloadTenantIcons, path: '/pos', css: TENANT_CSS };
                const CART_AIR = ' .pos-cart__body, .pos-cart__footer { margin-right: 24px !important; } .pos-cart__footer { margin-bottom: 24px !important; }';
                const GEAR = 'button:has(path[d^="M10.325"])';
                return [
                    {
                        ...posBase,
                        name: 'pos-carrito',
                        alt: 'Punto de venta con el buscador Buscar productos (1), las tarjetas de productos (2), la Configuración del POS (3), la cantidad en el carrito (4), el cliente (5) y el botón PAGAR (6)',
                        css: TENANT_CSS + CART_AIR,
                        before: async (page) => {
                            await posOpenCatalog(page);
                            await posAddItems(page, SALE.items);
                            await posSelectCustomer(page, SALE.customer);
                            await page.mouse.click(5, 300);
                        },
                        crop: [{ tag: '*', text: 'Al escanear código de barras' }, '.pos-cart__footer', { text: 'Galletas Soda Field 6 un.' }],
                        markers: [
                            { n: 1, target: 'input[placeholder="Buscar productos"]', placement: 'left' },
                            { n: 2, target: { text: 'Agua San Luis 625 ml' }, placement: 'top-left' },
                            { n: 3, target: GEAR, placement: 'top-left' },
                            { n: 4, target: '.pos-cart__body input', placement: 'top-left' },
                            { n: 5, target: 'input[placeholder="Seleccione un cliente"]', placement: 'left' },
                            { n: 6, target: '.pos-cart__pay', placement: 'left' },
                        ],
                        maxWidth: 1200,
                    },
                    {
                        ...posBase,
                        name: 'pos-cobro',
                        alt: 'Pantalla de cobro con el tipo de comprobante (1), la serie (2), la configuración del cobro (3), Dividir pago (4), las formas de pago con Efectivo elegido (5), Con cuánto paga el cliente (6), los montos sugeridos (7) y el Vuelto (8)',
                        before: async (page) => {
                            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
                            await page.locator('.pos-method-tile', { hasText: 'Efectivo' }).click();
                            await page.waitForTimeout(600);
                            await page.locator('.pos-card:has(.pos-method-grid) button', { hasText: 'S/50.00' }).first().click();
                            await page.waitForTimeout(600);
                        },
                        crop: [POS_DOC_CARD, POS_PAY_CARD],
                        markers: [
                            { n: 1, target: '.pos-doctype', placement: 'left' },
                            { n: 2, target: POS_DOC_CARD + ' .el-select', placement: 'top-left' },
                            { n: 3, target: '.pos-checkout__settings-button', placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Dividir pago' }, placement: 'left' },
                            { n: 5, target: '.pos-method-grid', placement: 'left' },
                            { n: 6, target: { text: 'CON CUÁNTO PAGA EL CLIENTE' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Importe exacto' }, placement: 'left' },
                            { n: 8, target: { text: 'VUELTO' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...posBase,
                        name: 'pos-venta-registrada',
                        alt: 'Ventana Venta registrada con el número BB01 y su estado Aceptado por SUNAT (1), el envío por correo y WhatsApp (2), Imprimir o descargar en Ticket 80, A4 o A5 (3) y Nueva venta (4)',
                        css: TENANT_CSS + MODAL_CSS + POS_SUCCESS_CSS,
                        before: async (page) => {
                            await posToPayment(page, { ...SALE, doc: 'BOLETA' });
                            await posPayCashExact(page);
                            await page.waitForTimeout(3500);
                        },
                        crop: DIALOG,
                        markers: [
                            { n: 1, target: { text: 'VENTA REGISTRADA' }, placement: 'left' },
                            { n: 2, target: { text: 'Enviar comprobante' }, placement: 'left' },
                            { n: 3, target: { text: 'Imprimir o descargar' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Nueva venta' }, placement: 'left' },
                        ].filter((m) => !m.skip),
                        maxWidth: 800,
                    },
                    {
                        ...posBase,
                        name: 'pos-configuracion',
                        alt: 'Ventana Configuración del POS en la pestaña Cobro con Comprobante por defecto (1), Método por defecto (2), Descuento global (3), Propinas (4) y Guardar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator(GEAR + ':visible').first().click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('.el-tabs__item', { hasText: 'Cobro' }).click(); await page.waitForTimeout(800);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Configuración del POS' },
                        markers: [
                            { n: 1, target: { text: 'Comprobante por defecto' }, placement: 'left' },
                            { n: 2, target: { text: 'Método por defecto' }, placement: 'left' },
                            { n: 3, target: { text: 'Descuento global' }, placement: 'left' },
                            { n: 4, target: { text: 'Propinas' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                ];
            })(),
            {
                ...base,
                ...ANDINA_ADMIN,
                name: 'venta-rapida-producto',
                alt: 'Ventana Nuevo Producto con la Unidad en Kilos (1) y la casilla Calcular cantidad por precio marcada (2)',
                routes: preloadTenantIcons,
                path: '/items',
                before: async (page) => {
                    await page.waitForTimeout(2000);
                    await page.locator('.page-header button, .page-header a', { hasText: 'Nuevo' }).first().click(); await page.waitForTimeout(2500);
                    const d = page.locator('.el-dialog:visible').last();
                    const fg = (label) => d.locator('.form-group', { has: page.locator('label', { hasText: label }) }).first();
                    await fg('Nombre').locator('input').first().fill('Arroz Costeño a granel');
                    await fg('Precio Unitario').locator('input').first().fill('4.50');
                    await d.getByText('General', { exact: true }).first().click(); await page.waitForTimeout(800);
                    await fg('Unidad').locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: /^\s*Kilos\s*$/ }).first().click(); await page.waitForTimeout(800);
                    await d.getByText('Calcular cantidad por precio').first().click(); await page.waitForTimeout(500);
                    await page.mouse.click(5, 5);
                    await hideBehind(page);
                },
                crop: { tag: '.el-dialog', has: 'Nuevo Producto' },
                markers: [
                    { n: 1, target: { tag: 'label', text: 'Unidad' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', has: 'Calcular cantidad por precio' }, placement: 'left' },
                ],
                maxWidth: 900,
            },
            {
                ...base,
                name: 'venta-rapida-pantalla',
                alt: 'Venta rápida con el producto a granel en kilos (1), Boleta, Factura y N. Venta (2), el cliente (3), la línea con el monto S/ 10 y la cantidad calculada de 2.2222 kg (4), Pagos (5), Ingrese monto y Vuelto (6) y Pagar (7)',
                routes: preloadTenantIcons,
                path: '/pos/garage',
                css: TENANT_FULL_CSS + ' header.header { visibility: hidden !important; }',
                before: async (page) => {
                    await page.waitForTimeout(3500);
                    await page.getByText('Todos', { exact: true }).first().click(); await page.waitForTimeout(2500);
                    await page.getByText('Arroz Costeño a granel').first().click(); await page.waitForTimeout(1200);
                    const line = await page.evaluateHandle(() => [...document.querySelectorAll('input')].find((i) => i.offsetParent && i.getBoundingClientRect().left > 880 && i.value === '4.5' && i.getBoundingClientRect().top < 400));
                    await line.asElement().click({ clickCount: 3 }); await page.keyboard.type('10'); await page.keyboard.press('Enter');
                    await page.waitForTimeout(1200);
                    await page.mouse.click(400, 120); await page.waitForTimeout(800);
                },
                crop: 'body',
                markers: [
                    { n: 1, target: { text: '00014' }, placement: 'left' },
                    { n: 2, target: { text: 'Boleta' }, placement: 'left' },
                    { n: 3, target: 'input[placeholder="Seleccionar Cliente"]', placement: 'left' },
                    { n: 4, target: { text: 'Arroz Costeño a granel' }, placement: 'left' },
                    { n: 5, target: { tag: 'button', has: 'Pagos' }, placement: 'left' },
                    { n: 6, target: { text: 'Ingrese monto' }, placement: 'left' },
                    { n: 7, target: { tag: 'button', text: 'Pagar' }, placement: 'left' },
                ],
                maxWidth: 1200,
            },
            ...(() => {
                // La demo envía las boletas de forma individual: se simulan boletas pendientes y un resumen en espera
                const pendingTicket = (number, taxed, igv, total) => ({
                    number, document_type_description: 'BOLETA DE VENTA ELECTRÓNICA', currency_type_id: 'PEN', affected_document: null,
                    total_exportation: '0.00', total_free: '0.00', total_unaffected: '0.00', total_exonerated: '0.00', total_charge: '0.00',
                    total_taxed: taxed, total_igv: igv, total,
                });
                const mockSummaryDocs = async (page) => {
                    await preloadTenantIcons(page);
                    await page.route('**/summaries/documents', (route) => route.fulfill({ json: { success: true, data: [
                        pendingTicket('BB01-443', '6.02', '1.08', '7.10'),
                        pendingTicket('BB01-444', '35.76', '6.44', '42.20'),
                    ] } }));
                };
                const mockSummaryRecords = async (page) => {
                    await preloadTenantIcons(page);
                    await page.route('**/summaries/records**', async (route) => {
                        const json = await (await route.fetch()).json();
                        const accepted = json.data.find((r) => r.identifier === 'RC-20261103-1') || json.data[0];
                        json.data = [
                            { ...accepted, id: 999, date_of_issue: '04-11-2026', date_of_reference: '04-11-2026', identifier: 'RC-20261104-1', ticket: '1793812800145',
                              state_type_id: '03', state_type_description: 'Enviado', has_cdr: false, btn_ticket: true },
                            accepted,
                        ];
                        json.meta.total = 2;
                        await route.fulfill({ json });
                    });
                };
                const sumBase = { ...base, ...ANDINA_ADMIN, path: '/summaries', css: DOC_CSS, docImgDir: FACT_IMG('comprobantes-pendientes') };
                return [
                    {
                        ...sumBase,
                        name: 'resumen-registrar',
                        alt: 'Ventana Registrar Resumen con la Fecha de emisión de comprobantes (1), Buscar comprobantes (2), las boletas encontradas BB01-443 y BB01-444 (3) y Guardar (4)',
                        routes: mockSummaryDocs,
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            await page.locator('button', { hasText: 'Nuevo' }).first().click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('button', { hasText: 'Buscar comprobantes' }).click(); await page.waitForTimeout(1500);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Registrar Resumen' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Fecha de emisión de comprobantes' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Buscar comprobantes' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Número' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...sumBase,
                        name: 'resumen-lista',
                        alt: 'Lista de resúmenes con el botón Nuevo (1), un resumen Enviado (2) con su Ticket y el botón Consultar (3), y un resumen Aceptado con sus descargas XML y CDR (4)',
                        routes: mockSummaryRecords,
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'RC-20261104-1' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', { tag: 'tr', has: 'RC-20261103-1' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { text: 'Enviado', within: 'tbody' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Consultar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', text: 'CDR' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            {
                ...base,
                name: 'nota-credito-formulario',
                docImgDir: FACT_IMG('ventas/corregir-o-anular'),
                alt: 'Formulario Nueva Nota de la factura FF01-217 con Tipo comprobante (1), Serie (2), Tipo nota de crédito en Devolución por ítem (3), Descripción (4), Agregar Producto (5), el lápiz para editar el producto (6) y Generar (7)',
                routes: preloadTenantIcons,
                path: '/documents/note/648',
                css: DOC_CSS,
                before: async (page) => {
                    await page.waitForTimeout(4000);
                    const fg = (label) => page.locator('.form-group', { has: page.locator('label', { hasText: label }) }).first();
                    await fg('Tipo nota de crédito').locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Devolución por ítem' }).click(); await page.waitForTimeout(800);
                    await fg('Descripción').locator('input, textarea').first().fill('El cliente devolvió 1 unidad');
                    await page.mouse.click(5, 5); await page.waitForTimeout(500);
                },
                crop: ['.page-header', { tag: 'button', has: 'Generar' }],
                markers: [
                    { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                    { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                    { n: 3, target: { tag: 'label', text: 'Tipo nota de crédito' }, placement: 'left' },
                    { n: 4, target: { tag: 'label', text: 'Descripción' }, placement: 'left' },
                    { n: 5, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                    { n: 6, target: 'tbody tr:first-child td:last-child button:last-child', placement: 'top-left' },
                    { n: 7, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                ],
                maxWidth: 1100,
            },
            ...(() => {
                // Nota de crédito para una factura emitida en otro sistema
                const extBase = { ...base, docImgDir: FACT_IMG('ventas/corregir-o-anular'), routes: preloadTenantIcons, path: '/documents/note-external', css: DOC_CSS };
                const hideBehind = (page) => page.addStyleTag({ content: 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }' });
                const fgx = (page, label) => page.locator('.form-group', { has: page.locator('label', { hasText: label }) }).first();
                const fillExternal = async (page) => {
                    await page.waitForTimeout(4000);
                    await page.locator('input[placeholder="F001"]').fill('F001');
                    await page.locator('input[placeholder="Correlativo"]').fill('456');
                    const cli = page.locator('input[placeholder*="nombre o número de documento del cliente"]');
                    await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click();
                    await page.waitForTimeout(800);
                    await fgx(page, 'Motivo (tipo de nota de crédito)').locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Devolución por ítem' }).click(); await page.waitForTimeout(800);
                    await fgx(page, 'Descripción / sustento').locator('input').first().fill('El cliente devolvió 1 unidad');
                    await page.mouse.click(5, 5); await page.waitForTimeout(500);
                };
                const addManual = async (page) => {
                    await page.getByRole('button', { name: /Agregar Producto/ }).first().click(); await page.waitForTimeout(2500);
                    const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Descripción del Producto' }) }).locator('input').fill('Canasta navideña armada');
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Precio Unitario' }) }).locator('input').last().fill('85');
                    await page.mouse.click(5, 5); await page.waitForTimeout(800);
                    return d;
                };
                return [
                    {
                        ...extBase,
                        name: 'nota-externa-boton',
                        path: '/documents',
                        alt: 'Listado de comprobantes con el botón Nota externa (1) junto a Nuevo',
                        before: async (page) => { await page.locator('tbody tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: '.page-header',
                        markers: [{ n: 1, target: { tag: 'a', has: 'Nota externa' }, placement: 'top-left' }],
                        maxWidth: 1100,
                    },
                    {
                        ...extBase,
                        name: 'nota-externa-original',
                        alt: 'Sección Comprobante a modificar con el Tipo de comprobante (1), la Serie y correlativo (2), la Fecha de emisión (3), la Moneda (4), el Tipo de cambio (5) y el Cliente (6)',
                        before: fillExternal,
                        crop: [{ tag: 'h5', has: 'Comprobante a modificar' }, 'div.col-lg-6.col-md-12 .el-select'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie y correlativo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Fecha de emisión' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Moneda' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Tipo de cambio' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...extBase,
                        name: 'nota-externa-nota',
                        alt: 'Sección Nota de crédito a emitir con el Tipo de nota (1), la Serie (2), el Motivo (3), la Fecha (4), el Formato de PDF (5), la Descripción (6), Agregar Producto (7), la línea del producto (8) y Generar (9)',
                        before: async (page) => { await fillExternal(page); const d = await addManual(page); await d.locator('.el-dialog__footer button', { hasText: 'Agregar' }).click(); await page.waitForTimeout(1200); await page.locator('.el-dialog:visible .el-dialog__footer button', { hasText: 'Cerrar' }).last().click(); await page.waitForTimeout(1000); await page.mouse.click(5, 5); },
                        crop: [{ tag: 'h5', has: 'a emitir' }, { tag: 'button', has: 'Generar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de nota' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie de la nota' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Motivo' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Fecha de la nota' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Formato de PDF' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Descripción' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 8, target: 'tbody tr:first-child td:last-child button:last-child', placement: 'top-left' },
                            { n: 9, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...extBase,
                        name: 'nota-externa-producto',
                        alt: 'Ventana Agregar Producto o Servicio de la nota externa, con la Descripción (1), la Cantidad (2), el Precio Unitario (3) y Agregar (4)',
                        before: async (page) => { await fillExternal(page); await addManual(page); await hideBehind(page); },
                        crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Descripción del Producto' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Cantidad' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Precio Unitario' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', text: 'Agregar', within: '.el-dialog__footer' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                ];
            })(),
            ...(() => {
                // Sin SUNAT en la demo: se simulan comprobantes sin enviar y otros por rectificar
                const pendRow = (id, number, type, group, state, customer, doc, extra) => ({
                    id, soap_type_id: '02', soap_type_description: 'Producción', date_of_issue: '04-11-2026', number,
                    customer_name: customer, customer_number: doc, total: '118.00', group_id: group, state_type_id: state,
                    state_type_description: state === '03' ? 'Enviado' : 'Registrado', document_type_description: type,
                    document_type_id: group === '01' ? '01' : '03', btn_resend: false, affected_document: null,
                    user_name: 'Rosa Quispe', user_email: 'rosa@comercialandina.pe', text_tooltip: '', ...extra,
                });
                const mockPending = (resource, rows) => async (page) => {
                    await preloadTenantIcons(page);
                    await page.route(`**/${resource}/records**`, async (route) => {
                        const json = await (await route.fetch()).json();
                        json.data = rows;
                        json.meta = { ...(json.meta || {}), total: rows.length, current_page: 1, per_page: 20 };
                        await route.fulfill({ json });
                    });
                };
                const pendBase = { ...base, ...ANDINA_ADMIN, css: DOC_CSS, docImgDir: FACT_IMG('comprobantes-pendientes') };
                return [
                    {
                        ...pendBase,
                        name: 'no-enviados-lista',
                        alt: 'Listado de comprobantes no enviados con la columna Días para enviar (1), el botón azul Enviar de una factura (2) y el botón gris de una boleta que va por resumen (3)',
                        path: '/documents/not-sent',
                        routes: mockPending('documents/not-sent', [
                            pendRow(901, 'F001-218', 'FACTURA ELECTRÓNICA', '01', '01', 'DISTRIBUIDORA LIMA SAC', '20601234567', { btn_resend: true, expiration_days: 6, is_expiration: false }),
                            pendRow(902, 'F001-215', 'FACTURA ELECTRÓNICA', '01', '01', 'CORPORACIÓN SUR EIRL', '20556677889', { btn_resend: true, expiration_days: 'El plazo de envío caducó', is_expiration: true }),
                            pendRow(903, 'B001-450', 'BOLETA DE VENTA ELECTRÓNICA', '02', '01', 'CLIENTES VARIOS', '00000000', { text_tooltip: 'Envíe mediante resúmen de boletas', expiration_days: 6, is_expiration: false }),
                        ]),
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'B001-450' }).waitFor({ timeout: 60000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', { tag: 'tr', has: 'B001-450' }],
                        markers: [
                            { n: 1, target: { tag: 'th', has: 'Días para enviar' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', within: 'tbody tr:nth-child(1)' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', within: 'tbody tr:nth-child(3)' }, placement: 'top-left' },
                        ],
                        maxWidth: 1200,
                    },
                    {
                        ...pendBase,
                        name: 'rectificacion-lista',
                        alt: 'Listado de comprobantes pendientes de rectificación con la descripción del problema (1), el botón verde Consultar CDR (2) y el botón azul Enviar (3)',
                        path: '/documents/regularize-shipping',
                        routes: mockPending('documents/regularize-shipping', [
                            pendRow(911, 'F001-220', 'FACTURA ELECTRÓNICA', '01', '01', 'DISTRIBUIDORA LIMA SAC', '20601234567', { btn_resend: true, btn_consult_cdr: true, message_regularize_shipping: '0109 - El servicio de SUNAT no está disponible' }),
                            pendRow(912, 'F001-221', 'FACTURA ELECTRÓNICA', '01', '01', 'CORPORACIÓN SUR EIRL', '20556677889', { btn_resend: true, btn_consult_cdr: true, message_regularize_shipping: '0109 - El servicio de SUNAT no está disponible' }),
                        ]),
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'F001-221' }).waitFor({ timeout: 60000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', { tag: 'tr', has: 'F001-221' }],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Descripción' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', within: 'tbody tr:nth-child(1) td:nth-last-child(2)' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', within: 'tbody tr:nth-child(1) td:last-child' }, placement: 'top-left' },
                        ],
                        maxWidth: 1200,
                    },
                ];
            })(),
            ...(() => {
                const CORREGIR_IMG = FACT_IMG('ventas/corregir-o-anular');
                const mockVoidedRecords = async (page) => {
                    await preloadTenantIcons(page);
                    await page.route('**/voided/records**', async (route) => {
                        const json = await (await route.fetch()).json();
                        const accepted = json.data.find((r) => r.identifier === 'RA-20261103-1') || json.data[0];
                        json.data = [
                            { ...accepted, id: 999, date_of_issue: '2026-11-04', date_of_reference: '2026-11-03', identifier: 'RA-20261104-1', ticket: '1793818200417',
                              state_type_id: '03', state_type_description: 'Enviado', has_cdr: false, btn_ticket: true },
                            accepted,
                        ];
                        if (json.meta) json.meta.total = 2;
                        await route.fulfill({ json });
                    });
                };
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        name: 'anular-dialogo',
                        docImgDir: CORREGIR_IMG,
                        alt: 'Ventana de anulación de la factura FF01-223 con la Descripción del motivo de anulación (1), el aviso Recuerda completar la anulación en la sección de Anulaciones (2) y el botón Anular (3)',
                        routes: preloadTenantIcons,
                        path: '/documents',
                        css: DOC_CSS,
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'FF01-223' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1000);
                            await row.locator('td').last().locator('button').first().click(); await page.waitForTimeout(1000);
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Anular' }).click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('textarea, input').first().fill('Se emitió por error: la venta no se concretó');
                            await d.locator('.el-dialog__title, .el-dialog__header').first().click();
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Descripción del motivo de anulación' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Descripción del motivo de anulación' }, placement: 'left' },
                            { n: 2, target: { tag: 'b', has: 'Recuerda completar' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Anular', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        name: 'anulaciones-lista',
                        docImgDir: CORREGIR_IMG,
                        alt: 'Listado de anulaciones con una comunicación de baja Enviado (1) y su botón Enviar Baja (2), y otra Aceptado con sus descargas XML y CDR (3)',
                        routes: mockVoidedRecords,
                        path: '/voided',
                        css: DOC_CSS,
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'RA-20261104-1' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', { tag: 'tr', has: 'RA-20261103-1' }],
                        markers: [
                            { n: 1, target: { text: 'Enviado', within: 'tbody' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Enviar Baja' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', text: 'CDR' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                // La demo no tiene comprobantes rechazados: la factura FF01-232 se muestra como Rechazado
                // y la ventana Opciones trae la respuesta de SUNAT (código 2800 del catálogo de rechazos)
                const CORREGIR_IMG = FACT_IMG('ventas/corregir-o-anular');
                const REJECTED = 'FF01-232';
                const mockRejected = async (page) => {
                    await preloadTenantIcons(page);
                    await page.route('**/documents/records**', async (route) => {
                        const json = await (await route.fetch()).json();
                        // La rechazada va primero, con dos más, para que el menú abra hacia abajo y la captura sea corta
                        const rejected = json.data.find((r) => r.number === REJECTED);
                        json.data = [{
                            ...rejected, state_type_id: '09', state_type_description: 'Rechazado', has_cdr: false,
                            btn_resend: false, btn_voided: false, btn_note: false, btn_consult_cdr: false,
                            shipping_status: null, sunat_shipping_status: null, query_status: null,
                        }, ...json.data.filter((r) => r.number !== REJECTED).slice(0, 2)];
                        await route.fulfill({ json });
                    });
                    await page.route('**/documents/record/*', async (route) => {
                        const json = await (await route.fetch()).json();
                        json.data = { ...json.data, response_message: 'El dato ingresado en el tipo de documento de identidad del receptor no esta permitido.', response_type: 'error' };
                        await route.fulfill({ json });
                    });
                };
                const rejectedBase = { ...base, ...ANDINA_ADMIN, docImgDir: CORREGIR_IMG, routes: mockRejected, path: '/documents', css: DOC_CSS };
                const openMenu = async (page) => {
                    const row = page.locator('tbody tr', { hasText: REJECTED }).first();
                    await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                    await row.locator('td').last().locator('button').first().click(); await page.waitForTimeout(1200);
                };
                return [
                    {
                        ...rejectedBase,
                        name: 'rechazo-lista',
                        alt: 'Factura FF01-232 con el estado Rechazado (1) y su menú de acciones abierto en Opciones (2)',
                        before: openMenu,
                        crop: [{ tag: 'th', text: 'Emisión' }, '.el-dropdown-menu'],
                        markers: [
                            { n: 1, target: { tag: 'span', text: 'Rechazado', within: 'tbody' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rejectedBase,
                        name: 'rechazo-motivo',
                        alt: 'Ventana Opciones de la factura FF01-232 con el motivo del rechazo de SUNAT en rojo (1)',
                        before: async (page) => {
                            await openMenu(page);
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Opciones' }).click(); await page.waitForTimeout(2500);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Comprobante Generado' },
                        markers: [
                            { n: 1, target: { tag: '.el-alert', has: 'no esta permitido' }, placement: 'left' },
                        ],
                        maxWidth: 800,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                const openSettings = async (page) => {
                    await page.waitForTimeout(2500);
                    await page.locator('.item-settings-btn').first().click({ force: true }); await page.waitForTimeout(1200);
                };
                // El descuento global se activa en Configuración del detalle y se guarda para la empresa
                const ensureGlobalDiscount = async (page) => {
                    await openSettings(page);
                    const d = page.locator('.el-dialog:visible').last();
                    const sw = d.locator('div', { has: page.locator('label', { hasText: 'Habilitar descuento global' }) }).last().locator('.el-switch').first();
                    if (!(await sw.evaluate((e) => e.classList.contains('is-checked')))) await sw.click();
                    await d.locator('button', { hasText: 'Guardar' }).click(); await page.waitForTimeout(1500);
                };
                return [
                    {
                        ...base,
                        name: 'descuento-ajustes',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Configuración del detalle con Habilitar descuento global (1), Descuento por defecto (2) y Guardar (3)',
                        before: async (page) => { await openSettings(page); await hideBehind(page); },
                        crop: { tag: '.el-dialog', has: 'Configuración del detalle' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Habilitar descuento global' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Descuento por defecto' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...base,
                        name: 'descuento-global',
                        docImgDir: CASOS_IMG,
                        alt: 'Totales con la fila Descuento global con los botones % y S/ (1), el monto S/ 4.90 (2) y el Total a pagar de S/ 20.00 (3)',
                        before: async (page) => {
                            await ensureGlobalDiscount(page);
                            await addProduct(page);
                            const input = page.locator('.summary-list__row', { hasText: 'Descuento global' }).locator('input:not([type="radio"])').first();
                            await input.fill('4.90'); await input.press('Tab'); await page.waitForTimeout(1200);
                        },
                        crop: ['.summary-list__row:has(.el-radio-group)', { tag: 'span', has: 'Total a pagar' }, '.summary-list__row:has(.el-radio-group) .el-input-number'],
                        markers: [
                            { n: 1, target: '.summary-list__row:has(.el-radio-group) .el-radio-group', placement: 'left' },
                            { n: 2, target: '.summary-list__row:has(.el-radio-group) .el-input-number', placement: 'top-left' },
                            { n: 3, target: { tag: 'span', has: 'Total a pagar' }, placement: 'left' },
                        ],
                        maxWidth: 700,
                    },
                    {
                        ...base,
                        name: 'descuento-item',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Agregar Producto o Servicio con la sección Agregar Descuentos/Cargos/Atributos especiales abierta (1), Descuentos [+ Agregar] (2), el Tipo de descuento (3), la Descripción (4), el Porcentaje 10 (5) e Ingresar monto fijo (6)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Aceite Primor' }).first().click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                            await d.getByText('Agregar Descuentos').first().click(); await page.waitForTimeout(800);
                            await d.getByText('[+ Agregar]').first().click(); await page.waitForTimeout(800);
                            const row = d.locator('table').first().locator('tbody tr').first();
                            await row.locator('.el-select').first().click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'que afectan la base' }).first().click(); await page.waitForTimeout(500);
                            await row.locator('td').nth(1).locator('input').first().fill('Cliente frecuente');
                            await row.locator('td').nth(2).locator('input').first().fill('10');
                            await d.locator('.el-dialog__title, .el-dialog__header').first().click(); await page.waitForTimeout(600);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                        markers: [
                            { n: 1, target: { has: 'Agregar Descuentos/Cargos', tag: '.el-collapse-item__header' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Descuentos' , within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: 'tbody tr td:nth-child(1) .el-select', placement: 'left' },
                            { n: 4, target: 'tbody tr td:nth-child(2) .el-input', placement: 'top-left' },
                            { n: 5, target: 'tbody tr td:nth-child(3) .el-input', placement: 'top-left' },
                            { n: 6, target: { tag: 'label', has: 'Ingresar monto fijo' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                const openExonerated = async (page) => {
                    await page.waitForTimeout(2500);
                    await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                    const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await d.locator('.el-dialog__title, .el-dialog__header').first().click();
                    await d.getByText('Editar', { exact: true }).click(); await page.waitForTimeout(600);
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Afectación Igv' }) }).locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Exonerado - Operación Onerosa' }).click(); await page.waitForTimeout(800);
                    await d.locator('.el-dialog__title, .el-dialog__header').first().click();
                    return d;
                };
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        name: 'exonerado-listado',
                        docImgDir: CASOS_IMG,
                        alt: 'Listado de afectación para productos con Exonerado - Operación Onerosa activado (1)',
                        routes: preloadTenantIcons,
                        path: '/list-item-affectations',
                        before: async (page) => { await page.locator('tr', { hasText: 'Exonerado - Operación Onerosa' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', { tag: 'tr', has: 'Inafecto - Operación Onerosa' }],
                        markers: [],
                        highlights: [{ tag: 'tr', has: 'Exonerado - Operación Onerosa' }],
                        maxWidth: 1100,
                    },
                    {
                        ...base,
                        name: 'exonerado-producto',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Agregar Producto o Servicio con la casilla Editar marcada (1) y la Afectación Igv en Exonerado - Operación Onerosa (2)',
                        before: async (page) => { await openExonerated(page); await hideBehind(page); },
                        crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Editar', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Afectación Igv' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...base,
                        name: 'exonerado-totales',
                        docImgDir: CASOS_IMG,
                        alt: 'Detalle con el producto marcado como Exonerado - Operación Onerosa (1) y los totales con Op. exoneradas S/ 24.90 (2), sin IGV, y Total a pagar S/ 24.90 (3)',
                        before: async (page) => {
                            const d = await openExonerated(page);
                            await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                            if (await close.count()) await close.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'span', has: 'Total a pagar' }, { tag: 'th', text: 'Total' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Exonerado - Operación Onerosa', within: 'tbody' }, placement: 'left' },
                            { n: 2, target: { tag: 'span', text: 'Op. exoneradas' }, placement: 'left' },
                            { n: 3, target: { tag: 'span', has: 'Total a pagar' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                const exportHeader = async (page) => {
                    await page.waitForTimeout(3000);
                    const op = page.locator('.form-group', { has: page.locator('label', { hasText: 'Tipo Operación' }) }).first();
                    await op.locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Exportación de Bienes' }).click(); await page.waitForTimeout(1500);
                    const cli = page.locator('input[placeholder*="nombre o número de documento del cliente"]');
                    await cli.click(); await cli.type('Andean', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Andean' }).first().click(); await page.waitForTimeout(1200);
                };
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        name: 'exportacion-tipos-operacion',
                        docImgDir: CASOS_IMG,
                        alt: 'Listado de tipos de operación con Exportación de Bienes activado',
                        routes: preloadTenantIcons,
                        path: '/list-operation-types',
                        before: async (page) => { await page.locator('tr', { hasText: 'Exportación de Bienes' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', { tag: 'tr', has: 'Exportación de Servicios – Prestación servicios realizados íntegramente' }],
                        markers: [],
                        highlights: [{ tag: 'tr', has: 'Exportación de Bienes' }],
                        maxWidth: 1100,
                    },
                    {
                        ...base,
                        name: 'exportacion-datos',
                        docImgDir: CASOS_IMG,
                        alt: 'Cabecera de Nuevo Comprobante con Tipo Operación en Exportación de Bienes (1), el cliente extranjero Andean Imports LLC (2) y la Moneda (3)',
                        before: exportHeader,
                        crop: ['header.clearfix-default', '.document-form-pinned-bar'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo Operación' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Moneda' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...base,
                        name: 'exportacion-totales',
                        docImgDir: CASOS_IMG,
                        alt: 'Detalle con el producto como Exportación de bienes o servicios (1) y los totales con Op. exportación S/ 24.90 (2), sin IGV, y Total a pagar (3)',
                        before: async (page) => {
                            await exportHeader(page);
                            await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                            await d.locator('.el-dialog__header').first().click();
                            await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                            await page.keyboard.press('Escape'); await page.waitForTimeout(500);
                            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                            if (await close.count()) await close.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'span', has: 'Total a pagar' }, { tag: 'th', text: 'Total' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Exportación de bienes o servicios', within: 'tbody' }, placement: 'left' },
                            { n: 2, target: { tag: 'span', text: 'Op. exportación' }, placement: 'left' },
                            { n: 3, target: { tag: 'span', has: 'Total a pagar' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const CONF_IMG = FACT_IMG('configuracion');
                const adminBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CONF_IMG };
                return [
                    {
                        ...adminBase,
                        name: 'config-sunat',
                        docImgDir: FACT_IMG('configuracion/sunat'),
                        alt: 'Configuraciones Globales con la sección SUNAT: Listado de afectación por producto (1) y Listado de tipos de operacion (2)',
                        path: '/list-settings',
                        before: async (page) => { await page.getByText('Listado de afectación por producto').first().waitFor(); await page.waitForTimeout(800); },
                        crop: [{ tag: 'h6', text: 'SUNAT' }, { tag: 'a', has: 'Tipos de motivos de transferencias' }, { tag: 'a', has: 'Listado de afectación por producto' }],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Listado de afectación por producto' }, placement: 'left' },
                            { n: 2, target: { tag: 'a', has: 'Listado de tipos de operacion' }, placement: 'left' },
                        ],
                        maxWidth: 700,
                    },
                    {
                        ...adminBase,
                        name: 'config-afectaciones',
                        docImgDir: FACT_IMG('configuracion/sunat'),
                        alt: 'Listado de afectación para productos agrupado en GRAVADO, EXONERADO, INAFECTO y EXPORTACIÓN, con el grupo (1), el interruptor Activo (2) y la Descripción (3)',
                        path: '/list-item-affectations',
                        before: async (page) => { await page.locator('tr', { hasText: 'Exonerado - Operación Onerosa' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', { tag: 'tr', has: 'Inafecto - Operación Onerosa' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'EXONERADO', within: 'tbody' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Activo' }, placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Descripción' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                const PANEL_CSS = DOC_CSS + ' .additional-information.show { right: 40px !important; top: 40px !important; bottom: auto !important; height: auto !important; max-height: 820px !important; border-radius: 12px; }';
                const toggleInfo = async (page, text) => {
                    const h = await page.evaluateHandle((text) => {
                        const t = [...document.querySelectorAll('.additional-information *')].find((e) => e.childElementCount === 0 && e.textContent.trim() === text);
                        let x = t; while (x && !x.querySelector('.el-switch')) x = x.parentElement;
                        return x.querySelector('.el-switch');
                    }, text);
                    await h.asElement().click(); await page.waitForTimeout(1000);
                };
                const saleWith = async (page, quantity) => {
                    await pickCustomer(page);
                    await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                    const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await d.locator('.el-dialog__header').first().click();
                    if (quantity.price) await d.locator('.form-group', { has: page.locator('label', { hasText: 'Precio Unitario' }) }).locator('input').last().fill(quantity.price);
                    if (quantity.qty) await d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).locator('input').first().fill(quantity.qty);
                    await page.waitForTimeout(400);
                    await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
                    const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                    if (await close.count()) await close.last().click();
                    await page.waitForTimeout(800);
                    await page.getByText('Información adicional').first().click(); await page.waitForTimeout(1200);
                };
                const deductionPanel = async (page) => {
                    await saleWith(page, { qty: '10' });
                    await toggleInfo(page, 'Deducción de los pagos anticipados');
                    await page.locator('.additional-information').getByText('Agregar comprobante anticipado').click(); await page.waitForTimeout(800);
                    await page.locator('.additional-information table .el-select').first().click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'FF01-231' }).click(); await page.waitForTimeout(1500);
                };
                // Anticipo pendiente de deducir: en la demo se descuenta al primer uso, así que se simula
                const mockPrepayments = async (page) => {
                    await docRoutes(page);
                    await page.route('**/documents/prepayments/**', (route) => route.fulfill({ json: [
                        { id: 9001, description: 'FF01-231', series: 'FF01', number: 231, document_type_id: '02', amount: 84.75, total: 100 },
                    ] }));
                };
                return [
                    {
                        ...base,
                        name: 'anticipo-factura',
                        docImgDir: CASOS_IMG,
                        alt: 'Panel Información Adicional con ¿Es un pago anticipado? activado (1) y su afectación Gravado (2)',
                        css: PANEL_CSS,
                        before: async (page) => {
                            await saleWith(page, { price: '100' });
                            await toggleInfo(page, '¿Es un pago anticipado?');
                        },
                        crop: [{ tag: '*', text: 'Información Adicional', within: '.additional-information' }, { tag: '*', text: 'Mostrar términos y condiciones.' }, '.additional-information .el-switch'],
                        markers: [
                            { n: 1, target: { tag: '*', text: '¿Es un pago anticipado?' }, placement: 'left' },
                            { n: 2, target: '.additional-information .el-select', placement: 'left' },
                        ],
                        maxWidth: 600,
                    },
                    {
                        ...base,
                        name: 'anticipo-deduccion',
                        docImgDir: CASOS_IMG,
                        alt: 'Panel Información Adicional con Deducción de los pagos anticipados activado (1), su afectación Gravado (2), el anticipo FF01-231 con su monto sin IGV (3) y Agregar comprobante anticipado (4)',
                        routes: mockPrepayments,
                        css: PANEL_CSS,
                        before: deductionPanel,
                        crop: [{ tag: '*', text: 'Información Adicional', within: '.additional-information' }, { tag: '*', text: 'Mostrar términos y condiciones.' }, '.additional-information .el-switch'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Deducción de los pagos anticipados' }, placement: 'left' },
                            { n: 2, target: '.additional-information .el-select', placement: 'left' },
                            { n: 3, target: '.additional-information table .el-select', placement: 'left' },
                            { n: 4, target: { tag: '*', has: 'Agregar comprobante anticipado', within: '.additional-information' }, placement: 'left' },
                        ],
                        maxWidth: 600,
                    },
                    {
                        ...base,
                        name: 'anticipo-deduccion-totales',
                        docImgDir: CASOS_IMG,
                        alt: 'Factura final con 10 unidades por S/ 249.00 (1) y los totales con Anticipos S/ 84.75 (2), Subtotal S/ 249.00 (3) y Total a pagar S/ 149.00 (4)',
                        routes: mockPrepayments,
                        before: async (page) => {
                            await deductionPanel(page);
                            await page.getByText('Información adicional').first().click({ force: true }); await page.waitForTimeout(1200);
                        },
                        crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'span', has: 'Total a pagar' }, { tag: 'th', text: 'Total' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'S/ 249.00', within: 'tbody' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'span', text: 'Anticipos' }, placement: 'left' },
                            { n: 3, target: { tag: 'span', text: 'Subtotal' }, placement: 'left' },
                            { n: 4, target: { tag: 'span', has: 'Total a pagar' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                const detractionSale = async (page) => {
                    await pickCustomer(page);
                    await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                    await page.mouse.click(5, 5);
                    const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await d.getByText('Producto manual').click(); await page.waitForTimeout(2500);
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Descripción del Producto' }) }).locator('input').fill('Servicio de mantenimiento de equipos');
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Precio Unitario' }) }).locator('input').last().fill('1200');
                    await d.locator('.el-dialog__header').first().click(); await page.waitForTimeout(400);
                    await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
                    const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                    if (await close.count()) await close.last().click();
                    await page.waitForTimeout(800);
                    const op = page.locator('.form-group', { has: page.locator('label', { hasText: 'Tipo Operación' }) }).first();
                    await op.locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Operación Sujeta a Detracción' }).first().click(); await page.waitForTimeout(2500);
                    const dd = page.locator('.el-dialog:visible', { hasText: 'Registrar datos de detracción' }).last();
                    await dd.locator('.form-group', { has: page.locator('label', { hasText: 'Bienes y servicios' }) }).locator('.el-select').click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Mantenimiento y reparación' }).first().click(); await page.waitForTimeout(1200);
                    await dd.locator('.el-dialog__header').first().click(); await page.waitForTimeout(800);
                    return dd;
                };
                return [
                    {
                        ...base,
                        name: 'detraccion-datos',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Registrar datos de detracción con Bienes y servicios sujetos a detracciones (1), Método pago - Detracción (2), N° Cta Detracciones (3), N° Constancia de pago (4), Monto de la detracción S/ 144 (5) y Guardar (6)',
                        before: async (page) => { await detractionSale(page); await hideBehind(page); },
                        crop: { tag: '.el-dialog', has: 'Registrar datos de detracción' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Bienes y servicios sujetos' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Método pago - Detracción' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'N° Cta Detracciones' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'N° Constancia de pago' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Monto de la detracción' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...base,
                        name: 'detraccion-totales',
                        docImgDir: CASOS_IMG,
                        alt: 'Totales de una factura con detracción: M. detracción S/ 144.00 (1), Total a pagar S/ 1,200.00 (2) y M. pendiente S/ 1,056.00 (3), que es lo que cobra el vendedor',
                        before: async (page) => {
                            const dd = await detractionSale(page);
                            await dd.locator('button', { hasText: 'Guardar' }).click(); await page.waitForTimeout(1500);
                        },
                        crop: [{ tag: 'span', text: 'M. detracción' }, { tag: '*', text: 'M. pendiente' }, { tag: 'span', has: 'Total a pagar' }, '.checkout-panel__payment'],
                        markers: [
                            { n: 1, target: { tag: 'span', text: 'M. detracción' }, placement: 'left' },
                            { n: 2, target: { tag: 'span', has: 'Total a pagar' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'M. pendiente' }, placement: 'left' },
                        ],
                        maxWidth: 800,
                    },
                ];
            })(),
            ...(() => {
                const CASOS_IMG = FACT_IMG('ventas/casos-especiales');
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        name: 'precios-producto',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Editar Producto de Coca Cola 1.5 L en la pestaña Presentaciones (1) con la fila de Unidades abierta (2) y sus precios Precio 1 S/ 6.50 (3), Precio 2 S/ 6.00 (4) y Precio 3 S/ 5.80 (5)',
                        routes: preloadTenantIcons,
                        path: '/items',
                        before: async (page) => {
                            await page.waitForTimeout(4000);
                            let row = page.locator('tbody tr', { hasText: 'Coca Cola 1.5 L' }).first();
                            if (!(await row.count())) { await page.locator('.el-pagination .el-pager li', { hasText: /^2$/ }).first().click(); await page.waitForTimeout(3000); }
                            row = page.locator('tbody tr', { hasText: 'Coca Cola 1.5 L' }).first();
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(800);
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Editar' }).first().click(); await page.waitForTimeout(2500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.getByText('Presentaciones', { exact: true }).first().click(); await page.waitForTimeout(1200);
                            if (!(await d.locator('.prices-row:visible').count())) { await d.locator('tbody tr').first().locator('td').first().click(); await page.waitForTimeout(1000); }
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Editar Producto' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Presentaciones', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'td', text: 'Unidades' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Precio 1' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Precio 2' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Precio 3' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...base,
                        name: 'precios-comprobante',
                        docImgDir: CASOS_IMG,
                        alt: 'Ventana Agregar Producto o Servicio con la Lista de Precios de Coca Cola 1.5 L (1), el botón Precio 2 - 6.00 elegido (2) y el Precio Unitario actualizado a 6.00 (3)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Coca Cola 1.5 L' }).first().click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                            await d.locator('.el-dialog__header').first().click();
                            await d.locator('button', { hasText: 'Precio 2 - 6.00' }).click(); await page.waitForTimeout(1000);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Agregar Producto o Servicio' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Lista de Precios', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Precio 2 - 6.00' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'label', has: 'Precio Unitario' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...base,
                        name: 'precios-pos',
                        docImgDir: CASOS_IMG,
                        alt: 'Punto de venta con el selector de precio en Precio 2 (1) y la tarjeta de Coca Cola 1.5 L con el precio S/ 6.00 (2)',
                        routes: preloadTenantIcons,
                        path: '/pos',
                        css: TENANT_CSS,
                        before: async (page) => {
                            await page.waitForTimeout(3500);
                            await page.locator('.el-select:visible').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Precio 2' }).first().click(); await page.waitForTimeout(1500);
                            await posOpenCatalog(page);
                        },
                        crop: [{ tag: '*', text: 'Al escanear código de barras' }, { text: 'S/ 6.00' }, '.el-select'],
                        markers: [
                            { n: 1, target: '.el-select', placement: 'left' },
                            { n: 2, target: { text: 'S/ 6.00' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            ...(() => {
                const PREVENTA_IMG = FACT_IMG('preventa');
                const fillQuotation = async (page) => {
                    await page.waitForTimeout(4000);
                    const cli = page.locator('input[placeholder*="nombre o número de documento"]').first();
                    await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click(); await page.waitForTimeout(1000);
                    await page.locator('.form-group', { has: page.locator('label', { hasText: 'Tiempo de Validez' }) }).first().locator('input').first().fill('15 días');
                    await page.getByText('Agregar Producto').first().click(); await page.waitForTimeout(2000);
                    const d = page.locator('.el-dialog:visible').last();
                    const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                    await ps.click(); await ps.type('Arroz Coste', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                    await d.locator('.el-dialog__header').first().click();
                    await d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).locator('input').first().fill('20');
                    await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
                    const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                    if (await close.count()) await close.last().click();
                    await page.waitForTimeout(1000);
                };
                const quoBase = { ...base, routes: preloadTenantIcons, docImgDir: PREVENTA_IMG, css: DOC_CSS + ' .toggle-button-invoice, .toggle-button { display: none !important; }' };
                return [
                    {
                        ...quoBase,
                        name: 'cotizacion-formulario',
                        path: '/quotations/create',
                        alt: 'Formulario de cotización con Tiempo de Validez (1), Cliente (2), Condición de pago (3), Agregar Producto (4) y Generar (5)',
                        before: fillQuotation,
                        crop: [{ tag: '*', text: 'COTIZACIÓN' }, { tag: 'label', text: 'Tiempo de Validez' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tiempo de Validez' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Condición de pago' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...quoBase,
                        name: 'cotizacion-lista',
                        path: '/quotations',
                        alt: 'Lista de cotizaciones con el Estado (1), el botón PDF (2) y el menú de acciones con Generar comprobante (3), Generar nota de venta (4), Enviar cotización (5), Generar contrato (6), Editar (7) y Duplicar (8)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'COT-2' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }],
                        markers: [
                            { n: 1, target: 'tbody tr:first-child .el-select', placement: 'top-left' },
                            { n: 2, target: { tag: 'button', text: 'PDF', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'li', has: 'Generar comprobante', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', has: 'Generar nota de venta', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', has: 'Enviar cotización', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', has: 'Generar contrato', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 8, target: { tag: 'li', text: 'Duplicar', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Pedidos: PD-1 es el pedido de ejemplo (sin comprobante); PD-2 está anulado
                    {
                        ...quoBase,
                        name: 'pedido-formulario',
                        path: '/order-notes/create',
                        alt: 'Formulario de pedido con Fec. Entrega (1), Cliente (2), Agregar Producto (3), Pagos referenciales (4) y Generar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const cli = page.locator('input[placeholder*="nombre o número de documento"]').first();
                            await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click(); await page.waitForTimeout(1000);
                            await page.getByText('Agregar Producto').first().click(); await page.waitForTimeout(2000);
                            const d = page.locator('.el-dialog:visible').last();
                            const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                            await ps.click(); await ps.type('Arroz Coste', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                            await d.locator('.el-dialog__header').first().click();
                            await d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).locator('input').first().fill('10');
                            await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                            await page.keyboard.press('Escape'); await page.waitForTimeout(400);
                            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                            if (await close.count()) await close.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: '*', text: 'PEDIDO' }, { tag: 'label', text: 'Fec. Entrega' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fec. Entrega' } },
                            { n: 2, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 4, target: { tag: 'span', has: 'Pagos referenciales' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'pedido-generar',
                        path: '/order-notes',
                        alt: 'Ventana Generar comprobante del pedido PD-1 con Tipo comprobante (1), Serie (2), Condición de pago (3), Método de pago con el monto del pedido (4) y Generar (5)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'PD-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(800);
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Generar comprobante' }).first().click(); await page.waitForTimeout(2500);
                        },
                        crop: ['.el-dialog__wrapper:not([style*="display: none"]) .el-dialog'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Condición de pago' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Método de pago', within: '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Generar', within: '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'pedido-lista',
                        path: '/order-notes',
                        alt: 'Lista de pedidos con Nuevo (1), Generar comprobantes (2) y el menú de acciones con Generar comprobante (3), Editar (4), Duplicar (5), Crear Guía (6) y Anular (7)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'PD-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }, { tag: 'button', has: 'Generar comprobantes' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Generar comprobantes' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'li', has: 'Generar comprobante', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', text: 'Duplicar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Crear Guía', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', text: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Oportunidad de venta: CASO-1 es la oportunidad de ejemplo (sin cotización ni orden de compra)
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'oportunidad-formulario',
                        path: '/sale-opportunities/create',
                        alt: 'Formulario de oportunidad de venta con Cliente (1), Observaciones (2), Detalles (3), el botón para cargar archivos con el requerimiento adjunto (4), Agregar Producto (5) y Generar (6)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const cli = page.locator('input[placeholder*="nombre o número de documento"]').first();
                            await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click(); await page.waitForTimeout(800);
                            const field = (l) => page.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first().locator('textarea, input').first();
                            await field('Observaci').fill('El cliente pide precio por volumen para abastecer sus 3 tiendas.');
                            await field('Detalles').fill('Entrega mensual en su almacén de Ate. Requerimiento adjunto.');
                            await page.locator('input[type=file][name=file]').setInputFiles({
                                name: 'requerimiento-cliente.pdf', mimeType: 'application/pdf',
                                buffer: Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n'),
                            });
                            await page.waitForTimeout(2500);
                            await page.getByText('Agregar Producto').first().click(); await page.waitForTimeout(2000);
                            const d = page.locator('.el-dialog:visible').last();
                            const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                            await ps.click(); await ps.type('Arroz Coste', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1200);
                            await d.locator('.el-dialog__header').first().click();
                            await d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).locator('input').first().fill('50');
                            await d.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                            await page.keyboard.press('Escape'); await page.waitForTimeout(400);
                            const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                            if (await close.count()) await close.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: '*', text: 'OPORTUNIDAD DE VENTA' }, { tag: 'label', text: 'Fec. Emisión' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Observaci' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Detalles' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Clic para cargar archivos' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'oportunidad-lista',
                        path: '/sale-opportunities',
                        alt: 'Lista de oportunidades de venta con Nuevo (1), la columna Archivos (2) y el menú de acciones con Generar O. Compra (3), Generar Cotización (4), Editar (5) y Opciones (6)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'CASO-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Opciones', within: '.el-dropdown-menu' }, 'tbody tr'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Archivos' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'li', has: 'Generar O. Compra', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', has: 'Generar Cotización', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Contratos: CNT-1 sale de COT-1 (COT-2 se deja sin contrato para la captura de cotizaciones)
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'contrato-formulario',
                        path: '/contracts/generate-quotation/2',
                        alt: 'Formulario de contrato generado desde una cotización con Fec. Vencimiento (1), Fec. Entrega (2), el Cliente y los productos de la cotización (3), Término de pago (4) y Generar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const date = async (label, v) => {
                                const i = page.locator('.form-group', { has: page.locator('label', { hasText: label }) }).first().locator('input').first();
                                await i.click(); await i.fill(v); await i.press('Enter'); await page.waitForTimeout(500);
                            };
                            await date('Fec. Vencimiento', '30-11-2026');
                            await date('Fec. Entrega', '20-11-2026');
                            await page.locator('address').first().click({ force: true });
                            await page.waitForTimeout(800);
                        },
                        crop: [{ tag: '*', text: 'CONTRATO' }, { tag: 'label', has: 'Fec. Entrega' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fec. Vencimiento' } },
                            { n: 2, target: { tag: 'label', has: 'Fec. Entrega' } },
                            { n: 3, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Término de pago' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...quoBase,
                        ...ANDINA_ADMIN,
                        name: 'contrato-lista',
                        path: '/contracts',
                        alt: 'Lista de contratos con Listar Ordenes de Produccion (1), el Estado del contrato (2), la Cotización de origen (3) y el menú de acciones con Ver detalle (4), Editar (5), Opciones (6) y Anular (7)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'CNT-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }, 'tbody tr'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Listar Ordenes de Produccion' } },
                            { n: 2, target: 'tbody tr:first-child .el-select', placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Cotización' } },
                            { n: 4, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', text: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Servicio de soporte técnico: la ficha 2 la creó el vendedor (guardar exige caja abierta)
                    ...(() => {
                        const DLG = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                        const openMenu = async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'PF3K9X21' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').first().click(); await page.waitForTimeout(1000);
                        };
                        return [
                            {
                                ...quoBase,
                                name: 'servicio-tecnico-formulario',
                                path: '/technical-services',
                                alt: 'Ventana Nuevo servicio técnico con Cliente (1), Descripción (2), las pestañas General, Notas y Productos (3), Motivo de ingreso y Estado del equipo (4), Número de serie, Marca y Equipo (5), Costo del Servicio (6), el tipo de servicio (7) y Guardar (8)',
                                before: async (page) => {
                                    await page.waitForTimeout(2500);
                                    await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3000);
                                    const d = page.locator('.el-dialog:visible').last();
                                    const cli = d.locator('input[placeholder*="nombre o número de documento"]').first();
                                    await cli.click(); await cli.type('4587', { delay: 80 }); await page.waitForTimeout(2000);
                                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'María Fernanda Salazar' }).first().click(); await page.waitForTimeout(800);
                                    const f = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first().locator('textarea, input').first();
                                    await f('Celular').fill('987654321');
                                    await f('Descripción').fill('Mantenimiento y reparación de laptop');
                                    await f('Motivo de ingreso').fill('No enciende y se apaga al conectar el cargador');
                                    await f('Estado').fill('Rayones en la tapa. Llega sin cargador');
                                    await f('Número de serie').fill('PF3K9X21');
                                    await f('Marca').fill('Lenovo');
                                    await f('Equipo').fill('Laptop IdeaPad 3');
                                    const c = f('Costo del Servicio'); await c.click(); await c.press('Meta+a'); await c.type('150'); await c.press('Tab');
                                    await d.locator('.el-checkbox', { hasText: 'Reparación' }).click();
                                    await d.locator('.el-checkbox', { hasText: 'Diagnostico' }).click();
                                    await d.locator('label', { hasText: 'Equipo' }).first().click(); await page.waitForTimeout(800);
                                },
                                crop: [DLG],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'Cliente', within: DLG }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'Descripción', within: DLG }, placement: 'left' },
                                    { n: 3, target: `${DLG} .el-tabs__nav`, placement: 'left' },
                                    { n: 4, target: { tag: 'label', text: 'Motivo de ingreso', within: DLG }, placement: 'left' },
                                    { n: 5, target: { tag: 'label', text: 'Número de serie', within: DLG }, placement: 'left' },
                                    { n: 6, target: { tag: 'label', text: 'Costo del Servicio', within: DLG }, placement: 'left' },
                                    { n: 7, target: { tag: 'label', has: 'Reparación', within: DLG }, placement: 'left' },
                                    { n: 8, target: { tag: 'button', text: 'Guardar', within: DLG }, placement: 'top-left' },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...quoBase,
                                ...ANDINA_ADMIN,
                                name: 'servicio-tecnico-lista',
                                path: '/technical-services',
                                alt: 'Lista de servicios técnicos con Nuevo (1), el botón Pagos (2), el Saldo (3), el PDF (4) y el menú de acciones con Generar comprobante (5), Editar (6) y Eliminar (7)',
                                before: openMenu,
                                crop: ['.page-header', { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, 'tbody tr'],
                                markers: [
                                    { n: 1, target: { tag: 'button', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                                    { n: 2, target: { tag: 'button', text: 'Pagos', within: 'tbody tr' }, placement: 'top-left' },
                                    { n: 3, target: { tag: 'th', text: 'Saldo' } },
                                    { n: 4, target: { tag: 'button', text: 'PDF', within: 'tbody tr' }, placement: 'top-left' },
                                    { n: 5, target: { tag: 'li', has: 'Generar comprobante', within: '.el-dropdown-menu' }, placement: 'left' },
                                    { n: 6, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                                    { n: 7, target: { tag: 'li', text: 'Eliminar', within: '.el-dropdown-menu' }, placement: 'left' },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...quoBase,
                                ...ANDINA_ADMIN,
                                name: 'servicio-tecnico-generar',
                                path: '/technical-services',
                                alt: 'Ventana Servicio de soporte técnico para generar el comprobante, con Tipo comprobante (1), Serie (2), Descripción del servicio armada con los datos de la ficha (3), Agregar pago (4) y Generar (5)',
                                before: async (page) => {
                                    await openMenu(page);
                                    await page.locator('.el-dropdown-menu:visible li', { hasText: 'Generar comprobante' }).first().click(); await page.waitForTimeout(2500);
                                },
                                crop: [DLG],
                                markers: [
                                    { n: 1, target: { tag: 'label', has: 'Tipo comprobant', within: DLG }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'Serie', within: DLG }, placement: 'top-left', dx: 52, dy: 11 },
                                    { n: 3, target: { tag: 'label', has: 'Descripción del servicio', within: DLG }, placement: 'left' },
                                    { n: 4, target: { tag: '*', text: 'Agregar pago', within: DLG }, placement: 'left' },
                                    { n: 5, target: { tag: 'button', text: 'Generar', within: DLG }, placement: 'top-left' },
                                ],
                                maxWidth: 1100,
                            },
                        ];
                    })(),
                ];
            })(),
            ...(() => {
                const CONF_IMG = FACT_IMG('configuracion');
                const adminCfg = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CONF_IMG, css: DOC_CSS };
                return [
                    {
                        ...adminCfg,
                        name: 'config-tarea-nueva',
                        docImgDir: FACT_IMG('configuracion/avanzado'),
                        path: '/tasks',
                        alt: 'Ventana Nueva tarea con la Tarea Envío de resúmenes a SUNAT (1), la Hora de ejecución 23:00 (2) y Guardar (3)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: 'Nueva' }).first().click({ force: true }); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog', { hasText: 'Nueva tarea' }).first();
                            await d.locator('.el-select').first().click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown__item', { hasText: 'Envío de resúmenes a SUNAT' }).last().click(); await page.waitForTimeout(600);
                            const t = d.locator('.el-date-editor input').first();
                            await t.click(); await t.fill('23:00'); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
                            await d.locator('.el-dialog__header').first().click(); await page.waitForTimeout(400);
                            await hideBehind(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Nueva tarea' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tarea' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Hora de ejecución' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...adminCfg,
                        name: 'config-giro',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/bussiness_turns',
                        alt: 'Pantalla Giros de negocio con las pestañas Hoteles, Restaurantes, Grifos y Farmacia (1) y, en la pestaña Grifos, el interruptor para activar el giro con su descripción (2)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('.el-tabs__item', { hasText: 'Grifos' }).first().click(); await page.waitForTimeout(1200);
                        },
                        crop: ['.page-header', '.el-tabs'],
                        markers: [
                            { n: 1, target: '.el-tabs__nav', placement: 'left' },
                            { n: 2, target: '.el-tab-pane:not([style*="display: none"]) .el-switch', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...adminCfg,
                        name: 'config-detracciones',
                        docImgDir: FACT_IMG('configuracion/sunat'),
                        path: '/list-detractions',
                        alt: 'Listado de tipos de detracciones con el botón Nuevo (1), y las columnas T. Operación (2), Código (3), Porcentaje (4), Activo (5) y Acciones para editar (6)',
                        before: async (page) => { await page.locator('tbody tr').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', { tag: 'tr', has: 'Otros servicios empresariales' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'T. Operación' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Código' }, placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Porcentaje' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Activo' }, placement: 'top-left' },
                            { n: 6, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...adminCfg,
                        name: 'config-unidades',
                        docImgDir: FACT_IMG('configuracion/sunat'),
                        path: '/list-units',
                        alt: 'Listado de unidades con el botón Nuevo (1), el filtro de Estado en Activos (2), las columnas Código (3), Activo (4), Descripción y Símbolo, y los botones de Acciones para editar (5)',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }',
                        before: async (page) => { await page.locator('tbody tr').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody tr:nth-child(6)'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: '.el-select', placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Código' }, placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Activo' }, placement: 'left' },
                            { n: 5, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...adminCfg,
                        name: 'config-unidad-nueva',
                        docImgDir: FACT_IMG('configuracion/sunat'),
                        path: '/list-units',
                        alt: 'Ventana Nueva Unidad con Código (1), Descripción (2), Símbolo (3), el interruptor Activo (4) y Guardar (5)',
                        before: async (page) => {
                            await page.locator('tbody tr').first().waitFor({ timeout: 30000 });
                            await page.locator('button', { hasText: 'Nuevo' }).first().click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('input').nth(0).fill('SAC');
                            await d.locator('input').nth(1).fill('SACO');
                            await d.locator('input').nth(2).fill('sc');
                            await d.locator('.el-dialog__title').first().click();
                            await page.addStyleTag({ content: 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }' });
                        },
                        crop: { tag: '.el-dialog', has: 'Nueva Unidad' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Código' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Descripción' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Símbolo' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Activo' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    // Empresa: se marca cada tarjeta con un id para recortarla y anotar dentro de ella
                    ...(() => {
                        const tagCards = async (page) => {
                            await page.waitForTimeout(2500);
                            await page.evaluate(() => {
                                const ids = { 'Datos de la Empresa': 'docs-emp-datos', 'Entorno del sistema': 'docs-emp-entorno', 'Certificado': 'docs-emp-cert', 'Servicio PSE': 'docs-emp-pse', 'Consulta integrada de CPE': 'docs-emp-cpe', 'Configuración de pagos': 'docs-emp-pagos' };
                                for (const h of document.querySelectorAll('h3, h2, .card-header')) {
                                    const t = h.innerText.replace(/\s+/g, ' ').trim();
                                    const key = Object.keys(ids).find((k) => t.startsWith(k));
                                    const card = key && h.closest('.card');
                                    if (card && !card.id) card.id = ids[key];
                                }
                            });
                        };
                        const emp = { ...adminCfg, path: '/companies/create', ready: '.page-header', maxWidth: 1100 };
                        return [
                            {
                                ...emp,
                                name: 'config-empresa-datos',
                                docImgDir: FACT_IMG('configuracion/empresa'),
                                alt: 'Tarjeta Datos de la Empresa con Nombre (1), Título (nombre web) (2), Logo (modo claro) (3), Favicon (4), N° Cuenta de detracción (5), Rúbrica (6) y Guardar (7)',
                                before: tagCards,
                                crop: ['#docs-emp-datos'],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'Nombre *', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'Título (nombre web)', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 3, target: { tag: 'label', text: 'Logo (modo claro)', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 4, target: { tag: 'label', text: 'Favicon (ícono web)', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 5, target: { tag: 'label', text: 'N° Cuenta de detracción', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 6, target: { tag: 'label', text: 'Rúbrica (Firma digital)', within: '#docs-emp-datos' }, placement: 'left' },
                                    { n: 7, target: { tag: 'button', has: 'Guardar', within: '#docs-emp-datos' }, placement: 'left' },
                                ],
                            },
                            {
                                ...emp,
                                name: 'config-empresa-sunat',
                                docImgDir: FACT_IMG('configuracion/empresa'),
                                alt: 'Tarjetas Entorno del sistema con SOAP Tipo (1), SOAP Envio (2), Usuario secundario SOL (3), Client ID (4) y Guardar (5); Certificado digital (6) y Servicio PSE (7)',
                                before: tagCards,
                                crop: ['#docs-emp-entorno', '#docs-emp-pse'],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'SOAP Tipo', within: '#docs-emp-entorno' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'SOAP Envio', within: '#docs-emp-entorno' }, placement: 'left' },
                                    { n: 3, target: { tag: 'label', text: 'Usuario secundario SOL', within: '#docs-emp-entorno' }, placement: 'left' },
                                    { n: 4, target: { tag: 'label', text: 'Client ID', within: '#docs-emp-entorno' }, placement: 'left' },
                                    { n: 5, target: { tag: 'button', has: 'Guardar', within: '#docs-emp-entorno' }, placement: 'left' },
                                    { n: 6, target: { tag: 'label', text: 'Certificado digital (.pfx)', within: '#docs-emp-cert' }, placement: 'left' },
                                    { n: 7, target: { tag: '*', text: 'Habilitar', within: '#docs-emp-pse' }, placement: 'left' },
                                ],
                            },
                            {
                                ...emp,
                                name: 'certificado-sistema',
                                docImgDir: FACT_IMG('informate'),
                                alt: 'Tarjeta Certificado con Certificado digital (.pfx) (1), Contraseña (2) y Aceptar (3)',
                                before: tagCards,
                                crop: ['#docs-emp-cert'],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'Certificado digital (.pfx)', within: '#docs-emp-cert' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', has: 'Contraseña', within: '#docs-emp-cert' }, placement: 'left' },
                                    { n: 3, target: { tag: 'button', has: 'Aceptar', within: '#docs-emp-cert' }, placement: 'top-left' },
                                ],
                            },
                            {
                                ...emp,
                                name: 'config-empresa-pagos',
                                docImgDir: FACT_IMG('configuracion/empresa'),
                                alt: 'Tarjetas Consulta integrada de CPE con Client ID (1), y Configuración de pagos con las pestañas Yape, Mercado Pago, Culqi e Izipay (2) y el interruptor Habilitar (3)',
                                before: tagCards,
                                crop: ['#docs-emp-cpe', '#docs-emp-pagos'],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'Client ID', within: '#docs-emp-cpe' }, placement: 'left' },
                                    { n: 2, target: '#docs-emp-pagos .el-tabs__nav', placement: 'left' },
                                    { n: 3, target: { tag: 'h4', text: 'Habilitar', within: '#docs-emp-pagos' }, placement: 'left' },
                                ],
                            },
                        ];
                    })(),
                    // Configuración avanzada: ids para el interruptor de cada opción y para cada tarjeta
                    ...(() => {
                        const tagAdvanced = (switches, cards = {}) => (page) => page.evaluate(({ switches, cards }) => {
                            const norm = (t) => t.replace(/\s+/g, ' ').trim();
                            const visible = (el) => el.offsetWidth > 0 && el.offsetHeight > 0;
                            for (const [text, id] of Object.entries(switches)) {
                                const label = [...document.querySelectorAll('label')].filter(visible).find((l) => norm(l.innerText).startsWith(text));
                                let row = label; while (row && !row.querySelector('.el-switch')) row = row.parentElement;
                                const sw = row && row.querySelector('.el-switch');
                                if (sw) sw.id = id;
                            }
                            for (const [text, id] of Object.entries(cards)) {
                                const span = [...document.querySelectorAll('h5 span')].filter(visible).find((e) => norm(e.innerText).toLowerCase() === text.toLowerCase());
                                const card = span && span.closest('.card-body');
                                if (card) card.id = id;
                            }
                        }, { switches, cards });
                        const adv = { ...adminCfg, path: '/advanced', maxWidth: 1100 };
                        const waitTabs = async (page) => { await page.locator('.el-tabs__item').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); };
                        return [
                            {
                                ...adv,
                                name: 'config-avanzado',
                                docImgDir: FACT_IMG('configuracion/empresa'),
                                alt: 'Configuración avanzada con Buscar configuraciones (1), las pestañas Visual a Extra (2), el interruptor de una opción (3) y el ícono de ayuda (4)',
                                before: async (page) => {
                                    await waitTabs(page);
                                    await tagAdvanced({ 'Cotización → Comprobante': 'docs-adv-sw-cot' })(page);
                                },
                                crop: ['.config-search-section', { tag: 'label', has: 'Pedido → Comprobante y Oportunidad' }],
                                markers: [
                                    { n: 1, target: '.advanced-search-control', placement: 'left' },
                                    { n: 2, target: '.el-tabs__nav', placement: 'left' },
                                    { n: 3, target: '#docs-adv-sw-cot', placement: 'left' },
                                    { n: 4, target: { tag: 'i', within: { tag: 'label', has: 'Los vendedores pueden cambiar el precio al vender' } } },
                                ],
                            },
                            {
                                ...adv,
                                name: 'config-avanzado-extra',
                                docImgDir: FACT_IMG('configuracion/empresa'),
                                alt: 'Pestaña Extra de Configuración avanzada con Envío de comprobantes automático (1), Enviar boletas y notas asociadas de forma individual (2) y Crontab - Tareas Programadas (3)',
                                before: async (page) => {
                                    await waitTabs(page);
                                    await page.locator('.el-tabs__item', { hasText: 'Extra' }).first().click({ force: true }); await page.waitForTimeout(1200);
                                    await tagAdvanced(
                                        { 'Envío de comprobantes automático': 'docs-adv-sw-auto', 'Enviar boletas y notas asociadas': 'docs-adv-sw-ind', 'Crontab - Tareas Programadas': 'docs-adv-sw-cron' },
                                        { 'Envío automático de comprobantes': 'docs-adv-envio', 'Tareas programadas': 'docs-adv-cron' },
                                    )(page);
                                },
                                crop: ['#docs-adv-envio', '#docs-adv-cron'],
                                markers: [
                                    { n: 1, target: '#docs-adv-sw-auto', placement: 'left' },
                                    { n: 2, target: '#docs-adv-sw-ind', placement: 'left' },
                                    { n: 3, target: '#docs-adv-sw-cron', placement: 'left' },
                                ],
                            },
                        ];
                    })(),
                ];
            })(),
            // Compras: proveedor Molinera del Norte (RUC 20481234567) y la compra F001-4587 ya registrada
            ...(() => {
                const COMPRAS_IMG = FACT_IMG('compras');
                const cBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: COMPRAS_IMG, css: DOC_CSS };
                const fg = (page, l) => page.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                const fillHeader = async (page) => {
                    await page.waitForTimeout(3000);
                    await fg(page, 'Serie').locator('input').first().fill('F001');
                    await fg(page, 'Número').locator('input').first().fill('4588');
                    const sup = fg(page, 'Proveedor').locator('input').first();
                    await sup.click(); await sup.type('Moli', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Molinera del Norte' }).first().click(); await page.waitForTimeout(800);
                };
                const fillItem = async (page) => {
                    await page.locator('button', { hasText: 'Agregar Producto' }).first().click(); await page.waitForTimeout(2500);
                    const d = page.locator('.el-dialog:visible').last();
                    const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                    await ps.click(); await ps.type('Arroz Coste', { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1500);
                    const q = d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first();
                    await q.click(); await q.press('Meta+a'); await q.type('100'); await q.press('Tab');
                    await d.locator('.input-with-select input').first().fill('19.50'); await page.keyboard.press('Tab');
                    await d.locator('.el-checkbox', { hasText: 'Actualizar precio de compra' }).click(); await page.waitForTimeout(500);
                    return d;
                };
                return [
                    {
                        ...cBase,
                        name: 'compra-producto',
                        path: '/purchases/create',
                        alt: 'Ventana Agregar Producto o Servicio de la compra con Producto/Servicio (1), Cantidad (2), Precio Unitario (3), Actualizar precio de compra (4), Editar precio de venta (5), Almacén de destino (6) y Agregar (7)',
                        before: async (page) => { await fillHeader(page); await fillItem(page); },
                        crop: ['.el-dialog__wrapper:not([style*="display: none"]) .el-dialog'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Producto/Servicio' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Cantidad' }, placement: 'top-left', dx: 72, dy: 10 },
                            { n: 3, target: { tag: 'label', text: 'Precio Unitario' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Actualizar precio de compra' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Editar precio de venta' }, placement: 'top-left', dx: 168, dy: 9 },
                            { n: 6, target: { tag: 'label', has: 'Almacén de destino' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Agregar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'compra-formulario',
                        path: '/purchases/create',
                        alt: 'Formulario Nueva Compra con Tipo comprobante (1), Serie y Número (2), Proveedor (3), Orden de compra (4), ¿Desea agregar pagos a esta compra? (5), Agregar Producto (6), Condición de pago (7), Forma de pago y Desde (8) y Generar (9)',
                        before: async (page) => {
                            await fillHeader(page);
                            const d = await fillItem(page);
                            await d.locator('button', { hasText: /^\s*Agregar\s*$/ }).last().click(); await page.waitForTimeout(2000);
                            await d.locator('button', { hasText: /^\s*Cerrar\s*$/ }).last().click(); await page.waitForTimeout(1000);
                            await page.locator('.el-checkbox', { hasText: '¿Desea agregar pagos a esta compra?' }).click(); await page.waitForTimeout(1500);
                            await page.locator('.payment-lines__cell[data-label="Forma de pago"] .el-select').first().click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Transferencia' }).first().click(); await page.waitForTimeout(800);
                            await page.locator('.payment-lines__cell[data-label="Desde"] .el-select').first().click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BCP' }).first().click(); await page.waitForTimeout(800);
                        },
                        crop: [{ tag: 'label', text: 'Tipo comprobante' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Serie' } },
                            { n: 3, target: { tag: 'label', text: 'Proveedor' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Orden de compra' }, placement: 'top-left', dx: 118, dy: 10 },
                            { n: 5, target: { tag: 'label', has: '¿Desea agregar pagos a esta compra?' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 7, target: { tag: '*', text: 'Condición de pago' }, placement: 'left' },
                            { n: 8, target: '.payment-lines__cell[data-label="Forma de pago"]', placement: 'left' },
                            { n: 9, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Lista de compras: F001-4590 es la compra pendiente de pago (F001-4587 está pagada)
                    {
                        ...cBase,
                        name: 'compra-lista',
                        path: '/purchases',
                        alt: 'Lista de compras con Nuevo (1), Importar (2), el Estado de pago (3), el botón Pagos (4) y el menú de acciones con Editar (5), Opciones (6), Guía (7) y Anular (8)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'F001-4590' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }, 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Importar', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado de pago' } },
                            { n: 4, target: { tag: 'button', text: 'Pagos', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', text: 'Guía', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 8, target: { tag: 'li', text: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'compra-pagos',
                        path: '/purchases',
                        alt: 'Ventana Pagos de la compra F001-4590 con un pago nuevo: Método de pago (1), Origen del dinero (2), el archivo del voucher (3), Monto (4), el botón para guardar el pago (5) y el Pendiente de pago (6)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'F001-4590' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('button', { hasText: 'Pagos' }).click(); await page.waitForTimeout(2500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('button, a, span', { hasText: /^\s*Nuevo\s*$/ }).first().click(); await page.waitForTimeout(1500);
                            const r = d.locator('tbody tr').first();
                            await r.locator('.el-select').nth(0).click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Transferencia' }).first().click(); await page.waitForTimeout(800);
                            await r.locator('.el-select').nth(1).click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BCP' }).first().click(); await page.waitForTimeout(800);
                            const m = r.locator('input').last(); await m.click(); await m.press('Meta+a'); await m.type('975'); await m.press('Tab');
                            await d.locator('.el-dialog__header').click(); await page.waitForTimeout(600);
                        },
                        crop: ['.el-dialog__wrapper:not([style*="display: none"]) .el-dialog'],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Método de pago' } },
                            { n: 2, target: { tag: 'th', text: 'Origen del dinero' } },
                            { n: 3, target: { tag: 'th', text: 'Archivo' } },
                            { n: 4, target: { tag: 'th', text: 'Monto' } },
                            { n: 5, target: '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog tbody tr:first-child td:last-child button', placement: 'left' },
                            { n: 6, target: { tag: 'td', text: 'PENDIENTE DE PAGO' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Órdenes de compra: OC-1 (Molinera del Norte, 200 bolsas de arroz) sin compra generada
                    {
                        ...cBase,
                        name: 'orden-compra-formulario',
                        path: '/purchase-orders/create',
                        alt: 'Formulario de orden de compra con Fec. Vencimiento (1), Proveedor (2), Forma de pago (3), Seleccione un archivo (4), Agregar Producto (5) y Generar (6)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const sup = fg(page, 'Proveedor').locator('input').first();
                            await sup.click(); await sup.type('Moli', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Molinera del Norte' }).first().click(); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Agregar Producto' }).first().click(); await page.waitForTimeout(2500);
                            const d = page.locator('.el-dialog:visible').last();
                            const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                            await ps.click(); await ps.type('Arroz Coste', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Arroz Costeño Extra 5 kg' }).first().click(); await page.waitForTimeout(1500);
                            const q = d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first();
                            await q.click(); await q.press('Meta+a'); await q.type('200'); await q.press('Tab');
                            await d.locator('button', { hasText: /^\s*Agregar\s*$/ }).last().click(); await page.waitForTimeout(2000);
                            const c = d.locator('button', { hasText: /^\s*Cerrar\s*$/ }); if (await c.count() && await c.last().isVisible()) await c.last().click();
                            await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: '*', text: 'ORDEN DE COMPRA' }, { tag: 'label', text: 'Fec. Vencimiento' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fec. Vencimiento' } },
                            { n: 2, target: { tag: 'label', text: 'Proveedor' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Forma de pago' } },
                            { n: 4, target: { tag: 'button', has: 'Seleccione un archivo' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'orden-compra-lista',
                        path: '/purchase-orders',
                        alt: 'Lista de órdenes de compra con el Estado (1) y el menú de acciones con Ver detalle (2), Editar (3), Generar compra (4), Opciones (5) y Anular (6)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'OC-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Anular', within: '.el-dropdown-menu' }, 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Estado' } },
                            { n: 2, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 3, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', has: 'Generar compra', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 5, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Anular', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'orden-compra-generar',
                        path: '/purchases/create/1',
                        alt: 'Compra generada desde la orden OC-1 con Serie y Número del comprobante del proveedor por llenar (1), el Proveedor (2) y los productos de la orden (3), y Generar compra (4)',
                        before: async (page) => {
                            await page.waitForTimeout(3500);
                            await fg(page, 'Serie').locator('input').first().fill('F001');
                            await fg(page, 'Número').locator('input').first().fill('4601');
                        },
                        crop: [{ tag: 'label', text: 'Tipo comprobante' }, { tag: 'button', has: 'Generar compra' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Serie' } },
                            { n: 2, target: { tag: 'label', text: 'Proveedor' }, placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Descripción' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Generar compra' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Solicitar cotización: COTC-1 a Molinera del Norte y Agroindustrias San Martín, sin orden de compra
                    {
                        ...cBase,
                        name: 'solicitud-cotizacion-formulario',
                        path: '/purchase-quotations/create',
                        alt: 'Formulario para solicitar cotización con dos proveedores (1) y sus correos (2), el botón Agregar (3), los productos con su cantidad (4), Agregar Producto (5) y Generar (6)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            const rows = page.locator('table tr').filter({ has: page.locator('.el-select') });
                            const pick = async (idx, q, name, mail) => {
                                const sel = rows.nth(idx).locator('.el-select input').first();
                                await sel.click(); await sel.type(q, { delay: 80 }); await page.waitForTimeout(1800);
                                await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: name }).first().click(); await page.waitForTimeout(800);
                                await rows.nth(idx).locator('input').last().fill(mail);
                            };
                            await pick(0, 'Moli', 'Molinera', 'pedidos@molineradelnorte.example');
                            await page.locator('.add-row-table', { hasText: 'Agregar' }).first().click(); await page.waitForTimeout(800);
                            await pick(1, 'Agro', 'Agroindustrias', 'ventas@agrosanmartin.example');
                            for (const [q, name, qty] of [['Arroz Coste', 'Arroz Costeño Extra 5 kg', '300'], ['Azúcar', 'Azúcar Rubia Cartavio', '200']]) {
                                await page.locator('button', { hasText: 'Agregar Producto' }).first().click(); await page.waitForTimeout(2500);
                                const d = page.locator('.el-dialog:visible').last();
                                const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                                await ps.click(); await ps.type(q, { delay: 80 }); await page.waitForTimeout(2000);
                                await page.locator('.el-select-dropdown__item:visible', { hasText: name }).first().click(); await page.waitForTimeout(1200);
                                const qi = d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first();
                                await qi.click(); await qi.press('Meta+a'); await qi.type(qty); await qi.press('Tab');
                                await d.locator('button', { hasText: /^\s*Agregar\s*$/ }).last().click(); await page.waitForTimeout(1500);
                                const c = d.locator('button', { hasText: /^\s*Cerrar\s*$/ }); if (await c.count() && await c.last().isVisible()) { await c.last().click(); await page.waitForTimeout(800); }
                            }
                        },
                        crop: [{ tag: '*', text: 'COTIZACIÓN' }, { tag: 'label', has: 'Fec. Emisión' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'th', has: 'Proveedor' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Correo electrónico' } },
                            { n: 3, target: '.add-row-table', placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Cantidad' } },
                            { n: 5, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'solicitud-cotizacion-lista',
                        path: '/purchase-quotations',
                        alt: 'Lista de solicitudes de cotización con el PDF (1) y el menú de acciones con Generar OC (2), Editar (3) y Opciones (4)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'COTC-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Opciones', within: '.el-dropdown-menu' }, 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', text: 'PDF', within: 'tbody tr:first-child' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'li', has: 'Generar OC', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 3, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 4, target: { tag: 'li', text: 'Opciones', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'solicitud-cotizacion-oc',
                        path: '/purchase-orders/generate/1',
                        alt: 'Orden de compra generada desde la solicitud COTC-1 con el Proveedor elegido (1), el Precio Unitario ofrecido (2), Incluye IGV (3) y Generar (4)',
                        before: async (page) => {
                            await page.waitForTimeout(3500);
                            const sup = fg(page, 'Proveedor').locator('input').first();
                            await sup.click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Molinera' }).first().click(); await page.waitForTimeout(800);
                            const p1 = page.locator('tr', { hasText: 'Arroz Costeño Extra' }).first().locator('input:not([type=checkbox])').first(); await p1.fill('19.20'); await p1.press('Tab');
                            const p2 = page.locator('tr', { hasText: 'Azúcar Rubia' }).first().locator('input:not([type=checkbox])').first(); await p2.fill('3.30'); await p2.press('Tab');
                            await page.waitForTimeout(800);
                        },
                        crop: [{ tag: '*', text: 'ORDEN DE COMPRA' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Proveedor' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Precio Unitario' } },
                            { n: 3, target: { tag: 'th', text: 'Incluye IGV' } },
                            { n: 4, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Proveedores: el diálogo Nuevo se abre con dispatchEvent (la cabecera fija tapa el botón)
                    ...(() => {
                        const DLGP = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                        const openNew = async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3000);
                            const d = page.locator('.el-dialog:visible').last();
                            const f = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first().locator('input').first();
                            await f('Número').fill('20601122334');
                            await d.locator('.form-group', { has: page.locator('label', { hasText: /^\s*Nombre\s*\*?\s*$/ }) }).first().locator('input').first().fill('Lácteos del Sur S.A.C.');
                            await f('Nombre comercial').fill('Lácteos del Sur');
                            return d;
                        };
                        return [
                            {
                                ...cBase,
                                name: 'proveedor-nuevo',
                                path: '/persons/suppliers',
                                alt: 'Ventana Nuevo Proveedor con las pestañas Datos del proveedor, Dirección, Contacto y Avanzado (1), Tipo Doc. Identidad (2), Número (3), el botón SUNAT (4), Nombre (5) y Guardar (6)',
                                before: openNew,
                                crop: [DLGP],
                                markers: [
                                    { n: 1, target: `${DLGP} .el-tabs__nav`, placement: 'left' },
                                    { n: 2, target: { tag: 'label', has: 'Tipo Doc. Identidad', within: DLGP }, placement: 'left' },
                                    { n: 3, target: { tag: 'label', has: 'Número', within: DLGP } },
                                    { n: 4, target: { tag: 'button', has: 'SUNAT', within: DLGP }, placement: 'top-left' },
                                    { n: 5, target: { tag: 'label', text: 'Nombre *', within: DLGP }, placement: 'left' },
                                    { n: 6, target: { tag: 'button', text: 'Guardar', within: DLGP }, placement: 'top-left' },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...cBase,
                                name: 'proveedor-direccion',
                                path: '/persons/suppliers',
                                alt: 'Pestaña Dirección del nuevo proveedor con País (1), el Ubigeo buscado en mayúsculas con sus resultados (2) y Dirección (3)',
                                before: async (page) => {
                                    const d = await openNew(page);
                                    await d.locator('.el-tabs__item', { hasText: 'Dirección' }).click(); await page.waitForTimeout(1000);
                                    await d.locator('.el-tab-pane:visible .form-group', { has: page.locator('label', { hasText: /^\s*Dirección\s*$/ }) }).first().locator('input').first().fill('Av. Ejército 710, Yanahuara');
                                    await d.locator('.el-tab-pane:visible .el-cascader').first().click(); await page.waitForTimeout(800);
                                    await page.keyboard.type('YANAHUARA', { delay: 80 }); await page.waitForTimeout(2000);
                                },
                                crop: [DLGP, '.el-cascader__suggestion-panel'],
                                markers: [
                                    { n: 1, target: { tag: 'label', text: 'País', within: DLGP }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', has: 'Ubigeo', within: DLGP } },
                                    { n: 3, target: { tag: 'label', text: 'Dirección', within: `${DLGP} .el-tab-pane` }, placement: 'left' },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...cBase,
                                name: 'proveedor-lista',
                                path: '/persons/suppliers',
                                alt: 'Lista de proveedores con Exportar (1), Importar (2), Nuevo (3) y el menú de acciones con Ver detalle (4), Editar (5), Inhabilitar (6) y Eliminar (7)',
                                before: async (page) => {
                                    const row = page.locator('tbody tr', { hasText: 'Molinera del Norte' }).first();
                                    await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                                    await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                                },
                                crop: ['.page-header', { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, 'tbody'],
                                markers: [
                                    { n: 1, target: { tag: 'button', has: 'Exportar', within: '.page-header' }, placement: 'top-left' },
                                    { n: 2, target: { tag: 'button', has: 'Importar', within: '.page-header' }, placement: 'top-left' },
                                    { n: 3, target: { tag: 'button', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                                    { n: 4, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                                    { n: 5, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                                    { n: 6, target: { tag: 'li', text: 'Inhabilitar', within: '.el-dropdown-menu' }, placement: 'left' },
                                    { n: 7, target: { tag: 'li', text: 'Eliminar', within: '.el-dropdown-menu' }, placement: 'left' },
                                ],
                                maxWidth: 1100,
                            },
                        ];
                    })(),
                // Activos fijos: ítems AF-001 a AF-003 y la compra F001-2350 de Tecnoequipos del Perú
                ...(() => {
                    const DLGA = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                    const fillBuy = async (page) => {
                        await page.waitForTimeout(3000);
                        await fg(page, 'Serie').locator('input').fill('F001');
                        await fg(page, 'Número').locator('input').fill('2410');
                        const sup = fg(page, 'Proveedor').locator('input').first();
                        await sup.click(); await sup.type('Tecno', { delay: 80 }); await page.waitForTimeout(2000);
                        await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Tecnoequipos' }).first().click(); await page.waitForTimeout(800);
                    };
                    const addItem = async (page, q, name, qty, close = true) => {
                        await page.locator('button', { hasText: 'Agregar Producto' }).first().click(); await page.waitForTimeout(2000);
                        const d = page.locator('.el-dialog:visible').last();
                        const ps = d.locator('.form-group', { has: page.locator('label', { hasText: /Producto/ }) }).first().locator('input').first();
                        await ps.click(); await ps.type(q, { delay: 80 }); await page.waitForTimeout(2000);
                        await page.locator('.el-select-dropdown__item:visible', { hasText: name }).first().click(); await page.waitForTimeout(1200);
                        const qi = d.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first();
                        await qi.click(); await qi.press('Meta+a'); await qi.type(qty); await qi.press('Tab'); await page.waitForTimeout(500);
                        if (!close) return d;
                        await d.locator('button', { hasText: /^\s*Agregar\s*$/ }).last().click(); await page.waitForTimeout(1500);
                        const c = d.locator('button', { hasText: /^\s*Cerrar\s*$/ }); if (await c.count() && await c.last().isVisible()) { await c.last().click(); await page.waitForTimeout(800); }
                        return d;
                    };
                    return [
                        {
                            ...cBase,
                            name: 'activo-fijo-item',
                            path: '/fixed-asset/items',
                            alt: 'Ventana Nuevo Ítem de activos fijos con Nombre (1), Tipo de afectación (Compra) (2), Código Interno (3), Precio Unitario (Compra) (4) y Guardar (5)',
                            before: async (page) => {
                                await page.waitForTimeout(2500);
                                await page.locator('button', { hasText: 'Nuevo' }).first().dispatchEvent('click'); await page.waitForTimeout(1500);
                                const f = (l) => page.locator('.el-dialog:visible .form-group', { has: page.locator('label', { hasText: l }) }).first().locator('input').first();
                                await f('Nombre').fill('Estante metálico de 5 niveles');
                                await f('Descripción').fill('Estante para el almacén principal');
                                await f('Código Interno').fill('AF-004');
                                await f('Precio Unitario').fill('420');
                            },
                            crop: [DLGA],
                            markers: [
                                { n: 1, target: { tag: 'label', has: 'Nombre', within: DLGA }, placement: 'left' },
                                { n: 2, target: { tag: 'label', text: 'Tipo de afectación (Compra)', within: DLGA }, placement: 'left' },
                                { n: 3, target: { tag: 'label', has: 'Código Interno', within: DLGA }, placement: 'left' },
                                { n: 4, target: { tag: 'label', text: 'Precio Unitario (Compra)', within: DLGA }, placement: 'left' },
                                { n: 5, target: { tag: 'button', has: 'Guardar', within: DLGA }, placement: 'top-left' },
                            ],
                        },
                        {
                            ...cBase,
                            name: 'activo-fijo-compra',
                            path: '/fixed-asset/purchases/create',
                            alt: 'Formulario de compra de activo fijo con Tipo comprobante (1), Serie y Número (2), Proveedor (3), Agregar Producto (4), el Precio Unitario con IGV (5), TOTAL COMPRAS (6) y Generar (7)',
                            before: async (page) => {
                                await fillBuy(page);
                                await addItem(page, 'Laptop', 'Laptop Lenovo', '2');
                                await addItem(page, 'Impresora', 'Impresora térmica', '1');
                            },
                            crop: [{ tag: 'label', text: 'Tipo comprobante' }, { tag: 'button', has: 'Generar' }, { tag: 'button', has: 'Cancelar' }],
                            markers: [
                                { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                                { n: 2, target: { tag: 'label', has: 'Serie' } },
                                { n: 3, target: { tag: 'label', has: 'Proveedor' }, placement: 'left' },
                                { n: 4, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'left' },
                                { n: 5, target: { tag: 'th', text: 'Precio Unitario' } },
                                { n: 6, target: { tag: 'b', text: 'TOTAL COMPRAS:' }, placement: 'left' },
                                { n: 7, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                            ],
                            maxWidth: 1100,
                        },
                        {
                            ...cBase,
                            name: 'activo-fijo-producto',
                            path: '/fixed-asset/purchases/create',
                            alt: 'Ventana Agregar Producto o Servicio con el activo fijo (1), el botón + para crear uno nuevo (2), Afectación Igv (3), Cantidad (4), Precio Unitario (5) y Agregar (6)',
                            before: async (page) => {
                                await fillBuy(page);
                                await addItem(page, 'Laptop', 'Laptop Lenovo', '2', false);
                            },
                            crop: [DLGA],
                            markers: [
                                { n: 1, target: { tag: 'label', has: 'Producto/Servicio', within: DLGA }, placement: 'left' },
                                { n: 2, target: '.btn-add-new-product' },
                                { n: 3, target: { tag: 'label', text: 'Afectación Igv', within: DLGA }, placement: 'left' },
                                { n: 4, target: { tag: 'label', text: 'Cantidad', within: DLGA }, placement: 'left' },
                                { n: 5, target: { tag: 'label', text: 'Precio Unitario', within: DLGA }, placement: 'left' },
                                { n: 6, target: { tag: 'button', text: 'Agregar', within: DLGA }, placement: 'top-left' },
                            ],
                        },
                        {
                            ...cBase,
                            name: 'activo-fijo-lista',
                            path: '/fixed-asset/purchases',
                            alt: 'Lista de compras de activos fijos con Nuevo (1), el Estado (2), el botón para ver los Productos (3), Editar (4) y Anular (5)',
                            before: async (page) => {
                                await page.locator('tbody tr', { hasText: 'F001-2350' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            },
                            crop: ['.page-header', 'tbody'],
                            markers: [
                                { n: 1, target: { tag: 'a', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                                { n: 2, target: { tag: 'th', text: 'Estado' } },
                                { n: 3, target: { tag: 'th', text: 'Productos' } },
                                { n: 4, target: 'tbody tr:first-child a[title=Editar]', placement: 'left' },
                                { n: 5, target: 'tbody tr:first-child button[title=Anular]', placement: 'center', dy: 30 },
                            ],
                            maxWidth: 1100,
                        },
                    ];
                })(),
                ];
            })(),
            // Finanzas: la caja del Vendedor (30-10-2026) tiene los movimientos del demo.
            // Rosa ya tiene caja abierta: para mostrar Aperturar caja chica se fuerza open_cash en la vista (no se guarda nada).
            // El demo tiene mesas de restaurante pendientes que bloquean el cierre: la captura quita solo ese aviso.
            ...(() => {
                const FIN_IMG = FACT_IMG('finanzas');
                const fBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: FIN_IMG, css: DOC_CSS };
                const DLGF = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const showOpen = async (page) => {
                    await page.locator('tbody tr', { hasText: 'Vendedor' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                    await page.evaluate(() => { let el = document.querySelector('.page-header'); while (el && !(el.__vue__ && 'open_cash' in el.__vue__.$data)) el = el.parentElement; if (el) el.__vue__.open_cash = true; });
                    await page.waitForTimeout(500);
                };
                const rowMenu = async (page, item) => {
                    await page.locator('tbody tr', { hasText: 'Vendedor' }).first().locator('.el-dropdown').last().click(); await page.waitForTimeout(800);
                    if (item) { await page.locator('.el-dropdown-menu:visible li', { hasText: item }).click(); await page.waitForTimeout(3000); }
                };
                return [
                    {
                        ...fBase,
                        name: 'caja-apertura',
                        path: '/cash',
                        alt: 'Ventana Aperturar Caja chica POS con Vendedor (1), Saldo inicial en soles (2), Saldo inicial en dólares (3), Número de Referencia (4) y Guardar (5)',
                        before: async (page) => {
                            await showOpen(page);
                            await page.locator('button', { hasText: 'Aperturar caja chica' }).dispatchEvent('click'); await page.waitForTimeout(2000);
                            const f = (l) => page.locator('.el-dialog:visible .form-group', { has: page.locator('label', { hasText: l }) }).first().locator('input').first();
                            await f('Saldo inicial en soles').fill('200');
                            await f('Número de Referencia').fill('TURNO-01');
                        },
                        crop: [DLGF],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Vendedor', within: DLGF }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Saldo inicial en soles', within: DLGF }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Saldo inicial en dólares', within: DLGF }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Número de Referencia', within: DLGF }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Guardar', within: DLGF }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...fBase,
                        name: 'caja-lista',
                        path: '/cash',
                        alt: 'Lista de cajas con Consolidado del día (1), Aperturar caja chica (2), el Efectivo teórico (3), el Arqueo (4) y el menú de acciones con Reportes (5), Cerrar caja (6), Editar (7), Correo electrónico (8) y Eliminar (9)',
                        before: async (page) => { await showOpen(page); await rowMenu(page); },
                        crop: ['.page-header', { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Consolidado del día', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Aperturar caja chica', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Efectivo teórico' } },
                            { n: 4, target: { tag: 'th', text: 'Arqueo' } },
                            { n: 5, target: { tag: 'li', has: 'Reportes', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', has: 'Cerrar caja', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', has: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 8, target: { tag: 'li', has: 'Correo electrónico', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 9, target: { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'caja-cierre',
                        path: '/cash',
                        alt: 'Ventana Arqueo y cierre de caja con el Efectivo teórico (1), Soles contados (2), la Diferencia con Faltante (3), Observaciones (4) y Cerrar caja (5)',
                        before: async (page) => {
                            await page.route('**/cash/closing-summary/*', async (r) => { const res = await r.fetch(); const j = await res.json(); j.blocker = null; await r.fulfill({ response: res, json: j }); });
                            await page.locator('tbody tr', { hasText: 'Vendedor' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await rowMenu(page, 'Cerrar caja');
                            const d = page.locator('.el-dialog:visible').last();
                            const f = (l) => d.locator('.form-group, .col-md-6', { has: page.locator('label', { hasText: l }) }).first().locator('input, textarea').first();
                            await f('Soles contados').fill('3851.90'); await page.waitForTimeout(300);
                            await f('Dólares contados').fill('0');
                            await f('Observaciones').fill('Faltan S/ 10: un vuelto mal dado en la tarde.');
                            await page.waitForTimeout(500);
                        },
                        crop: [DLGF],
                        markers: [
                            { n: 1, target: { tag: 'span', text: 'Efectivo teórico', within: '.arqueo-box' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Soles contados', within: DLGF }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Diferencia en soles', within: DLGF }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Observaciones', within: DLGF }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Cerrar caja', within: DLGF }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...fBase,
                        name: 'caja-reportes',
                        path: '/cash',
                        alt: 'Ventana Reportes de caja con la lista de reportes (1), el Contenido del reporte (2), el Formato (3), el Papel (4), Descargar (5) y Previsualizar (6)',
                        before: async (page) => {
                            // La ventana es alta: con el viewport normal quedan fuera Formato y Papel
                            await page.setViewportSize({ width: 1280, height: 1500 });
                            await page.locator('tbody tr', { hasText: 'Vendedor' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await rowMenu(page, 'Reportes');
                        },
                        crop: [DLGF],
                        markers: [
                            { n: 1, target: { tag: 'strong', text: 'Cierre de caja', within: DLGF }, placement: 'left' },
                            { n: 2, target: { tag: 'div', text: 'Contenido del reporte', within: DLGF }, placement: 'left' },
                            { n: 3, target: { tag: 'div', text: 'Formato', within: DLGF }, placement: 'left' },
                            { n: 4, target: { tag: 'div', text: 'Papel', within: DLGF }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Descargar', within: DLGF }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Previsualizar', within: DLGF }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...fBase,
                        name: 'movimientos-lista',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.el-table',
                        path: '/finances/movements',
                        alt: 'Movimientos de ingresos y egresos con Periodo (1), Mes de (2), Última apertura de caja (3), Buscar (4), Exportar Excel (5), la columna Tipo (6), Ingresos y Gastos (7) y los totales del periodo (8)',
                        before: async (page) => { await page.locator('.el-table__body tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: [{ tag: 'label', has: 'Periodo' }, '.el-table__footer-wrapper'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Mes de' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Última apertura de caja' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Exportar Excel' }, placement: 'left' },
                            { n: 6, target: { tag: 'th', has: 'Tipo' } },
                            { n: 7, target: { tag: 'th', text: 'Ingresos' } },
                            { n: 8, target: { tag: 'td', has: '1,992.10', within: '.el-table__footer-wrapper' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'transacciones-lista',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.el-table',
                        path: '/finances/transactions',
                        alt: 'Reporte de transacciones con la columna Destino (1): CAJA GENERAL para los cobros en efectivo y la cuenta del BCP para la compra F001-4587 (2)',
                        before: async (page) => {
                            await page.locator('.el-table__body tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await page.locator('.el-table__body tr', { hasText: 'F001-4587' }).first().scrollIntoViewIfNeeded();
                        },
                        crop: ['.el-table__header-wrapper', { tag: 'tr', has: 'F001-4587', within: '.el-table__body' }],
                        markers: [
                            { n: 1, target: { tag: 'th', has: 'Destino' } },
                            { n: 2, target: { tag: 'tr', has: 'F001-4587', within: '.el-table__body' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Gastos diversos: S001-458712 (luz, pagada por transferencia del BCP) y un gasto OTROS anulado
                    {
                        ...fBase,
                        name: 'gasto-formulario',
                        path: '/expenses/create',
                        alt: 'Formulario de gasto diverso con Tipo comprobante (1), Número (2), Proveedor (3), Motivo (4), Agregar detalle (5), Método de gasto (6), Origen del dinero (7) y Generar (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const fgp = (l) => page.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                            const sel = async (label, opt) => { await fgp(label).locator('.el-select').first().click(); await page.waitForTimeout(600); await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: opt }).first().click(); await page.waitForTimeout(500); };
                            await sel('Tipo comprobante', 'SERVICIO PÚBLICO');
                            await fgp('Número').locator('input').fill('S001-462230');
                            const sup = fgp('Proveedor').locator('input').first();
                            await sup.click(); await sup.type('Electro', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Electro Lima' }).first().click(); await page.waitForTimeout(600);
                            await sel('Motivo', 'Varios');
                            await page.locator('button', { hasText: 'Agregar detalle' }).click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible').last();
                            const ins = d.locator('input, textarea');
                            await ins.nth(0).fill('Consumo de luz de noviembre 2026'); await ins.nth(1).fill('512.30');
                            await d.locator('button', { hasText: 'Agregar' }).click(); await page.waitForTimeout(1200);
                            const c = d.locator('button', { hasText: 'Cerrar' }); if (await c.isVisible()) await c.click();
                            await page.locator('.payment-lines__cell[data-label="Método de gasto"] .el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Transferencia' }).first().click(); await page.waitForTimeout(600);
                            await page.locator('.payment-lines__cell[data-label="Origen del dinero"] .el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BCP' }).first().click(); await page.waitForTimeout(600);
                            await page.locator('.payment-lines__cell[data-label="Referencia"] input').first().fill('OP-781455');
                        },
                        crop: [{ tag: 'label', text: 'Tipo comprobante' }, '.form-actions'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Número' } },
                            { n: 3, target: { tag: 'label', has: 'Proveedor' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Motivo' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar detalle' }, placement: 'left' },
                            { n: 6, target: { tag: '*', text: 'Método de gasto', within: '.payment-lines__head' }, placement: 'left' },
                            { n: 7, target: { tag: '*', text: 'Origen del dinero', within: '.payment-lines__head' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'gasto-lista',
                        path: '/expenses',
                        alt: 'Lista de gastos diversos con Nuevo (1), el número del gasto que abre su detalle (2), el botón Pagos (3) y los botones Imprimir (4), Editar (5), Ver detalle (6) y Anular (7); el gasto anulado se ve en rojo',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'S001-458712' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'span', text: 'S001-458712' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Pagos', within: 'tbody tr:nth-child(3)' }, placement: 'top-left' },
                            { n: 4, target: 'tbody tr:nth-child(3) button.btn-success', placement: 'top-left' },
                            { n: 5, target: 'tbody tr:nth-child(3) button.btn-primary', placement: 'top-left' },
                            { n: 6, target: 'tbody tr:nth-child(3) td:last-child button.btn-info', placement: 'top-left' },
                            { n: 7, target: 'tbody tr:nth-child(3) button.btn-danger', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'gasto-detalle',
                        // El panel ocupa el 100% del alto: se fija para que el recorte no crezca con el viewport
                        css: DOC_CSS + ' .el-drawer__wrapper .expense-detail-drawer { height: 640px !important; bottom: auto !important; top: 30px !important; right: 40px !important; }',
                        path: '/expenses',
                        alt: 'Panel Detalle del gasto S001-458712 con el estado (1), las pestañas Detalles / Ítems, Proveedor, Información operativa y Totales y pagos (2), y los botones Imprimir, Editar gasto, Pagos y Eliminar gasto (3)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'S001-458712' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.customer-link').click(); await page.waitForTimeout(2500);
                        },
                        crop: ['.expense-detail-drawer'],
                        markers: [
                            { n: 1, target: { tag: 'span', text: 'Aceptado', within: '.el-drawer' }, placement: 'left' },
                            { n: 2, target: '.el-drawer #tab-items', placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Imprimir', within: '.el-drawer' }, placement: 'left' },
                        ],
                    },
                    // Ingresos diversos: 1 (garantía devuelta por transferencia al BCP), 2 (reciclaje en efectivo) y 3 anulado
                    {
                        ...fBase,
                        name: 'ingreso-formulario',
                        path: '/finances/income/create',
                        alt: 'Formulario Nuevo Ingreso con Tipo comprobante (1), Motivo (2), Cliente (3), Agregar detalle (4), Método de ingreso (5), Destino (6), Monto (7) y Generar (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const fgp = (l) => page.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                            await fgp('Tipo comprobante').locator('.el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'OTROS' }).first().click(); await page.waitForTimeout(500);
                            await fgp('Cliente').locator('input').fill('Publicidad Andes S.A.C.');
                            await page.locator('button', { hasText: 'Agregar detalle' }).click(); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible').last();
                            const ins = d.locator('input, textarea');
                            await ins.nth(0).fill('Alquiler del panel publicitario de la fachada, noviembre 2026'); await ins.nth(1).fill('350');
                            await d.locator('button', { hasText: 'Agregar' }).click(); await page.waitForTimeout(1200);
                            const c = d.locator('button', { hasText: 'Cerrar' }); if (await c.isVisible()) await c.click();
                            await page.locator('.payment-lines__cell[data-label="Método de ingreso"] .el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Transferencia' }).first().click(); await page.waitForTimeout(600);
                            await page.locator('.payment-lines__cell[data-label="Destino"] .el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BCP' }).first().click(); await page.waitForTimeout(600);
                            await page.locator('.payment-lines__cell[data-label="Referencia"] input').first().fill('OP-553018');
                        },
                        crop: [{ tag: 'label', text: 'Tipo comprobante' }, '.form-actions'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Motivo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Agregar detalle' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Método de ingreso', within: '.payment-lines__head' }, placement: 'left' },
                            { n: 6, target: { tag: '*', text: 'Destino', within: '.payment-lines__head' }, placement: 'left' },
                            { n: 7, target: { tag: '*', text: 'Monto', within: '.payment-lines__head' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'ingreso-lista',
                        path: '/finances/income',
                        alt: 'Lista de ingresos diversos con Nuevo (1), el cliente que abre el detalle (2) y los botones Imprimir (3), Ver detalle (4) y Anular (5); el ingreso anulado se ve en rojo',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Inmobiliaria Los Olivos' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'span', text: 'Recicladora San Martín E.I.R.L.', within: 'tbody tr:nth-child(2)' }, placement: 'left' },
                            { n: 3, target: 'tbody tr:nth-child(2) td:last-child button.btn-primary', placement: 'top-left' },
                            { n: 4, target: 'tbody tr:nth-child(2) td:last-child button.btn-info', placement: 'top-left' },
                            { n: 5, target: 'tbody tr:nth-child(2) td:last-child button.btn-danger', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'ingreso-detalle',
                        css: DOC_CSS + ' .el-drawer__wrapper .income-detail-drawer { height: 560px !important; bottom: auto !important; top: 30px !important; right: 40px !important; }',
                        path: '/finances/income',
                        alt: 'Panel Detalle del ingreso de Inmobiliaria Los Olivos S.A.C. con el estado (1), las pestañas Detalles / Ítems e Información operativa (2) y los botones Imprimir, Dist. ingreso y Anular ingreso (3)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'Inmobiliaria Los Olivos' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.income-customer-link').click(); await page.waitForTimeout(2500);
                        },
                        crop: ['.income-detail-drawer'],
                        markers: [
                            { n: 1, target: '.el-drawer .income-detail-drawer__state-badge', placement: 'left' },
                            { n: 2, target: '.el-drawer #tab-items', placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Imprimir', within: '.el-drawer' }, placement: 'left' },
                        ],
                    },
                    // Cuentas por cobrar: FF01-236 (S/ 1,250 a crédito, con S/ 500 cobrados), BB01-450 (S/ 380) y FF01-233 (vencida)
                    ...(() => {
                        const cxcFilter = async (page) => {
                            await page.locator('tbody tr').first().waitFor({ timeout: 60000 }).catch(() => {});
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(1000);
                            const fg = (l) => page.locator('div', { has: page.locator('> label', { hasText: l }) }).last();
                            await fg('Periodo').locator('.el-select').click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Por mes' }).click();
                            await page.locator('tbody tr', { hasText: 'FF01-236' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                        };
                        const cxc = { ...fBase, path: '/finances/unpaid', ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.card-body' };
                        return [
                            {
                                ...cxc,
                                name: 'cxc-filtros',
                                alt: 'Filtros de Cuentas por cobrar con Ocultar filtros (1), Periodo (2), Tipo de fecha (3), Cliente (4), los botones para exportar (5) y los totales (6)',
                                before: cxcFilter,
                                crop: ['.card-body > .h-auto', { tag: 'span', text: 'Saldo corriente (USD)' }],
                                markers: [
                                    { n: 1, target: { tag: 'button', has: 'Ocultar filtros' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                                    { n: 3, target: { tag: 'label', text: 'Tipo de fecha' }, placement: 'left' },
                                    { n: 4, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                                    { n: 5, target: { tag: 'button', has: 'Exportar Todo' }, placement: 'left' },
                                    { n: 6, target: { tag: 'span', text: 'Total comprobantes' }, placement: 'left' },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...cxc,
                                name: 'cxc-lista',
                                alt: 'Comprobantes por cobrar con Días de retraso (1), Estado (2), Ver Cartera (3), Por cobrar (4) y el botón Pagos (5); la factura FF01-236 debe S/ 750 de S/ 1,250 y la FF01-233 está vencida',
                                // La tabla ocupa el 100% del contenedor: con ancho fijo el recorte deja de crecer con el viewport
                                css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; } .table-responsive > table { width: 1320px !important; min-width: 0 !important; } .el-badge { visibility: hidden !important; }',
                                before: async (page) => {
                                    await page.setViewportSize({ width: 1700, height: 900 });
                                    await cxcFilter(page); await page.locator('button', { hasText: 'Ocultar filtros' }).click(); await page.waitForTimeout(800);
                                    // Columnas: se quita Monto retención y se agrega Estado, desde Mostrar columnas
                                    await page.locator('button', { hasText: 'Mostrar columnas' }).hover(); await page.waitForTimeout(800);
                                    for (const t of ['Monto Retención', 'Estado']) { await page.locator('.el-dropdown-menu:visible .el-checkbox', { hasText: t }).click(); await page.waitForTimeout(500); }
                                    await page.mouse.move(5, 5); await page.waitForTimeout(1000);
                                },
                                crop: ['.table-responsive > table'],
                                markers: [
                                    { n: 1, target: { tag: 'th', text: 'Días de retraso' } },
                                    { n: 2, target: { tag: 'th', text: 'Estado' } },
                                    { n: 3, target: { tag: 'th', text: 'Ver Cartera' } },
                                    { n: 4, target: { tag: 'th', text: 'Por cobrar' } },
                                    { n: 5, target: { tag: 'button', text: 'Pagos', within: '.table-responsive tbody tr:nth-child(1)' } },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...cxc,
                                name: 'cxc-pagos',
                                alt: 'Ventana Pagos del comprobante BB01-450 con la Fecha de pago (1), el Método de pago Yape (2), el Destino (3), el Monto de S/ 200 (4), la Referencia YAPE-418273 (5) y el botón para guardar el pago (6)',
                                before: async (page) => {
                                    await cxcFilter(page);
                                    await page.locator('tbody tr', { hasText: 'BB01-450' }).first().locator('button', { hasText: 'Pagos' }).click(); await page.waitForTimeout(2500);
                                    const d = page.locator('.el-dialog:visible').last();
                                    await d.evaluate((el) => el.setAttribute('data-shot', 'pagos'));
                                    await d.locator('button', { hasText: 'Nuevo' }).click(); await page.waitForTimeout(1200);
                                    const r = d.locator('tbody tr').last();
                                    await r.locator('.el-select').nth(0).click(); await page.waitForTimeout(500);
                                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Yape' }).first().click(); await page.waitForTimeout(800);
                                    await r.locator('td').nth(4).locator('input').first().fill('200');
                                    await r.locator('input[placeholder*="Referencia"]').fill('YAPE-418273');
                                },
                                crop: ['[data-shot="pagos"]'],
                                markers: [
                                    { n: 1, target: { tag: 'th', text: 'Fecha de pago' } },
                                    { n: 2, target: { tag: 'th', has: 'Método de pago' } },
                                    { n: 3, target: { tag: 'th', has: 'Destino' } },
                                    { n: 4, target: { tag: 'th', has: 'Monto' } },
                                    { n: 5, target: '[data-shot="pagos"] input[placeholder*="Referencia"]', placement: 'top-left' },
                                    { n: 6, target: '[data-shot="pagos"] tbody tr:last-child button.btn-info', placement: 'left' },
                                ],
                                maxWidth: 1100,
                            },
                        ];
                    })(),
                    // Pagos: todos los cobros y pagos del mes, con su responsable
                    {
                        ...fBase,
                        name: 'pagos-lista',
                        path: '/finances/global-payments',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.card-body',
                        alt: 'Pagos del mes que pasaron por bancos, con Periodo (1), Tipo (2), Destino (3), Buscar (4), Exportar Excel (5), las columnas Adquiriente (6), Tipo (7) y Responsable (8), y los totales en soles (9)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(1000);
                            // Solo lo que pasó por bancos, para que la tabla quepa
                            await page.locator('div', { has: page.locator('> label', { hasText: 'Destino' }) }).last().locator('.el-select').click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BANCOS, PASARELAS' }).first().click(); await page.waitForTimeout(500);
                            await page.locator('button', { hasText: 'Buscar' }).click(); await page.waitForTimeout(1500);
                            await page.locator('tbody tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(2000);
                        },
                        crop: [{ tag: 'button', has: 'Ocultar filtros' }, '.card-body tfoot'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Destino' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Exportar Excel' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Adquiriente' } },
                            { n: 7, target: { tag: 'th', text: 'Tipo' } },
                            { n: 8, target: { tag: 'th', text: 'Responsable' } },
                            { n: 9, target: { tag: 'strong', text: 'Totales PEN' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Balance: saldo por caja y cuenta en el mes
                    ...(() => {
                        const balOpen = async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Buscar' }).click();
                            await page.locator('tbody tr', { hasText: 'CAJA GENERAL' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                        };
                        const bal = { ...fBase, path: '/finances/balance', ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.card-body' };
                        return [
                            {
                                ...bal,
                                name: 'balance-lista',
                                alt: 'Balance con Periodo (1), Moneda (2), Transferir entre cuentas (3), Buscar (4), Exportar PDF (5), el saldo inicial de cada cuenta (6), las columnas de ingresos y egresos (7) y el Saldo (8)',
                                before: async (page) => { await page.setViewportSize({ width: 1600, height: 900 }); await balOpen(page); },
                                crop: [{ tag: 'button', has: 'Ocultar filtros' }, '.card-body tfoot'],
                                markers: [
                                    { n: 1, target: { tag: 'label', has: 'Periodo' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', text: 'Moneda' }, placement: 'left' },
                                    { n: 3, target: { tag: 'button', has: 'Transferir entre cuentas' }, placement: 'left' },
                                    { n: 4, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                                    { n: 5, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                                    { n: 6, target: { tag: 'th', text: 'S. Inicial' } },
                                    { n: 7, target: { tag: 'th', text: 'CPE' } },
                                    { n: 8, target: { tag: 'th', text: 'Saldo' } },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...bal,
                                name: 'balance-transferir',
                                alt: 'Ventana Transferencia entre cuentas con Origen (1), Destino (2), Cantidad (3), Monto a transferir (4) y Transferir (5)',
                                before: async (page) => {
                                    await balOpen(page);
                                    await page.locator('button', { hasText: 'Transferir entre cuentas' }).click(); await page.waitForTimeout(2500);
                                    const d = page.locator('.el-dialog:visible').last();
                                    await d.evaluate((el) => el.setAttribute('data-shot', 'transfer'));
                                    const pick = async (i, t) => { await d.locator('.el-select').nth(i).click(); await page.waitForTimeout(600); await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: t }).first().click(); await page.waitForTimeout(600); };
                                    await pick(0, 'restaurant'); await pick(1, 'BCP');
                                    const q = d.locator('.el-input-number input').first(); await q.fill('300', { force: true }); await q.dispatchEvent('change'); await q.evaluate((el) => el.blur()); await d.locator('.el-dialog__title').click(); await page.mouse.move(5, 5); await page.waitForTimeout(800);
                                },
                                crop: ['[data-shot="transfer"]'],
                                markers: [
                                    { n: 1, target: { tag: 'label', has: 'Origen', within: '[data-shot="transfer"]' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', has: 'Destino', within: '[data-shot="transfer"]' }, placement: 'left' },
                                    { n: 3, target: { tag: 'label', has: 'Cantidad', within: '[data-shot="transfer"]' }, placement: 'left' },
                                    { n: 4, target: { tag: 'label', has: 'Monto a transferir', within: '[data-shot="transfer"]' }, placement: 'left' },
                                    { n: 5, target: { tag: 'button', has: 'Transferir', within: '[data-shot="transfer"] .el-dialog__footer' } },
                                ],
                            },
                        ];
                    })(),
                    // Ingresos y egresos por método de pago: Efectivo y Transferencia con movimiento en el mes
                    {
                        ...fBase,
                        name: 'metodos-pago-lista',
                        path: '/finances/payment-method-types',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.card-body',
                        alt: 'Ingresos y egresos por métodos de pago con Periodo (1), Buscar (2), Exportar PDF (3), una fila por método de pago (4), las columnas de ingresos y egresos (5) y el Saldo (6)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Buscar' }).click();
                            await page.locator('tbody tr', { hasText: 'Transferencia' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                        },
                        crop: [{ tag: 'button', has: 'Ocultar filtros' }, { tag: 'tr', has: 'Yape', within: '.card-body tbody' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'td', text: 'Efectivo', within: '.card-body tbody' }, placement: 'left' },
                            { n: 5, target: { tag: 'th', text: 'CPE' } },
                            { n: 6, target: { tag: 'th', text: 'Saldo' } },
                        ],
                        maxWidth: 1100,
                    },
                    // Crédito bancario: préstamo 145 del BCP por S/ 15,000 más S/ 1,200 de interés, en 3 cuotas
                    {
                        ...fBase,
                        name: 'credito-formulario',
                        path: '/bank_loan/create',
                        alt: 'Formulario Nuevo Prestamo Bancario con Cuenta (1), Número (2), Fec Emisión (3), Agregar detalle (4), el total, el interés y el total a pagar (5), las cuotas con su Fecha y Monto (6), Agregar cuota (7) y Generar (8)',
                        before: async (page) => {
                            // La primera carga no toma la sucursal: el formulario se completa recién al recargar
                            await page.reload(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(2500);
                            await page.addStyleTag({ content: '*, *::before, *::after { animation-duration: 0s !important; transition: none !important; caret-color: transparent !important; } ' + DOC_CSS });
                            await page.locator('.el-select').nth(0).click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'BCP' }).first().click(); await page.waitForTimeout(600);
                            await page.locator('.form-group', { has: page.locator('label', { hasText: 'Número' }) }).first().locator('input').first().fill('146');
                            await page.locator('button', { hasText: 'Agregar detalle' }).click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            const ins = d.locator('input, textarea');
                            await ins.nth(0).fill('Préstamo para capital de trabajo, 3 cuotas mensuales');
                            await ins.nth(1).fill('1200'); await ins.nth(1).press('Tab');
                            await ins.nth(2).fill('15000'); await ins.nth(2).press('Tab'); await page.waitForTimeout(500);
                            await d.locator('button', { hasText: 'Agregar' }).click(); await page.waitForTimeout(1200);
                            const c = d.locator('button', { hasText: 'Cerrar' }); if (await c.isVisible()) await c.click();
                            await page.waitForTimeout(1000);
                            const rows = () => page.locator('table', { has: page.locator('th', { hasText: 'Fecha' }) }).locator('tbody tr', { has: page.locator('.el-date-editor') });
                            while (await rows().count() < 3) { await page.locator('a', { hasText: 'Agregar cuota' }).click(); await page.waitForTimeout(400); }
                            while (await rows().count() > 3) { await rows().last().locator('button.btn-danger').click(); await page.waitForTimeout(400); }
                            const dates = ['06/12/2026', '06/01/2027', '06/02/2027'];
                            for (let i = 0; i < 3; i++) {
                                const r = rows().nth(i);
                                const di = r.locator('.el-date-editor input'); await di.click(); await di.fill(dates[i]); await di.press('Enter'); await page.waitForTimeout(300);
                                await r.locator('td').nth(2).locator('input').fill('5400');
                            }
                            await page.keyboard.press('Escape'); await page.mouse.click(700, 120); await page.waitForTimeout(800);
                        },
                        crop: [{ tag: 'label', has: 'Cuenta' }, { tag: 'button', has: 'Generar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Cuenta' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Número' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Fec Emisión' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Agregar detalle' }, placement: 'left' },
                            { n: 5, target: { tag: 'th', text: 'Total Interes' } },
                            { n: 6, target: { tag: 'th', text: 'Fecha' }, placement: 'left' },
                            { n: 7, target: { tag: 'a', has: 'Agregar cuota' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Cuentas por pagar: la compra F001-4590 (vencida) y el gasto de Tecnoequipos con S/ 400 por pagar
                    {
                        ...fBase,
                        name: 'cxp-lista',
                        path: '/finances/to-pay',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.card-body',
                        alt: 'Cuentas por pagar con Sucursal (1), Periodo (2), Proveedor (3), Buscar (4), los botones para exportar (5), Días de retraso (6), Por pagar (7) y el botón Pagos (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(1000);
                            const fg = (l) => page.locator('div', { has: page.locator('> label', { hasText: l }) }).last();
                            await fg('Periodo').locator('.el-select').click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Por mes' }).click(); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Buscar' }).click();
                            await page.locator('tbody tr', { hasText: 'F001-4590' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                        },
                        crop: [{ tag: 'button', has: 'Ocultar filtros' }, '.card-body tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Proveedor' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Exportar Todo' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Días de retraso' }, dy: 12 },
                            { n: 7, target: { tag: 'th', text: 'Por pagar' }, dy: 12 },
                            { n: 8, target: { tag: 'button', text: 'Pagos', within: '.card-body tbody tr:nth-child(1)' } },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Clientes: Minimarket Los Andes (nuevo, sin guardar), tipos de cliente y agentes de ventas
            // (el demo tiene activado Habilitar Agente de ventas para mostrar el menú Agentes)
            ...(() => {
                const CL_IMG = FACT_IMG('clientes');
                const clBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CL_IMG, css: DOC_CSS };
                const DLGC = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const openCustomer = async (page) => {
                    await page.waitForTimeout(2500);
                    await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3000);
                    const d = page.locator('.el-dialog:visible').last();
                    const f = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first().locator('input').first();
                    await f('Número').fill('20605874123');
                    await d.locator('.form-group', { has: page.locator('label', { hasText: /^\s*Nombre\s*\*?\s*$/ }) }).first().locator('input').first().fill('Minimarket Los Andes S.A.C.');
                    await f('Nombre comercial').fill('Minimarket Los Andes');
                    return d;
                };
                return [
                    {
                        ...clBase,
                        name: 'cliente-nuevo',
                        path: '/persons/customers',
                        alt: 'Ventana Nuevo Cliente con las pestañas Datos Básicos, Dirección, Contacto y Avanzado (1), Tipo Doc. Identidad (2), Número (3), el botón SUNAT (4), Nombre (5) y Guardar (6)',
                        before: openCustomer,
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: `${DLGC} .el-tabs__nav`, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Tipo Doc. Identidad', within: DLGC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Número', within: DLGC } },
                            { n: 4, target: { tag: 'button', has: 'SUNAT', within: DLGC }, placement: 'top-left' },
                            { n: 5, target: { tag: 'label', text: 'Nombre *', within: DLGC }, placement: 'left' },
                            { n: 6, target: { tag: 'button', text: 'Guardar', within: DLGC }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...clBase,
                        name: 'cliente-avanzado',
                        path: '/persons/customers',
                        alt: 'Pestaña Avanzado del nuevo cliente con Días de crédito (1), Tipo de cliente (2), Código interno (3), Código de barra (4), Vendedor (5) y la Contraseña del Acceso al portal (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1500 });
                            const d = await openCustomer(page);
                            await d.locator('.el-tabs__item', { hasText: 'Avanzado' }).click(); await page.waitForTimeout(1000);
                            const pane = d.locator('.el-tab-pane:visible');
                            const f = (l) => pane.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                            await f('Días de crédito').locator('input').first().fill('15');
                            await f('Tipo de cliente').locator('.el-select').click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Distribuidor' }).first().click(); await page.waitForTimeout(500);
                            await f('Código interno').locator('input').first().fill('CLI-0005');
                            await f('Vendedor').locator('.el-select').click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').first().click(); await page.waitForTimeout(500);
                        },
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Días de crédito', within: DLGC }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de cliente', within: DLGC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Código interno', within: DLGC }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Código de barra', within: DLGC }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Vendedor', within: DLGC }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Contraseña', within: DLGC }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...clBase,
                        name: 'cliente-lista',
                        path: '/persons/customers',
                        alt: 'Lista de clientes con Exportar (1), Importar (2), Nuevo (3), Ajustar los puntos (4) y el menú de acciones con Ver detalle (5), Editar (6), Cod. Barras y Etiquetas (7), Inhabilitar (8) y Eliminar (9)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'Distribuidora El Progreso' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Exportar', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Importar', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Puntos acumulados' } },
                            { n: 5, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 6, target: { tag: 'li', text: 'Editar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 7, target: { tag: 'li', has: 'Cod. Barras', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 8, target: { tag: 'li', text: 'Inhabilitar', within: '.el-dropdown-menu' }, placement: 'left' },
                            { n: 9, target: { tag: 'li', text: 'Eliminar', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...clBase,
                        name: 'tipo-cliente-nuevo',
                        path: '/person-types',
                        alt: 'Ventana Nuevo tipo de cliente con Nombre (1), Habilitar descripción del cliente con su Descripción (2), Habilitar precio con el precio elegido (3) y Guardar (4)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /Nuevo/ }).last().dispatchEvent('click'); await page.waitForTimeout(2000);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('input.el-input__inner').first().fill('Mayorista');
                            const sw = d.locator('.el-switch');
                            await sw.nth(0).click(); await page.waitForTimeout(500);
                            await d.locator('input.el-input__inner, textarea').nth(1).fill('Compra por caja, desde 10 unidades');
                            await sw.nth(1).click(); await page.waitForTimeout(500);
                            await d.locator('.el-select').last().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').nth(1).click(); await page.waitForTimeout(500);
                        },
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre', within: DLGC }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Habilitar descripción del cliente', within: DLGC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Habilitar precio', within: DLGC }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Guardar', within: DLGC }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...clBase,
                        name: 'agente-nuevo',
                        path: '/agents',
                        alt: 'Ventana Registrar agente con Código (1), Nombre (2), Correo electrónico (3), Teléfono (4) y Guardar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /Nuevo/ }).last().dispatchEvent('click'); await page.waitForTimeout(2000);
                            const d = page.locator('.el-dialog:visible').last();
                            const f = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first().locator('input').first();
                            await f('Código').fill('AG-01'); await f('Nombre').fill('Jorge Huamán Ccori');
                            await f('Correo').fill('jorge.huaman@comercialandina.example'); await f('Teléfono').fill('987 654 321');
                        },
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Código', within: DLGC }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Nombre', within: DLGC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Correo electrónico', within: DLGC }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Teléfono', within: DLGC }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Guardar', within: DLGC }, placement: 'top-left' },
                        ],
                    },
                ];
            })(),
            // Productos: Yogurt Gloria Durazno 1 L (nuevo, sin guardar), la lista y el importador
            ...(() => {
                const PR_IMG = FACT_IMG('productos');
                const prBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: PR_IMG, css: DOC_CSS };
                const DLGI = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const openItem = async (page) => {
                    await page.setViewportSize({ width: 1280, height: 1300 });
                    await page.waitForTimeout(2500);
                    await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3500);
                    const d = page.locator('.el-dialog:visible').last();
                    const fg = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                    await fg('Nombre').locator('input').first().fill('Yogurt Gloria Durazno 1 L');
                    await fg('Precio Unitario').locator('input').first().fill('6.50');
                    return { d, fg };
                };
                return [
                    {
                        ...prBase,
                        name: 'producto-nuevo',
                        path: '/items',
                        alt: 'Ventana Nuevo Producto con Código Interno (1), Nombre (2), Precio Unitario con IGV (3), las pestañas (4), Unidad y Tipo de afectación (5), Almacén y Stock Inicial (6), Stock Mínimo (7), Código de barra (8), Categoría y Marca (9) y Guardar (10)',
                        before: async (page) => {
                            const { d, fg } = await openItem(page);
                            await d.locator('.el-tabs__item', { hasText: 'General' }).click(); await page.waitForTimeout(1500);
                            await fg('Stock Inicial').locator('input').first().fill('24');
                            await fg('Stock Mínimo').locator('input').first().fill('6');
                            await fg('Código de barra').locator('input').first().fill('7751271012345');
                            await fg('Categoría').locator('.el-select').click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Lácteos' }).first().click(); await page.waitForTimeout(500);
                            await fg('Marca').locator('.el-select').click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Gloria' }).first().click(); await page.waitForTimeout(500);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Código Interno', within: DLGI }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Nombre', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Precio Unitario', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                            { n: 4, target: `${DLGI} .el-tabs__nav`, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Unidad', within: DLGI }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Almacén', within: DLGI }, placement: 'left' },
                            { n: 7, target: { tag: 'label', text: 'Stock Mínimo', within: DLGI }, placement: 'left' },
                            { n: 8, target: { tag: 'label', text: 'Código de barra', within: DLGI }, placement: 'left' },
                            { n: 9, target: { tag: 'label', text: 'Categoría', within: DLGI }, placement: 'left' },
                            { n: 10, target: { tag: 'button', has: 'Guardar', within: DLGI }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'producto-compra',
                        path: '/items',
                        alt: 'Pestaña Compra del nuevo producto con el Precio Unitario de compra con IGV (1), Aplica ganancia (2) y el Porcentaje de ganancia (3); arriba el precio de venta calculado (4)',
                        before: async (page) => {
                            const { d } = await openItem(page);
                            await d.locator('.el-tabs__item', { hasText: 'Compra' }).click(); await page.waitForTimeout(1200);
                            const pane = d.locator('.el-tab-pane:visible');
                            await pane.locator('.form-group', { has: page.locator('label', { hasText: 'Precio Unitario' }) }).first().locator('input').first().fill('5.20');
                            await pane.locator('.el-checkbox', { hasText: 'Aplica ganancia' }).click(); await page.waitForTimeout(400);
                            const pct = pane.locator('.form-group', { has: page.locator('label', { hasText: 'Porcentaje de ganancia' }) }).first().locator('input').first();
                            await pct.fill('25'); await pct.press('Tab'); await page.waitForTimeout(800);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Precio Unitario (con IGV)', within: `${DLGI} .el-tab-pane` }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Aplica ganancia', within: DLGI }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Porcentaje de ganancia', within: DLGI }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Precio Unitario', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'producto-avanzado',
                        path: '/items',
                        alt: 'Pestaña Avanzado del nuevo producto con Código Sunat (1), ¿Maneja lotes? y ¿Maneja series? (2), y los tributos Incluye percepción, Incluye ISC y Sujeto a detracción (3)',
                        before: async (page) => {
                            const { d } = await openItem(page);
                            await d.locator('.el-tabs__item', { hasText: 'Avanzado' }).click(); await page.waitForTimeout(1200);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Código Sunat', within: DLGI }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: '¿Maneja lotes?', within: DLGI }, placement: 'left', dx: -26 },
                            { n: 3, target: { tag: '*', text: 'Incluye percepción', within: DLGI }, placement: 'left', dx: -26 },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'producto-lista',
                        path: '/items',
                        ready: '.page-header', css: DOC_CSS + ' .sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Lista de productos con Exportar (1), Importar (2), Nuevo (3), Historial (4), Stock (5), el precio de venta (6) y el menú de acciones con Ver detalle, Editar, Etiquetas, Duplicar, Ocultar de búsquedas, Inhabilitar y Eliminar (7)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'Yogurt Gloria Fresa' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click(); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'li', has: 'Eliminar', within: '.el-dropdown-menu' }, { tag: 'tr', has: 'Yogurt Gloria Fresa', within: 'tbody' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Exportar', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Importar', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Historial' } },
                            { n: 5, target: { tag: 'th', text: 'Stock' } },
                            { n: 6, target: { tag: 'th', has: 'P.Unitario' } },
                            { n: 7, target: { tag: 'li', has: 'Ver detalle', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'producto-importar',
                        path: '/items',
                        alt: 'Ventana Importar productos con ¿Qué vas a importar? (1), las Columnas del Excel disponibles (2) y las que trae tu Excel en orden (3), Descargar formato (4), Archivos con el establecimiento de destino (5) y Procesar (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1400 });
                            await page.waitForTimeout(2500);
                            await page.evaluate(() => { let el = document.querySelector('.page-header'); while (el && !(el.__vue__ && 'showImportDialog' in el.__vue__.$data)) el = el.parentElement; if (el) el.__vue__.showImportDialog = true; });
                            await page.waitForTimeout(3000);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: '*', text: '¿Qué vas a importar?', within: DLGI }, placement: 'left', dx: -30 },
                            { n: 2, target: { tag: '*', text: 'Disponibles', within: DLGI }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'En tu Excel', within: DLGI }, placement: 'left' },
                            { n: 4, target: { tag: '*', has: 'Descargar formato', within: DLGI }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Archivos', within: DLGI }, placement: 'left', dx: -30 },
                            { n: 6, target: { tag: 'button', has: 'Procesar', within: DLGI }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'pack-nuevo',
                        path: '/item-sets',
                        alt: 'Ventana Nuevo producto compuesto con Nombre (1), Precio Unitario (Venta) (2), Agregar productos (3), los productos del pack con su cantidad y total (4), Packs disponibles (5) y Guardar (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1500 });
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3000);
                            const d = page.locator('.el-dialog:visible').last();
                            const fg = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                            await fg('Nombre').locator('input').first().fill('Pack Desayuno Gloria');
                            const add = async (q, name, qty) => {
                                await d.locator('button', { hasText: 'Agregar productos' }).click(); await page.waitForTimeout(1500);
                                const a = page.locator('.el-dialog:visible').last();
                                const inp = a.locator('.el-select input').first(); await inp.click(); await inp.type(q, { delay: 80 }); await page.waitForTimeout(2000);
                                await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: name }).first().click(); await page.waitForTimeout(800);
                                await a.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first().fill(String(qty));
                                await a.locator('button', { hasText: 'Agregar' }).last().click(); await page.waitForTimeout(1200);
                                const c = page.locator('.el-dialog:visible').last().locator('button', { hasText: 'Cerrar' });
                                if (await c.count() && await c.isVisible()) { await c.click(); await page.waitForTimeout(600); }
                            };
                            await add('Leche', 'Leche Gloria', 2);
                            await add('Galletas', 'Galletas Soda', 1);
                            await fg('Precio Unitario (Venta)').locator('input').first().fill('11.50');
                            await d.locator('.el-dialog__title, .el-dialog__header').first().click(); await page.waitForTimeout(500);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: `${DLGI} .el-dialog__body .form-group label`, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Precio Unitario (Venta)', within: DLGI }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Agregar productos', within: DLGI }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Cantidad', within: `${DLGI} thead` }, dy: 12 },
                            { n: 5, target: { tag: 'th', text: 'Packs disponibles', within: DLGI }, placement: 'left', dx: 50 },
                            { n: 6, target: { tag: 'button', has: 'Guardar', within: DLGI }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'servicio-nuevo',
                        path: '/services',
                        alt: 'Ventana para registrar un servicio con Código Interno (1), Nombre (2), Precio Unitario (3), las pestañas General, Atributos y Avanzado (4), la Unidad Servicio (5) y Guardar (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1200 });
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /^\s*Nuevo\s*$/ }).last().dispatchEvent('click'); await page.waitForTimeout(3500);
                            const d = page.locator('.el-dialog:visible').last();
                            const fg = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                            await fg('Nombre').locator('input').first().fill('Instalación de congeladora');
                            await fg('Precio Unitario').locator('input').first().fill('80');
                            await d.locator('.el-tabs__item', { hasText: 'General' }).click(); await page.waitForTimeout(1500);
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Código Interno', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Nombre', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Precio Unitario', within: `${DLGI} .item-form-pinned-bar` }, placement: 'left' },
                            { n: 4, target: `${DLGI} .el-tabs__nav`, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Unidad', within: DLGI }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Guardar', within: DLGI }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...prBase,
                        name: 'categoria-nueva',
                        path: '/categories',
                        alt: 'Ventana Nueva categoría con Nombre (1), Imágen (2) y Guardar (3)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('button', { hasText: /Nuevo/ }).last().dispatchEvent('click'); await page.waitForTimeout(2000);
                            await page.locator('.el-dialog:visible').last().locator('input').first().fill('Bebidas');
                        },
                        crop: [DLGI],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre', within: DLGI }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Imágen', within: DLGI }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Guardar', within: DLGI }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...prBase,
                        name: 'series-lista',
                        path: '/item-lots',
                        alt: 'Lista de Series con Exportar (1), Mostrar filtros (2), la Serie y su Producto (3), el Estado (4), si ya se vendió (5) y las acciones (6)',
                        before: async (page) => { await page.locator('tbody tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Exportar', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Serie' }, dy: 12 },
                            { n: 4, target: { tag: 'th', text: 'Estado' }, dy: 12 },
                            { n: 5, target: { tag: 'th', text: 'Vendido' }, dy: 12 },
                            { n: 6, target: { tag: 'th', text: 'Acciones' }, dy: 12 },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Inventario: Galleta Casino Menta 6 pq (40 inicial, +24 compra nacional, −3 mermas, −10 traslado a Tienda Ate, ajuste a 49)
            ...(() => {
                const INV_IMG = FACT_IMG('inventario');
                const invBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: INV_IMG, css: DOC_CSS };
                const DLGV = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const choose = async (page, input, text) => {
                    await input.click({ force: true }); await page.waitForTimeout(700);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: text }).first().click(); await page.waitForTimeout(700);
                };
                const search = async (page, input, query, text) => {
                    await input.click({ force: true }); await input.fill(query); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: text }).first().click(); await page.waitForTimeout(1000);
                };
                // Movimientos filtrado a la galleta
                const casinoRow = async (page) => {
                    await page.locator('tbody tr').first().waitFor({ timeout: 60000 });
                    await page.locator('button', { hasText: 'Mostrar filtros' }).dispatchEvent('click'); await page.waitForTimeout(800);
                    await page.locator('.card-body input[placeholder=Buscar]').first().fill('Casino'); await page.keyboard.press('Enter');
                    const row = page.locator('tbody tr', { hasText: 'Galleta Casino' }).first();
                    await row.waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                    return row;
                };
                const fgv = (page, label) => page.locator(DLGV).locator('.form-group, .form-modern', { has: page.locator('label', { hasText: label }) }).first();
                return [
                    {
                        ...invBase,
                        name: 'mov-lista',
                        path: '/inventory',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Pantalla Movimientos con Traslados (1), Imp. Ajuste de stock (2), Reporte (3), Importar (4), Ingreso (5) y Salida (6); en la fila del producto, Trasladar (7), Remover (8) y Ajuste (9)',
                        before: async (page) => { await casinoRow(page); },
                        crop: ['.page-header', { tag: 'tr', has: 'Galleta Casino', within: 'tbody' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Traslados', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Imp. Ajuste', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', text: 'Reporte', within: '.page-header' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Importar', within: '.page-header' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'button', has: 'Ingreso', within: '.page-header' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Salida', within: '.page-header' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'button', has: 'Trasladar', within: 'tbody' }, placement: 'top-left' },
                            { n: 8, target: { tag: 'button', has: 'Remover', within: 'tbody' }, placement: 'top-left' },
                            { n: 9, target: { tag: 'button', has: 'Ajuste', within: 'tbody' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'mov-ingreso',
                        path: '/inventory',
                        alt: 'Ventana Ingreso de producto al almacén con Producto (1), Cantidad (2), Almacén (3), Motivo traslado (4), Fecha registro (5), Comentarios (6) y Aceptar (7)',
                        before: async (page) => {
                            await page.locator('tbody tr').first().waitFor({ timeout: 60000 });
                            await page.locator('.page-header button', { hasText: 'Ingreso' }).first().dispatchEvent('click'); await page.waitForTimeout(1800);
                            await search(page, fgv(page, 'Producto').locator('.el-select input'), 'Casino', 'Galleta Casino');
                            await fgv(page, 'Cantidad').locator('input').fill('24', { force: true });
                            const wi = fgv(page, 'Almacén').locator('.el-select input');
                            if (!(await wi.inputValue())) await choose(page, wi, 'Oficina Principal');
                            const mi = fgv(page, 'Motivo traslado').locator('.el-select input');
                            await mi.click({ force: true }); await mi.fill('Compra nacional'); await page.waitForTimeout(700);
                            await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: 'Compra nacional' }).first().click(); await page.waitForTimeout(500);
                            await fgv(page, 'Comentarios').locator('textarea').fill('Pedido de Alicorp; la factura llega la próxima semana');
                        },
                        crop: [DLGV],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Producto', within: DLGV }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Cantidad', within: DLGV }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Almacén', within: DLGV }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Motivo traslado', within: DLGV }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Fecha registro', within: DLGV }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Comentarios', within: DLGV }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Aceptar', within: DLGV }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...invBase,
                        name: 'ajuste-stock',
                        path: '/inventory',
                        alt: 'Ventana Ajuste de stock con el Stock en el sistema (1), el Stock real que contaste (2) y Aceptar (3)',
                        before: async (page) => {
                            const row = await casinoRow(page);
                            await row.locator('button', { hasText: 'Ajuste' }).dispatchEvent('click'); await page.waitForTimeout(1800);
                            await fgv(page, 'Stock real').locator('input').fill('47', { force: true });
                        },
                        crop: [DLGV],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Stock en el sistema', within: DLGV }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Stock real', within: DLGV }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Aceptar', within: DLGV }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...invBase,
                        name: 'ajuste-importar',
                        path: '/inventory',
                        alt: 'Ventana Importar Ajuste de Stock con Stock masivos para los establecimientos (1), Almacén (2), Seleccione un archivo (3), Descargar formato de ejemplo para importar (4) y Procesar (5)',
                        before: async (page) => {
                            await page.locator('tbody tr').first().waitFor({ timeout: 60000 });
                            await page.locator('.page-header button', { hasText: 'Imp. Ajuste' }).first().dispatchEvent('click'); await page.waitForTimeout(1800);
                            await choose(page, page.locator(DLGV).locator('.el-select input').first(), 'Oficina Principal');
                        },
                        crop: [DLGV],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Stock masivos', within: DLGV }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Almacén', within: DLGV }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Seleccione un archivo', within: DLGV }, placement: 'left' },
                            { n: 4, target: { tag: 'span', has: 'Descargar formato', within: DLGV }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Procesar', within: DLGV }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...invBase,
                        name: 'revision-inventario',
                        path: '/inventory-review',
                        // La tabla ocupa todo el ancho: con ancho fijo el recorte deja de crecer con el viewport
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; } .card.mb-0 { width: 1250px !important; }', ready: '.page-header',
                        alt: 'Revisión de inventario con Sucursal (1), Categoría (2), Buscar (3), el campo para escanear el código de barras (4), Revisar stock (5), Exportar PDF y Exportar Excel (6), el Stock escaneado (7) y la Diferencia Stock (8)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1600, height: 1000 }); await page.waitForTimeout(2500);
                            const card = page.locator('.card').filter({ hasText: 'Sucursal' }).first();
                            await choose(page, card.locator('.form-group', { hasText: 'Sucursal' }).locator('.el-select input'), 'Oficina Principal');
                            await card.locator('button', { hasText: 'Buscar' }).first().dispatchEvent('click');
                            await page.locator('.el-table__body tr', { hasText: 'Inca Kola' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            for (const [p, q] of [['Inca Kola', '87'], ['Coca Cola', '26'], ['Agua San Luis', '120'], ['Arroz Costeño Extra', '121']]) {
                                await page.locator('.el-table__body tr', { hasText: p }).first().locator('.el-input-number input').fill(q); await page.keyboard.press('Tab'); await page.waitForTimeout(200);
                            }
                            await card.locator('button', { hasText: 'Revisar stock' }).dispatchEvent('click'); await page.waitForTimeout(1500);
                            await page.mouse.click(5, 5);
                        },
                        crop: ['.card-header', { tag: 'tr', has: 'Arroz Costeño Extra', within: '.el-table__body' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Sucursal', within: '.card.mb-0' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Categoría', within: '.card.mb-0' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Buscar', within: '.card.mb-0' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'label', has: 'Producto', within: '.card.mb-0' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Revisar stock', within: '.card.mb-0' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Exportar PDF', within: '.card.mb-0' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'th', has: 'Stock escaneado', within: '.card.mb-0' } },
                            { n: 8, target: { tag: 'th', has: 'Diferencia Stock', within: '.card.mb-0' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'traslado-nuevo',
                        path: '/transfers/create',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.invoice',
                        alt: 'Nuevo traslado con Almacén Inicial (1), Almacén Final (2), Motivo de Traslado (3), Producto (4), Cantidad a Trasladar (5), Agregar Producto (6), los productos agregados con su cantidad (7) y Guardar (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2000);
                            const f = page.locator('.invoice').first();
                            await choose(page, f.locator('.el-select').nth(0).locator('input'), 'Oficina Principal');
                            await choose(page, f.locator('.el-select').nth(1).locator('input'), 'Tienda Ate');
                            await f.locator('textarea').fill('Reposición de bebidas para la Tienda Ate');
                            for (const [p, q] of [['Agua San Luis', '30'], ['Inca Kola 500', '24']]) {
                                await search(page, f.locator('.el-select').nth(2).locator('input'), p.split(' ').slice(0, 2).join(' '), p);
                                await f.locator('.form-group', { hasText: 'Cantidad a Trasladar' }).locator('input').fill(q, { force: true }); await page.waitForTimeout(400);
                                await f.locator('button', { hasText: 'Agregar Producto' }).click({ force: true }); await page.waitForTimeout(1000);
                            }
                        },
                        crop: ['.invoice'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Almacén Inicial', within: '.invoice' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Almacén Final', within: '.invoice' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Motivo de Traslado', within: '.invoice' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Producto', within: '.invoice' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Cantidad a Trasladar', within: '.invoice' }, placement: 'top-left', dx: -14 },
                            { n: 6, target: { tag: 'button', has: 'Agregar Producto', within: '.invoice' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'td', has: 'Inca Kola 500', within: '.invoice' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Guardar', within: '.invoice' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'traslado-lista',
                        path: '/transfers',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Lista de traslados con Nuevo (1), los almacenes de origen y destino (2), la lupa para ver los productos (3), la cantidad de productos (4) y PDF (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Tienda Ate' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', has: 'Almacen Inicial' } },
                            { n: 3, target: { tag: 'th', text: 'Detalle Productos' } },
                            { n: 4, target: { tag: 'th', has: 'Cantidad Total' } },
                            { n: 5, target: { tag: 'button', has: 'PDF', within: 'tbody' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'devolucion-nueva',
                        path: '/devolutions/create',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.invoice',
                        alt: 'Nueva devolución con Motivo (1), Fec. Emisión (2), Observación (3), el producto devuelto con su cantidad (4), + Agregar Producto (5) y Generar (6)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await choose(page, page.locator('.form-group', { hasText: 'Motivo' }).first().locator('input'), 'dañados');
                            await page.locator('textarea').fill('Paquetes rotos en la entrega de Lácteos del Sur. Se devuelven al proveedor.');
                            await page.locator('button', { hasText: 'Agregar Producto' }).click({ force: true }); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await search(page, d.locator('.el-select input').first(), 'Leche Gloria', 'Leche Gloria Azul');
                            await d.locator('.form-group', { hasText: 'Cantidad' }).locator('input').fill('6', { force: true });
                            await d.locator('button', { hasText: 'Agregar' }).last().click({ force: true }); await page.waitForTimeout(1200);
                            if (await d.isVisible()) { await d.locator('button', { hasText: 'Cerrar' }).last().click({ force: true }); await page.waitForTimeout(1000); }
                            await page.mouse.click(5, 5);
                        },
                        crop: ['.invoice'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Motivo', within: '.invoice' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Fec. Emisión', within: '.invoice' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Observación', within: '.invoice' }, placement: 'left' },
                            { n: 4, target: { tag: 'td', has: 'Leche Gloria Azul', within: '.invoice' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar Producto', within: '.invoice' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Generar', within: '.invoice' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'kardex-general',
                        path: '/reports/kardex',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Reporte Kardex con las pestañas General, Por Lotes y Por series (1), Almacén (2), Producto (3), Fecha inicio y Fecha término (4), Buscar (5), Exportar PDF y Exportar Excel (6), el Tipo transacción (7) y el Saldo (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const main = page.locator('.el-tabs__content').first();
                            await choose(page, main.locator('.el-select').nth(0).locator('input'), 'Oficina Principal');
                            await search(page, main.locator('.el-select').nth(1).locator('input'), 'Casino', 'Galleta Casino');
                            await main.locator('button', { hasText: 'Buscar' }).first().click({ force: true });
                            await page.locator('tbody tr', { hasText: 'Stock Real' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        },
                        crop: ['.page-header', { tag: 'tr', has: 'Stock Real', within: 'tbody' }],
                        markers: [
                            { n: 1, target: { tag: '.el-tabs__item', text: 'General' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'label', text: 'Almacén' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Producto' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Fecha inicio' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'th', has: 'Tipo transacción' } },
                            { n: 8, target: { tag: 'th', text: 'Saldo' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'reporte-inventario',
                        path: '/reports/inventory',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Reporte Inventario con Mostrar/Ocultar filtros (1), Almacen (2), Por stock (3), Exportar PDF y Exportar Excel (4), el Stock mínimo y el Stock actual (5), la Ganancia por unidad (6) y la Ganancia Total (7)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await choose(page, page.locator('.form-modern', { hasText: 'Almacen' }).first().locator('.el-select input'), 'Tienda Ate');
                            await page.locator('tbody tr', { hasText: 'Galleta Casino' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        },
                        crop: ['.page-header', 'tfoot'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Mostrar/Ocultar filtros' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Almacen' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Por stock' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', has: 'Stock actual' }, dy: 14 },
                            { n: 6, target: { tag: 'th', text: 'Ganancia' }, dy: 14 },
                            { n: 7, target: { tag: 'th', has: 'Ganancia Total' }, dy: 14 },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...invBase,
                        name: 'kardex-valorizado',
                        path: '/reports/valued-kardex',
                        css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }', ready: '.page-header',
                        alt: 'Kardex valorizado con Periodo (1), Mes de (2), Sucursal (3), Buscar Producto (4), Buscar (5), Exportar Excel (6), las Unidades físicas vendidas (7), la Unidad valorizada (8), el Stock por almacén (9) y el Formato SUNAT 13.1 del producto (10)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const fi = page.locator('div', { has: page.locator('label', { hasText: 'Buscar Producto' }) }).last().locator('input').first();
                            await choose(page, page.locator('.form-group', { has: page.locator('label', { hasText: /^Sucursal$/ }) }).last().locator('.el-select input').first(), 'Oficina Principal'); await page.waitForTimeout(1500);
                            await search(page, fi, 'Inca', 'Inca Kola 500');
                            await page.locator('button', { hasText: 'Buscar' }).first().dispatchEvent('click');
                            await page.locator('tbody tr', { hasText: 'Inca Kola' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Mes de' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Buscar Producto' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Exportar Excel' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'th', has: 'Unidades físicas' } },
                            { n: 8, target: { tag: 'th', has: 'Unidad valorizada' } },
                            { n: 9, target: { tag: 'th', text: 'Stock' } },
                            { n: 10, target: { tag: 'th', text: 'Exportar' } },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Guías de remisión: TT01 para Distribuidora El Progreso (125 kg, 44 bultos), conductor Julio Huamán, vehículo BKX718
            ...(() => {
                const GR_IMG = FACT_IMG('guias-de-remision');
                const grBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: GR_IMG, css: DOC_CSS + ' #sidebar-left { visibility: hidden !important; }' };
                const DLGR = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const optR = (page, t) => page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: t }).first();
                const fgR = (page, l) => page.locator('.form-group', { has: page.locator('label', { hasText: l }) }).last();
                const remoteR = async (page, inp, q, t) => { await inp.click({ force: true }); await inp.fill(q); await page.waitForTimeout(2500); await optR(page, t).click(); await page.waitForTimeout(1500); };
                const fillGuide = async (page, withItems) => {
                    await page.setViewportSize({ width: 1440, height: 1800 });
                    await page.waitForTimeout(4000);
                    await remoteR(page, fgR(page, 'Cliente').locator('input').first(), 'Progreso', 'Progreso');
                    await fgR(page, 'Peso total').locator('input').fill('125', { force: true });
                    await fgR(page, 'Número de paquetes').locator('input').fill('44', { force: true });
                    await page.locator('.form-group:has(> label:has-text("Punto de partida")) .el-select input').first().click({ force: true }); await page.waitForTimeout(700);
                    await optR(page, 'Av. Argentina').click(); await page.waitForTimeout(700);
                    await page.locator('.form-group:has(> label:has-text("Punto de llegada")) .el-select input').last().click({ force: true }); await page.waitForTimeout(700);
                    await optR(page, 'Los Próceres').click(); await page.waitForTimeout(700);
                    if (withItems) {
                        for (const [q, n] of [['Arroz Costeño Extra', '20'], ['Aceite Primor', '24']]) {
                            const row = page.locator('tr', { hasText: 'Producto [+ Nuevo]' }).last();
                            await remoteR(page, row.locator('.el-select input').first(), q, q);
                            await row.locator('.el-input-number input').fill(n, { force: true }); await page.waitForTimeout(300);
                            await row.locator('button', { hasText: 'Agregar' }).click({ force: true }); await page.waitForTimeout(1200);
                        }
                    }
                    await page.mouse.click(5, 5); await page.waitForTimeout(500);
                };
                const openNew = async (page, fill) => {
                    await page.locator('tbody tr').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1000);
                    await page.locator('.page-header button, .page-header a', { hasText: /^\s*Nuevo\s*$/ }).first().click({ force: true }); await page.waitForTimeout(1800);
                    const d = page.locator(DLGR).last();
                    const fg = (l) => d.locator('.form-group', { has: page.locator('label', { hasText: l }) }).first();
                    await fill(d, fg);
                    await page.mouse.click(5, 5); await page.waitForTimeout(300);
                };
                return [
                    {
                        ...grBase,
                        name: 'remitente-datos',
                        path: '/dispatches/create',
                        ready: '.tab-content',
                        alt: 'Nueva Guía de Remisión con Serie y fechas (1), Cliente (2), Modo de traslado (3), Motivo de traslado (4), Peso total (5), Número de paquetes (6) y Documento relacionado (7)',
                        before: async (page) => { await fillGuide(page, false); },
                        crop: [{ tag: '.form-group', has: 'Sucursal' }, { tag: '.form-group', has: 'Cliente' }, { tag: '.form-group', has: 'Observaciones' }, { tag: 'button', has: 'Documento relacionado' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Serie' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Modo de traslado' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Motivo de traslado *' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Peso total' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Número de paquetes' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Documento relacionado' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...grBase,
                        name: 'remitente-envio',
                        path: '/dispatches/create',
                        ready: '.tab-content',
                        alt: 'Datos envío con Punto de partida (1) y Punto de llegada (2), y Datos modo de traslado con el conductor (3), el vehículo (4) y Traslados de vehículos de la categoría M1 o L (5)',
                        before: async (page) => { await fillGuide(page, false); },
                        crop: [{ tag: 'h4', text: 'Datos envío' }, { tag: '.form-group', has: 'Punto de llegada' }, { tag: 'button', has: 'SUNARP' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Punto de partida' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Punto de llegada' }, placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Conductor' }, placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Vehículo' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'categoría M1 o L' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...grBase,
                        name: 'remitente-productos',
                        path: '/dispatches/create',
                        ready: '.tab-content',
                        alt: 'Productos de la guía: Arroz Costeño Extra 5 kg y Aceite Primor 1 L con sus cantidades (1), el buscador de Producto con su cantidad (2), Agregar (3) y Generar (4)',
                        before: async (page) => { await fillGuide(page, true); },
                        crop: [{ tag: 'table', has: 'Aceite Primor' }, { tag: 'button', has: 'Generar' }],
                        markers: [
                            { n: 1, target: { tag: 'td', has: 'Arroz Costeño Extra' }, placement: 'left' },
                            { n: 2, target: { tag: 'td', text: 'Producto [+ Nuevo]' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Agregar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Generar' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...grBase,
                        name: 'remitente-lista',
                        path: '/dispatches',
                        ready: '.page-header',
                        alt: 'Lista de guías de remisión con Nuevo (1), Generar comprobante desde múltiples guías (2), el Estado de la guía (3), XML y PDF (4) y el menú de acciones con Enviar a Sunat, Editar y Opciones (5)',
                        before: async (page) => {
                            const row = page.locator('tbody tr', { hasText: 'TT01-1' }).first();
                            await row.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
                            await row.locator('.el-dropdown').last().click({ force: true }); await page.waitForTimeout(1000);
                        },
                        crop: ['.page-header', { tag: 'tr', has: 'TT01-1', within: 'tbody' }, { tag: 'li', has: 'Opciones', within: '.el-dropdown-menu' }],
                        markers: [
                            { n: 1, target: { tag: 'a', text: 'Nuevo', within: '.page-header' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'a', has: 'múltiples guías', within: '.page-header' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado' } },
                            { n: 4, target: { tag: 'th', text: 'Descargas' } },
                            { n: 5, target: { tag: 'li', has: 'Enviar a Sunat', within: '.el-dropdown-menu' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...grBase,
                        name: 'transportista-nuevo',
                        path: '/dispatchers',
                        ready: '.page-header',
                        alt: 'Ventana Nuevo transportista con Tipo Doc. Identidad (1), Número con la consulta SUNAT (2), Nombre (3), Dirección fiscal (4), MTC (5) y Guardar (6)',
                        before: async (page) => {
                            await openNew(page, async (d, fg) => {
                                await fg('Número').locator('input').first().fill('20601457823');
                                await fg('Nombre').locator('input').first().fill('Transportes Rápidos del Sur S.A.C.');
                                await fg('Dirección fiscal').locator('input').first().fill('Av. Nicolás Arriola 1820, La Victoria');
                                await fg('MTC').locator('input').first().fill('151234567');
                            });
                        },
                        crop: [DLGR],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Tipo Doc. Identidad', within: DLGR }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Número', within: DLGR }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Nombre', within: DLGR }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Dirección fiscal', within: DLGR }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'MTC', within: DLGR }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Guardar', within: DLGR }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...grBase,
                        name: 'conductor-nuevo',
                        path: '/drivers',
                        ready: '.page-header',
                        alt: 'Ventana Nuevo conductor con Tipo Doc. Identidad (1), Número (2), Nombre (3), Licencia (4), Teléfono (5), Predeterminado (6) y Guardar (7)',
                        before: async (page) => {
                            await openNew(page, async (d, fg) => {
                                await fg('Número').locator('input').first().fill('45872136');
                                await fg('Nombre').locator('input').first().fill('Julio César Huamán Rojas');
                                await fg('Licencia').locator('input').first().fill('Q45872136');
                                await fg('Teléfono').locator('input').first().fill('987654321');
                            });
                        },
                        crop: [DLGR],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Tipo Doc. Identidad', within: DLGR }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Número', within: DLGR }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Nombre', within: DLGR }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Licencia', within: DLGR }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Teléfono', within: DLGR }, placement: 'left' },
                            { n: 6, target: { tag: '.el-switch', has: 'Predeterminado', within: DLGR }, placement: 'top-left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar', within: DLGR }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...grBase,
                        name: 'vehiculo-nuevo',
                        path: '/transports',
                        ready: '.page-header',
                        alt: 'Ventana Nuevo vehículo con Nro. de Placa (1), Modelo (2), Marca (3), Certificado de habilitación vehicular (4), Predeterminado (5) y Guardar (6)',
                        before: async (page) => {
                            await openNew(page, async (d, fg) => {
                                await fg('Nro. de Placa').locator('input').first().fill('BKX-718');
                                await fg('Modelo').locator('input').first().fill('NQR');
                                await fg('Marca').locator('input').first().fill('Isuzu');
                            });
                        },
                        crop: [DLGR],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nro. de Placa', within: DLGR }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Modelo', within: DLGR }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Marca', within: DLGR }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Certificado', within: DLGR }, placement: 'left' },
                            { n: 5, target: { tag: '.el-switch', has: 'Predeterminado', within: DLGR }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Guardar', within: DLGR }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...grBase,
                        name: 'transportista-guia',
                        path: '/dispatch_carrier/create',
                        ready: '.tab-content',
                        alt: 'Nueva G.R. Transportista con Serie y fechas (1), Peso total (2), Remitente (3), Punto de partida (4), Destinatario (5), Punto de llegada (6), el vehículo (7), el conductor (8) y Agregar pagador de flete (9)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 1800 });
                            await page.waitForTimeout(4000);
                            await fgR(page, 'Peso total').locator('input').fill('850', { force: true });
                            await remoteR(page, fgR(page, 'Remitente').locator('.el-select input').first(), 'Molinera', 'Molinera');
                            await remoteR(page, fgR(page, 'Destinatario').locator('.el-select input').first(), 'Progreso', 'Progreso');
                            await page.mouse.click(5, 5); await page.waitForTimeout(500);
                        },
                        crop: [{ tag: '.form-group', has: 'Sucursal' }, { tag: '.form-group', has: 'Punto de llegada' }, { tag: 'label', has: 'Agregar pagador de flete' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Serie' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Peso total' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Remitente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Punto de partida' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Destinatario' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Punto de llegada' }, placement: 'left' },
                            { n: 7, target: { tag: 'th', text: 'Vehículo' }, placement: 'left' },
                            { n: 8, target: { tag: 'th', text: 'Conductor' }, placement: 'left' },
                            { n: 9, target: { tag: 'label', has: 'Agregar pagador de flete' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Comprobantes avanzados: retención RR01 a Molinera del Norte (F001-4587, S/ 1,950), percepción PP01 a El Progreso (FF01-236),
            // liquidación LL01 a Juan Quispe Mamani (500 kg de arroz a S/ 3.20), orden de pedido OP-1 y factura de contingencia 0001-125
            ...(() => {
                const CA_IMG = FACT_IMG('comprobantes-avanzados');
                const caBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CA_IMG, css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; }' };
                const FORM_CSS = ' .card { width: 1200px !important; max-width: 1200px !important; }';
                const NUEVO = { tag: '.page-header a, .page-header button', has: 'Nuevo' };
                const DLGC = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const optC = (page, t) => page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: t }).first();
                const fgC = (scope, l) => scope.locator(`.form-group:has(label:text-is("${l}"))`).first();
                const pickSel = async (page, inp, q, t) => { await inp.click({ force: true }); if (q) { await inp.fill(q); await page.waitForTimeout(1500); } else await page.waitForTimeout(500); await optC(page, t).click(); await page.waitForTimeout(800); };
                // Retención: proveedor, observación y el documento F001-4587 con su pago
                const fillRetention = async (page, addDoc) => {
                    await page.waitForTimeout(2500);
                    await pickSel(page, page.locator('.form-group:has(label:has-text("Proveedor")) .el-select input').first(), null, 'Molinera del Norte');
                    await page.locator('.form-group:has(label:has-text("Observaciones")) textarea').fill('Retención por el pago de la factura F001-4587');
                    await page.getByRole('button', { name: /Agregar Documento/ }).dispatchEvent('click'); await page.waitForTimeout(1000);
                    const d = page.locator(DLGC).last();
                    await fgC(d, 'Serie').locator('input').fill('F001');
                    await fgC(d, 'Número').locator('input').fill('4587');
                    await fgC(d, 'Total comprobante').locator('input').fill('1950'); await page.waitForTimeout(300);
                    await fgC(d, 'Total a pagar').locator('input').fill('1891.50');
                    await d.getByRole('button', { name: /Agregar Pago/ }).dispatchEvent('click'); await page.waitForTimeout(600);
                    if (addDoc) { await d.getByRole('button', { name: /^Agregar$/ }).dispatchEvent('click'); await page.waitForTimeout(1000); }
                };
                const fillPerception = async (page, addDoc) => {
                    await page.waitForTimeout(2500);
                    await pickSel(page, page.locator('.form-group:has(label:has-text("Cliente")) .el-select input').first(), 'Progreso', 'Distribuidora El Progreso');
                    await page.locator('.form-group:has(label:has-text("Observaciones")) textarea').fill('Percepción de la factura FF01-236');
                    await page.getByRole('button', { name: /Agregar Documento/ }).dispatchEvent('click'); await page.waitForTimeout(1000);
                    const d = page.locator(DLGC).last();
                    await fgC(d, 'Serie').locator('input').fill('FF01');
                    await fgC(d, 'Número').locator('input').fill('236');
                    await fgC(d, 'Total comprobante').locator('input').fill('1250'); await page.waitForTimeout(300);
                    await fgC(d, 'Total a pagar').locator('input').fill('1275');
                    await fgC(d, 'Total pagado').locator('input').fill('1275');
                    await d.getByRole('button', { name: /Agregar Pago/ }).dispatchEvent('click'); await page.waitForTimeout(600);
                    if (addDoc) { await d.getByRole('button', { name: /^Agregar$/ }).dispatchEvent('click'); await page.waitForTimeout(1000); }
                };
                return [
                    {
                        ...caBase,
                        name: 'retencion-nueva',
                        css: caBase.css + FORM_CSS,
                        path: '/retentions/create',
                        ready: '.card',
                        alt: 'Nueva retención con Sucursal, Serie y Fecha de emisión (1), Proveedor (2), Tipo de retención (3), Observaciones (4), Agregar Documento (5), el documento agregado (6), los totales (7) y Generar (8)',
                        before: (page) => fillRetention(page, true),
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Proveedor' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Tipo de retención' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Observaciones' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar Documento' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'td', has: 'F001-4587' }, placement: 'left' },
                            { n: 7, target: { tag: '*', has: 'Total Retención' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'retencion-documento',
                        path: '/retentions/create',
                        ready: '.card',
                        alt: 'Ventana Agregar documento con Tipo de comprobante, Serie y Número (1), Total comprobante (2), Total retención (3), Total a pagar (4), Total pagado (5), Agregar Pago (6), el pago (7) y Agregar (8)',
                        before: (page) => fillRetention(page, false),
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de comprobante', within: DLGC }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Total comprobante', within: DLGC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Total retención', within: DLGC }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Total a pagar', within: DLGC }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Total pagado', within: DLGC }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Agregar Pago', within: DLGC }, placement: 'left' },
                            { n: 7, target: { tag: 'th', text: 'Fecha de Pago', within: DLGC }, placement: 'left' },
                            { n: 8, target: { tag: 'button', text: 'Agregar', within: DLGC }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...caBase,
                        name: 'retencion-lista',
                        path: '/retentions',
                        ready: '.page-header',
                        alt: 'Lista de retenciones con Nuevo (1), el Estado (2), T.Retención y Total (3) y las descargas XML, PDF y CDR (4)',
                        before: async (page) => { await page.waitForTimeout(2000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: NUEVO, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Estado' } },
                            { n: 3, target: { tag: 'th', text: 'T.Retención' } },
                            { n: 4, target: { tag: 'button', text: 'CDR' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'percepcion-nueva',
                        css: caBase.css + FORM_CSS,
                        path: '/perceptions/create',
                        ready: '.card',
                        alt: 'Nueva percepción con Sucursal, Serie y Fecha de emisión (1), Tipo de percepción (2), Cliente (3), Observaciones (4), Agregar Documento (5), el documento agregado (6) y Generar (7)',
                        before: (page) => fillPerception(page, true),
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de percepción' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Observaciones' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Agregar Documento' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'td', has: 'FF01-236' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'liquidacion-nueva',
                        css: caBase.css + FORM_CSS,
                        path: '/purchase-settlements/create',
                        ready: '.card',
                        alt: 'Nueva liquidación de compra con Serie (1), Fec Emisión (2), Proveedor (3), Moneda (4), Observaciones (5), Agregar Producto (6), el producto agregado (7), los totales (8), Condición de pago (9), el pago (10) y Generar (11)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 1500 });
                            await page.waitForFunction(() => [...document.querySelectorAll('input')].some((i) => i.value === 'LL01'), null, { timeout: 30000 });
                            await page.waitForTimeout(1000);
                            await pickSel(page, page.locator('.form-group:has(label:has-text("Proveedor")) .el-select input').first(), 'Quispe', 'Juan Quispe Mamani');
                            await page.locator('.form-group:has(label:has-text("Observaciones")) textarea, .form-group:has(label:has-text("Observaciones")) input').first().fill('Compra de arroz a granel');
                            await page.getByRole('button', { name: /Agregar Producto/ }).first().dispatchEvent('click'); await page.waitForTimeout(1200);
                            const d = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                            await pickSel(page, d.locator('.form-group:has(label:has-text("Producto")) .el-select input').first(), 'granel', 'Arroz Costeño a granel');
                            await d.locator('.form-group:has(label:text-is("Cantidad")) input').first().fill('500');
                            await d.locator('.form-group:has(label:has-text("Precio Unitario")) input.el-input__inner').nth(1).fill('3.20');
                            await d.getByRole('button', { name: /^Agregar$/ }).dispatchEvent('click'); await page.waitForTimeout(1000);
                            const close = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).getByRole('button', { name: /^Cerrar$/ });
                            if (await close.count()) await close.dispatchEvent('click');
                            await page.waitForTimeout(800);
                            await pickSel(page, page.locator('.summary-list__select input').first(), null, 'Contado'); await page.waitForTimeout(800);
                            const row = page.locator('.payment-lines__row').first();
                            await row.locator('.el-select').nth(0).click(); await page.waitForTimeout(400);
                            await optC(page, /Transferencia/).click(); await page.waitForTimeout(600);
                            await row.locator('.el-select').nth(1).click(); await page.waitForTimeout(400);
                            await optC(page, /BCP/).click(); await page.waitForTimeout(600);
                            await row.locator('input[placeholder="Opcional"]').fill('Op. 004587123');
                            await page.mouse.click(5, 5);
                        },
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Fec Emisión' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Proveedor' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Moneda' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Observaciones' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'td', has: 'Arroz Costeño a granel' }, placement: 'left' },
                            { n: 8, target: { tag: '*', has: 'TOTAL:' }, placement: 'left' },
                            { n: 9, target: { tag: '*', text: 'Condición de pago' }, placement: 'left' },
                            { n: 10, target: { tag: '*', text: 'Forma de pago' }, placement: 'left' },
                            { n: 11, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'orden-pedido-formulario',
                        css: caBase.css + FORM_CSS,
                        path: '/order-forms/create/1',
                        ready: '.card',
                        alt: 'Orden de pedido con Sucursal y fechas (1), Cliente (2), Modo y Motivo de traslado (3), Peso total y Número de paquetes (4), Observaciones (5), Dirección partida (6), Dirección llegada (7), Transportista y Conductor (8), las placas y registros (9), los productos (10) y Generar (11)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1500 }); await page.waitForTimeout(3000); },
                        crop: [{ tag: 'label', has: 'Sucursal', within: 'form' }, { tag: 'button', text: 'Generar' }, { tag: 'button', text: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Sucursal', within: 'form' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Motivo de translado' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Peso total' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Observaciones' }, placement: 'left' },
                            { n: 6, target: { tag: '*', text: 'Dirección partida' }, placement: 'left' },
                            { n: 7, target: { tag: '*', text: 'Dirección llegada' }, placement: 'left' },
                            { n: 8, target: { tag: 'label', has: 'Transportista' }, placement: 'left' },
                            { n: 9, target: { tag: 'label', has: 'N° placa del vehiculo' }, placement: 'left' },
                            { n: 10, target: { tag: 'td', has: 'Arroz Costeño Extra' }, placement: 'left' },
                            { n: 11, target: { tag: 'button', text: 'Generar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'orden-pedido-lista',
                        path: '/order-forms',
                        ready: '.page-header',
                        alt: 'Lista de órdenes de pedido con Nuevo (1), el Número OP-1 (2), el PDF (3), Generar Guía (4), Editar (5) y Opciones (6)',
                        before: async (page) => { await page.waitForTimeout(2000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: NUEVO, placement: 'top-left' },
                            { n: 2, target: { tag: 'td', text: 'OP-1' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', text: 'PDF' }, placement: 'top-left' },
                            { n: 4, target: { tag: '*', text: 'Generar Guía' }, placement: 'top-left' },
                            { n: 5, target: { tag: '*', text: 'Editar' }, placement: 'top-left' },
                            { n: 6, target: { tag: '*', text: 'Opciones' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'contingencia-serie',
                        path: '/establishments',
                        ready: '.page-header',
                        alt: 'Ventana de series con el Tipo de documento (1), la serie de 4 dígitos (2), el Correlativo (3), Contingencia (4) y el botón para guardar (5)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.locator('tbody tr', { hasText: 'Oficina Principal' }).first().locator('button', { hasText: 'Series' }).first().dispatchEvent('click');
                            await page.waitForTimeout(2000);
                            const d = page.locator(DLGC).last();
                            await d.locator('button', { hasText: 'Nuevo' }).first().dispatchEvent('click'); await page.waitForTimeout(800);
                            await d.locator('.series-create .el-select input').first().click(); await page.waitForTimeout(500);
                            await optC(page, /^\s*FACTURA ELECTR/i).click(); await page.waitForTimeout(500);
                            await d.locator('.series-create .el-radio-button', { hasText: 'Contingencia' }).click(); await page.waitForTimeout(500);
                            await d.locator('.series-create input[maxlength="4"]').fill('0002');
                            await d.locator('.series-create input[type="number"]').fill('80');
                        },
                        crop: [DLGC],
                        markers: [
                            { n: 1, target: { tag: '.el-select', within: '.series-create' }, placement: 'left' },
                            { n: 2, target: { tag: 'input[maxlength="4"]', within: '.series-create' }, placement: 'top-left' },
                            { n: 3, target: { tag: '.el-input-group', has: 'Correlativo', within: '.series-create' }, placement: 'top-left' },
                            { n: 4, target: { tag: '.el-radio-button', has: 'Contingencia', within: '.series-create' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'button.btn-primary', within: '.series-create' }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...base,
                        name: 'contingencia-switch',
                        docImgDir: CA_IMG,
                        alt: 'Panel Información Adicional con ¿Es comprobante de contingencia? activado (1)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            await page.getByText('Información adicional').first().click(); await page.waitForTimeout(1200);
                            const sw = page.locator('.switch-container', { hasText: 'contingencia' }).first().locator('.el-switch');
                            await sw.click(); await page.waitForTimeout(1500);
                        },
                        crop: [{ tag: '.switch-container', has: 'contingencia' }, { tag: '.switch-container', has: 'Mostrar términos' }],
                        markers: [
                            { n: 1, target: { tag: '.switch-container', has: 'contingencia' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...caBase,
                        name: 'contingencia-lista',
                        path: '/contingencies',
                        ready: 'table',
                        alt: 'Documentos de contingencia con la factura 0001-125 (1), su Estado (2), las descargas (3) y Opciones (4)',
                        before: async (page) => { await page.waitForTimeout(2000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'td', has: '0001-125' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Estado' } },
                            { n: 3, target: { tag: 'th', text: 'Descargas' } },
                            { n: 4, target: { tag: 'button', text: 'Opciones' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Contabilidad: reportes de octubre y noviembre de 2026; SIRE con las respuestas de SUNAT simuladas (el demo no tiene credenciales)
            ...(() => {
                const CO_IMG = FACT_IMG('contabilidad');
                const coBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CO_IMG, css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } .card { width: 1100px !important; max-width: 1100px !important; }' };
                const optO = (page, t) => page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: t }).first();
                // Respuestas de SUNAT simuladas con el formato que devuelve el sistema (SireController)
                const SIRE_DOCS = [
                    { service: 'SUNAT', date: '01/10/2026', document_type: '01', serie: 'FF01', number: '186', total: '613.84' },
                    { service: 'PRO-5', date: '2026/10/01', document_type: '01', serie: 'FF01', number: 186, total: '613.84' },
                    { service: 'SUNAT', date: '01/10/2026', document_type: '01', serie: 'FF01', number: '187', total: '316.06' },
                    { service: 'PRO-5', date: '2026/10/01', document_type: '01', serie: 'FF01', number: 187, total: '361.06' },
                    { service: 'SUNAT', date: '01/10/2026', document_type: '03', serie: 'BB01', number: '366', total: '832.45' },
                    { service: 'PRO-5', date: '2026/10/01', document_type: '03', serie: 'BB01', number: 366, total: '832.45' },
                ];
                const sireRoutes = async (page) => {
                    await preloadTenantIcons(page);
                    const json = (body) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
                    await page.route('**/sire/sale/tables', (r) => r.fulfill(json({ success: true, data: [
                        { numEjercicio: '2026', desEstado: 'Pendiente', lisPeriodos: [
                            { perTributario: '202610', desEstado: 'Pendiente' },
                            { perTributario: '202609', desEstado: 'Presentado' },
                        ] },
                    ] })));
                    await page.route('**/sire/sale/*/ticket', (r) => r.fulfill(json({ success: true, data: { numTicket: '20260300001487' } })));
                    await page.route('**/sire/sale/query', (r) => r.fulfill(json({ success: true, data: { status_code: '06', documents: SIRE_DOCS } })));
                };
                return [
                    {
                        ...coBase,
                        name: 'exportar-reporte',
                        path: '/account/format',
                        ready: '.card',
                        alt: 'Exportar reporte con Periodo (1), Tipo (2), Agregar columna estado - CPE (3) y Generar (4)',
                        before: async (page) => { await page.waitForTimeout(2000); },
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo' }, placement: 'left' },
                            { n: 3, target: { tag: '.el-checkbox', has: 'Agregar columna estado' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...coBase,
                        name: 'exportar-sistema-contable',
                        path: '/account',
                        ready: '.el-select',
                        alt: 'Exportar formatos con Periodo (1), la lista Exportar a con los sistemas contables (2) y Generar (3)',
                        before: async (page) => {
                            await page.waitForTimeout(2000);
                            await page.locator('.form-group:has(label:text-is("Exportar a")) .el-select input, div:has(> label:text-is("Exportar a")) .el-select input').first().click();
                            await page.waitForTimeout(800);
                        },
                        crop: [{ tag: 'label', text: 'Periodo' }, { tag: 'button', has: 'Generar' }, { tag: '.el-select-dropdown__item', text: 'EJB EXCEL' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Exportar a' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Generar' }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...coBase,
                        name: 'reporte-resumido',
                        path: '/account/summary-report',
                        ready: '.card',
                        alt: 'Reporte resumido de ventas del 01/11/2026 al 09/11/2026 con Fecha inicial y Fecha final (1), Buscar (2), Exportar Excel (3), la tabla Confirmados por serie (4) y la tabla Invalidados con la factura anulada (5)',
                        before: async (page) => {
                            await page.waitForTimeout(2000);
                            const date = async (label, v) => { const i = page.locator(`div:has(> label:text-is("${label}")) input`).first(); await i.click(); await i.fill(v); await i.press('Enter'); await page.waitForTimeout(400); };
                            await date('Fecha inicial', '01/11/2026');
                            await date('Fecha final', '09/11/2026');
                            await page.mouse.click(5, 5);
                            await page.locator('button', { hasText: 'Buscar' }).first().click();
                            await page.locator('td', { hasText: 'FF01' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                        },
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fecha inicial' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Buscar' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', has: 'Exportar Excel' }, placement: 'top-left' },
                            { n: 4, target: { tag: '*', text: 'CONFIRMADOS' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'INVALIDADOS' }, placement: 'left' },
                        ],
                    },
                    {
                        ...coBase,
                        name: 'libro-mayor',
                        path: '/accounting_ledger',
                        ready: '.card',
                        alt: 'Libro Mayor con Consultar Registro en 2026-10 (1) y Exporta Excel (2)',
                        before: async (page) => {
                            await page.waitForTimeout(2000);
                            await page.locator('div:has(> label:text-is("Consultar Registro")) .el-select input').first().click(); await page.waitForTimeout(600);
                            await optO(page, '2026-10').click(); await page.waitForTimeout(600);
                        },
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Consultar Registro' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Exporta Excel' }, placement: 'top-left' },
                        ],
                    },
                    {
                        ...coBase,
                        name: 'sire-ventas',
                        path: '/sire/sale',
                        ready: '.card',
                        routes: sireRoutes,
                        alt: 'SIRE Ventas con Año (1), Periodo (2), Enviar (3), el Ticket Actual con su Estado (4), Consultar (5), la comparación SUNAT y sistema con una diferencia en rojo (6) y Aceptar Propuesta (7)',
                        before: async (page) => {
                            await page.waitForTimeout(2000);
                            await page.locator('.el-form-item:has(label:text-is("Año")) .el-select input').first().click(); await page.waitForTimeout(500);
                            await optO(page, '2026 - Pendiente').click(); await page.waitForTimeout(500);
                            await page.locator('.el-form-item:has(label:text-is("Periodo")) .el-select input').first().click(); await page.waitForTimeout(500);
                            await optO(page, '202610').click(); await page.waitForTimeout(500);
                            await page.locator('button', { hasText: 'Enviar' }).first().click(); await page.waitForTimeout(1200);
                            await page.locator('button', { hasText: 'Consultar' }).first().click();
                            await page.locator('td', { hasText: 'PRO-5' }).first().waitFor({ timeout: 15000 }); await page.waitForTimeout(800);
                        },
                        crop: ['.card'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Año' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Enviar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Ticket Actual' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Consultar' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'tr.bg-danger' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Aceptar Propuesta' }, placement: 'top-left' },
                        ],
                    },
                ];
            })(),
            // Reportes: datos de octubre y noviembre de 2026; comisión de 3 % (Rosa) y 5 % (Vendedor), marcas en los abarrotes
            ...(() => {
                const RP_IMG = FACT_IMG('reportes');
                const ROWS_CSS = ' tbody tr:nth-child(n+6) { display: none !important; } .card { width: 1150px !important; max-width: 1150px !important; }';
                const WIDE_CSS = ' #styleSwitcher { display: none !important; } .card { width: 1750px !important; max-width: 1750px !important; } .table th, .table td { font-size: 12px !important; padding: 6px !important; }';
                const rpBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: RP_IMG, ready: '.page-header', css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; }' + ROWS_CSS };
                const optP = (page, t) => page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: t }).first();
                const showFilters = async (page) => { const b = page.locator('button', { hasText: 'Mostrar filtros' }).first(); if (await b.count()) { await b.click(); await page.waitForTimeout(800); } };
                const search = async (page) => { await page.locator('button', { hasText: /^\s*Buscar\s*$/ }).first().click(); await page.waitForTimeout(1000); await page.waitForFunction(() => !document.querySelector('button.is-loading'), null, { timeout: 60000 }); await page.waitForTimeout(1500); };
                return [
                    {
                        ...rpBase,
                        name: 'reportes-pantalla',
                        path: '/list-reports',
                        ready: 'h6.card-title',
                        alt: 'Pantalla Reportes con las tarjetas General (1), Compras (2), Ventas (3), Ventas/Comisiones (4), Pedidos (5) y Guias (6)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1300 }); await page.waitForTimeout(1500); },
                        css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; }',
                        crop: [{ tag: 'h6', text: 'General' }, { tag: 'a', text: 'Productos por agotarse' }, { tag: 'a', text: 'Cuentas pendientes' }],
                        markers: [
                            { n: 1, target: { tag: 'h6', text: 'General' }, placement: 'left' },
                            { n: 2, target: { tag: 'h6', text: 'Compras' }, placement: 'left' },
                            { n: 3, target: { tag: 'h6', text: 'Ventas' }, placement: 'left' },
                            { n: 4, target: { tag: 'h6', text: 'Ventas/Comisiones' }, placement: 'left' },
                            { n: 5, target: { tag: 'h6', text: 'Pedidos' }, placement: 'left' },
                            { n: 6, target: { tag: 'h6', text: 'Guias' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        css: rpBase.css + WIDE_CSS,
                        name: 'reporte-documentos',
                        path: '/reports/sales',
                        alt: 'Reporte Documentos con Mostrar columnas (1), Periodo (2), Sucursal (3), Tipo de documento (4), Clientes (5), Tipo de usuario (6), Buscar (7), Exportar PDF y Exportar Excel (8) y la tabla con sus totales (9)',
                        before: async (page) => { await page.waitForTimeout(2500); await showFilters(page); await search(page); },
                        crop: ['.page-header', 'tfoot'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Mostrar columnas' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Tipo de documento' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Clientes' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Tipo de usuario' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 8, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                            { n: 9, target: { tag: '*', text: 'Totales PEN' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'bandeja-descargas',
                        path: '/reports/download-tray',
                        alt: 'Bandeja de descargas con Ejecutar reportes pendientes (1), el Estado del reporte (2) y Descargar archivo (3)',
                        before: async (page) => { await page.waitForTimeout(2500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Ejecutar reportes pendientes' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Estado' } },
                            { n: 3, target: { tag: 'th', text: 'Descarga' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-consolidado',
                        path: '/reports/sales-consolidated',
                        alt: 'Consolidado de items con las fechas (1), Tipo documento (2), Cliente (3), Tipo de usuario (4), Buscar (5), Ver totales por producto (6) y la tabla por producto (7)',
                        before: async (page) => { await page.waitForTimeout(2500); await search(page); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fecha del' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo documento' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Tipo de usuario' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Ver totales por producto' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'th', text: 'Producto' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-marca',
                        path: '/reports/sales-by-brand',
                        alt: 'Ventas por marca con Periodo (1), Marca (2), Buscar (3), Exportar Excel y PDF (4) y las columnas Unidades Vendidas, Valor de venta y Utilidad generada (5)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        css: rpBase.css.replace('n+6', 'n+8'),
                        crop: ['.page-header', 'table'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Marca' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Exportar Excel' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', has: 'Unidades Vendidas' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        css: rpBase.css + WIDE_CSS,
                        name: 'reporte-estado-cuenta',
                        path: '/reports/state-account',
                        alt: 'Estado de cuenta de noviembre de 2026 con Periodo (1), Clientes con María Fernanda Salazar Ríos (2), Buscar (3) y la columna Por Pagar de cada comprobante (4)',
                        before: async (page) => {
                            await page.waitForTimeout(2500); await showFilters(page);
                            const c = page.locator('div:has(> label:text-is("Clientes")) .el-select input').first();
                            await c.click(); await c.fill('Salazar'); await page.waitForTimeout(2000);
                            await optP(page, 'María Fernanda Salazar').click(); await page.waitForTimeout(600);
                            await search(page);
                        },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Clientes' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Por Pagar' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-compras',
                        path: '/reports/purchases',
                        alt: 'Compras totales con Periodo (1), Proveedores (2), Buscar (3), Exportar PDF y Excel (4) y las compras del periodo con su Total (5)',
                        before: async (page) => { await page.waitForTimeout(2500); await showFilters(page); await search(page); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Periodo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Proveedores' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Total' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-utilidad-ventas',
                        path: '/reports/user-commissions',
                        alt: 'Utilidad ventas con cada vendedor (1), su Tipo comisión y Monto comisión (2), la Total utilidad (3) y el Total comisiones (4)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Vendedor' } },
                            { n: 2, target: { tag: 'th', text: 'Tipo comisión' } },
                            { n: 3, target: { tag: 'th', text: 'Total utilidad' } },
                            { n: 4, target: { tag: 'th', text: 'Total comisiones' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-guias',
                        path: '/reports/guides/general-items',
                        alt: 'Consulta de guías por producto con Clientes (1), Productos (2), Fecha de envio (3), Filtra por numeración (4), Buscar (5) y la guía con su Producto y Cantidad (6)',
                        before: async (page) => { await page.waitForTimeout(2500); await showFilters(page); await search(page); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Clientes' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Productos' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Fecha de envio' }, placement: 'left' },
                            { n: 4, target: { tag: '.el-checkbox', has: 'Filtra por numeración' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Producto' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-consistencia',
                        path: '/reports/consistency-documents',
                        alt: 'Consistencia de documentos con el Rango de fechas (1), Buscar (2), Mostrar columnas (3) y por cada serie el Número inicial y final (4) y los Faltantes (5)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: '.el-date-editor' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Buscar' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', has: 'Mostrar columnas' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', has: 'Número final' } },
                            { n: 5, target: { tag: 'th', text: 'Faltantes' } },
                        ],
                        maxWidth: 1100,
                    },
                    ...(() => {
                        // El demo no consulta a SUNAT: se simula su respuesta con las facturas FF01-230 a 237 del demo
                        const ST = { '01': 'REGISTRADO', '03': 'ENVIADO', '05': 'ACEPTADO', '11': 'ANULADO', '13': 'POR ANULAR' };
                        const rows = [
                            [230, '2026-11-04', 'Andean Imports LLC', 'US45891230', '05', '05', '1'],
                            [231, '2026-11-04', null, null, '05', '05', '1'],
                            [232, '2026-11-04', null, null, '03', '05', '1'],
                            [233, '2026-11-04', null, null, '05', '05', '1'],
                            [234, '2026-11-04', null, null, '13', '11', '2'],
                            [235, '2026-11-06', null, null, '01', '-', '0'],
                            [236, '2026-11-06', null, null, '05', '05', '1'],
                            [237, '2026-11-11', null, null, '05', '05', '1'],
                        ].map(([n, date, name, ruc, sys, sunat, code], i) => ({
                            id: 680 + i, soap_type_id: '02', soap_type_description: 'Producción', date_of_issue: date,
                            number: `FF01-${n}`, customer_name: name || 'Distribuidora El Progreso S.A.C.', customer_number: ruc || '20512345678',
                            state_type_id: sys, state_type_description: ST[sys], document_type_description: 'FACTURA ELECTRÓNICA', document_type_id: '01',
                            message: '', code, sunat_state_type_id: sunat, sunat_state_type_description: ST[sunat] || 'NO EXISTE',
                            cdr_in_system: sunat === '-' ? false : null,
                        }));
                        const results = rows.map((r) => {
                            // FF01-235 se emitió hace 7 días: con el plazo de envío de 4 días del demo pasa a Rechazado
                            const desc = r.code === '0' ? 'No existe en Sunat - plazo de envío caducado, se cambió a Rechazado'
                                : r.state_type_id !== r.sunat_state_type_id ? 'El estado del CPE fue actualizado' : 'Estado de sunat igual al del sistema';
                            const final = r.code === '0' ? '09' : r.sunat_state_type_id;
                            return { number_full: r.number, description: desc, updated: r.state_type_id !== r.sunat_state_type_id, initial_state: r.state_type_id, final_state: final };
                        });
                        const mockValidator = async (page) => {
                            await preloadTenantIcons(page);
                            await page.route('**/reports/validate-documents/records?*', (r) => r.fulfill({ json: { data: rows, meta: { current_page: 1, last_page: 1, per_page: '20', total: rows.length, from: 1, to: rows.length } } }));
                            await page.route('**/reports/validate-documents/regularize', (r) => r.fulfill({ json: { success: true, message: 'Estados regularizados correctamente', data: results } }));
                        };
                        const validate = async (page) => {
                            await page.locator('label', { hasText: 'Tipo comprobante' }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(2000);
                            const num = (t) => page.locator('div', { has: page.locator('label', { hasText: t }) }).last().locator('input').first();
                            await num('Número inicial').fill('230'); await num('Número final').fill('237');
                            await page.locator('button', { hasText: 'Validar documentos' }).click();
                            await page.locator('tbody tr', { hasText: 'FF01-235' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        };
                        const vBase = { ...rpBase, path: '/reports/validate-documents', routes: mockValidator, css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } .card { width: 1150px !important; max-width: 1150px !important; }' };
                        return [
                            {
                                ...vBase,
                                name: 'reporte-validador',
                                alt: 'Validador de documentos con Tipo comprobante y Serie (1), Número inicial y final (2), Validar documentos (3), Regularizar documentos (4), y por cada factura su Estado sistema (5) y su Estado Sunat (6)',
                                before: validate,
                                crop: ['.page-header', 'tbody'],
                                markers: [
                                    { n: 1, target: { tag: 'label', has: 'Tipo comprobante' }, placement: 'left' },
                                    { n: 2, target: { tag: 'label', has: 'Número inicial' }, placement: 'left' },
                                    { n: 3, target: { tag: 'button', has: 'Validar documentos' }, placement: 'top-left' },
                                    { n: 4, target: { tag: 'button', has: 'Regularizar documentos' }, placement: 'top-left' },
                                    { n: 5, target: { tag: 'th', text: 'Estado sistema' } },
                                    { n: 6, target: { tag: 'th', text: 'Estado Sunat' } },
                                ],
                                maxWidth: 1100,
                            },
                            {
                                ...vBase,
                                name: 'reporte-validador-resultado',
                                alt: 'Resultado de Regularizar documentos con el aviso Estados regularizados correctamente (1) y por cada factura su Descripción (2) y si su estado se actualizó (3)',
                                before: async (page) => {
                                    await validate(page);
                                    await page.locator('button', { hasText: 'Regularizar documentos' }).click(); await page.waitForTimeout(800);
                                    await page.locator('.el-message-box button', { hasText: 'Regularizar' }).click();
                                    await page.locator('.el-dialog', { hasText: 'Estados regularizados' }).waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                                    await page.addStyleTag({ content: 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }' });
                                },
                                crop: { tag: '.el-dialog', has: 'Estados regularizados' },
                                markers: [
                                    { n: 1, target: { tag: '.el-alert', has: 'Estados regularizados' }, placement: 'left' },
                                    { n: 2, target: { tag: 'th', text: 'Descripción' } },
                                    { n: 3, target: { tag: 'th', has: 'Estado actualizado' } },
                                ],
                                maxWidth: 1000,
                            },
                        ];
                    })(),
                    {
                        ...rpBase,
                        name: 'reporte-descarga-masiva',
                        path: '/reports/massive-downloads',
                        css: rpBase.css + ' .page-header, .card, .card-body { width: 1150px !important; max-width: 1150px !important; }',
                        alt: 'Descarga masiva con Fecha inicio y Fecha término (1), Tipo de documento (2), Serie (3), Tipo Exportado (4), Registros (5), Buscar (6), los documentos encontrados (7) y Exportar PDF (8)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const d = page.locator('div:has(> label:text-is("Fecha inicio")) input').first();
                            await d.click(); await d.fill('02/11/2026'); await d.press('Enter'); await page.mouse.click(5, 5);
                            await search(page);
                        },
                        crop: ['.page-header', { tag: 'label', text: 'Tipo Exportado' }, { tag: 'button', has: 'Exportar PDF' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Fecha inicio' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de documento' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Tipo Exportado' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Registros' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 7, target: { tag: '*', has: 'Se encontraron' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Exportar PDF' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-actividades',
                        path: '/system-activity-logs/generals',
                        css: rpBase.css + WIDE_CSS,
                        alt: 'Transacciones generales con Mostrar filtros (1), y cada inicio de sesión con su Fecha y Hora, Usuario y Transacción (2), la Ip (3) y el Dispositivo (4)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Transacción' } },
                            { n: 3, target: { tag: 'th', text: 'Ip' } },
                            { n: 4, target: { tag: 'th', text: 'Dispositivo' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rpBase,
                        name: 'reporte-analisis-comercial',
                        path: '/reports/commercial-analysis',
                        css: rpBase.css + WIDE_CSS,
                        alt: 'Análisis comercial con Tipo cliente en TODOS (1), Buscar (2) y por cliente la Primera compra, la Ultima compra, el Tiempo promedio (3) y Contactar el (4)',
                        before: async (page) => {
                            await page.waitForTimeout(2500); await showFilters(page);
                            await page.locator('div:has(> label:text-is("Tipo cliente")) .el-select input').first().click(); await page.waitForTimeout(500);
                            await optP(page, 'TODOS').click(); await page.waitForTimeout(500);
                            await search(page);
                        },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', text: 'Buscar' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Tiempo promedio' } },
                            { n: 4, target: { tag: 'th', text: 'Contactar el' } },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Tienda Virtual: 12 abarrotes publicados, pedido #091101 de Lucía Ramírez Torres (recojo en tienda, pago contra entrega)
            ...(() => {
                const TV_IMG = FACT_IMG('tienda-virtual');
                const CONF_CSS = ' .el-tab-ecommerce-config { width: 1150px !important; max-width: 1150px !important; }';
                const tvBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: TV_IMG, ready: '.card', css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; } .card { width: 1150px !important; max-width: 1150px !important; }' };
                const tab = async (page, t) => { await page.waitForTimeout(2500); await page.locator('*', { hasText: new RegExp('^\\s*' + t + '\\s*$') }).last().click(); await page.waitForTimeout(1500); };
                const SHOP = `http://andina.${HOST}:${process.env.DOCS_PORT || 8099}`;
                const fillCart = async (page) => {
                    for (const id of [6, 8]) {
                        await page.goto(`${SHOP}/ecommerce/item/${id}/x`); await page.waitForTimeout(2500);
                        await page.evaluate(() => { const el = [...document.querySelectorAll('button, a')].find((e) => e.textContent.trim() === 'Agregar a Carrito' && e.offsetParent); if (el) el.click(); });
                        await page.waitForTimeout(1500);
                    }
                    await page.goto(`${SHOP}/ecommerce/detail_cart`); await page.waitForTimeout(3500);
                };
                return [
                    {
                        ...tvBase,
                        ready: '.el-tab-ecommerce-config',
                        css: tvBase.css + CONF_CSS,
                        name: 'tv-informacion',
                        path: '/ecommerce/configuration',
                        alt: 'Configuración de la tienda con sus pestañas (1) y la Información de Contacto: Email (2), Teléfono (3), Horario de atención (4), Whatsapp (5) y Términos y Condiciones (6)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        crop: [{ tag: '*', text: 'Información de Contacto' }, { tag: '*', text: 'Otras configuraciones' }, { tag: 'label', text: 'Términos y Condiciones' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Apariencia' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Email' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Teléfono' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Horario de atención' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Whatsapp' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Términos y Condiciones' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        ready: '.el-tab-ecommerce-config',
                        css: tvBase.css + CONF_CSS,
                        name: 'tv-pasarelas',
                        path: '/ecommerce/configuration',
                        alt: 'Pasarelas de pago con Habilitar transferencia bancaria y la cuenta del BCP (1) y Habilitar pago contra entrega con su Título y Descripción (2)',
                        before: (page) => tab(page, 'Pasarelas de pago'),
                        crop: ['.el-tab-ecommerce-config'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Habilitar transferencia bancaria' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Habilitar pago contra entrega' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        ready: '.el-tab-ecommerce-config',
                        css: tvBase.css + CONF_CSS,
                        name: 'tv-zonas',
                        path: '/ecommerce/configuration',
                        alt: 'Zonas de delivery con las zonas Lima Centro y Lima Sur, su Precio y su Cobertura (1), el Mensaje sin cobertura (2) y Habilitar recojo en tienda con la Oficina Principal (3)',
                        before: (page) => tab(page, 'Zonas de delivery'),
                        crop: ['.el-tab-ecommerce-config'],
                        markers: [
                            { n: 1, target: { tag: 'th', has: 'Cobertura' }, placement: 'left' },
                            { n: 2, target: { tag: '*', has: 'Mensaje sin cobertura' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Habilitar recojo en tienda' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        name: 'tv-productos',
                        path: '/items_ecommerce',
                        alt: 'Productos Tienda Virtual con Buscar (1), el filtro Visibles u Ocultos (2), Mostrar todos los productos (3), la casilla Publicado (4) y las etiquetas de cada producto (5)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        css: tvBase.css + ' tbody tr:nth-child(n+7) { display: none !important; }',
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'input', within: '.card' }, placement: 'left' },
                            { n: 2, target: { tag: '.el-select', within: '.card' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Mostrar todos los productos' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', has: 'Publicado' } },
                            { n: 5, target: { tag: 'th', text: 'Tags' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        name: 'tv-tienda',
                        path: '/ecommerce',
                        ready: 'body',
                        css: '#systemAdsToolbar { display: none !important; }',
                        alt: 'Tienda virtual de Comercial Andina con los menús Categorías (1) y Marcas (2), el filtro por categorías Abarrotes, Bebidas, Conservas y galletas y Lácteos (3) y los productos (4)',
                        before: async (page) => { await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(3000); },
                        crop: [{ tag: 'header' }, { tag: '*', text: 'Coca Cola 1.5 L' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Categorías', within: 'header' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Marcas', within: 'header' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Filtrar por:' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Galleta Casino Menta 6 pq' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        name: 'tv-checkout',
                        path: '/ecommerce',
                        ready: 'body',
                        css: '#systemAdsToolbar { display: none !important; } header, .sticky-header { position: static !important; }',
                        alt: 'Finalizar compra con el carrito (1), los datos de contacto de la compra como invitado (2), el comprobante que se generará (3), Recojo en tienda con la sucursal (4), el método de pago (5), el resumen con el total (6) y Confirmar pedido (7)',
                        before: async (page) => {
                            await fillCart(page);
                            await page.getByText('comprar como invitado').first().click(); await page.waitForTimeout(2000);
                            await page.getByPlaceholder('Nombre completo o razón social').first().fill('Carmen Flores Quispe');
                            await page.locator('div:has(> label:has-text("Número de documento")) input').first().fill('44129876');
                            await page.locator('#guest_email').fill('carmen.flores@gmail.com');
                            await page.getByPlaceholder('Ej: 987 654 321').first().fill('956874123');
                            await page.waitForTimeout(800);
                            await page.locator('button:visible, label:visible, a:visible, div.btn:visible', { hasText: 'Recojo en tienda' }).first().click(); await page.waitForTimeout(1500);
                            await page.locator('label:visible, div:visible', { hasText: /^\s*Pago contra entrega\s*$/ }).last().click(); await page.waitForTimeout(1000);
                        },
                        crop: [{ tag: '*', text: 'Finalizar compra' }, { tag: '*', text: 'Transferencia bancaria' }, { tag: 'button', has: 'Confirmar pedido' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'TU CARRITO' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Nombres / Razón social' }, placement: 'left' },
                            { n: 3, target: { tag: '*', has: 'Comprobante: Boleta de venta' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Selecciona una sucursal' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'MÉTODO DE PAGO' }, placement: 'left' },
                            { n: 6, target: { tag: '*', text: 'Resumen' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Confirmar pedido' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        name: 'tv-pedidos',
                        path: '/orders',
                        alt: 'Pedidos con Gestionar estados (1), el pedido 091101 de Lucía Ramírez Torres (2), su Medio Pago (3), el Estado de pago, de envío y de pedido (4), el Código de seguimiento (5), el Documento BB01-451 (6) y Opciones (7)',
                        before: async (page) => { await page.waitForTimeout(3000); },
                        css: tvBase.css.replace('1150px', '1400px').replace('1150px', '1400px'),
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Gestionar estados' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: '# Pedido' } },
                            { n: 3, target: { tag: 'th', text: 'Medio Pago' } },
                            { n: 4, target: { tag: 'th', text: 'Estado de pago' } },
                            { n: 5, target: { tag: 'button', has: 'Código de se' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Documento' } },
                            { n: 7, target: { tag: 'th', text: 'Opciones' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tvBase,
                        name: 'tv-estados',
                        path: '/orders',
                        alt: 'Estados del pedido con los grupos de pago, envío y pedido (1), el nombre y el color del estado (2), las acciones automáticas del sistema (3) y Nuevo estado (4)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            await page.locator('button', { hasText: 'Gestionar estados' }).first().click(); await page.waitForTimeout(1500);
                            await page.locator('.el-dialog:visible').last().getByText('Pago completado').first().click(); await page.waitForTimeout(1200);
                        },
                        crop: ['.el-dialog__wrapper:not([style*="display: none"]) .el-dialog'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Estados de pago' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Nombre del estado' }, placement: 'left' },
                            { n: 3, target: { tag: '*', has: 'ACCIONES AUTOMÁTICAS' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Nuevo estado' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Restaurante: ambientes Salón y Terraza, usuarios Carlos (Mozo) y Sofía (Cocina/Bar), insumos y receta del Lomo saltado,
            // modificadores Cremas / Término de la carne / Bebida del menú, impresoras simuladas de BuhoPrinter y áreas Cocina y Bar
            ...(() => {
                const R_IMG = FACT_IMG('rubros/restaurante');
                const rBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: R_IMG, ready: '.card', css: DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; } .card { width: 1150px !important; max-width: 1150px !important; }' };
                const tab = async (page, t) => { await page.waitForTimeout(2500); await page.locator('.el-tabs__item', { hasText: t }).first().click(); await page.waitForTimeout(1500); };
                const editItem = async (page, name, t) => {
                    await page.locator('tbody tr', { hasText: name }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                    await page.locator('tbody tr', { hasText: name }).first().locator('button').first().click(); await page.waitForTimeout(2500);
                    await page.locator('.el-dialog:visible .el-tabs__item', { hasText: t }).first().click(); await page.waitForTimeout(2000);
                };
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                return [
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-ambientes',
                        path: '/restaurant/configuration',
                        alt: 'Pestaña Ambientes con los ambientes Delivery y Para Llevar (1), el ambiente Salón con el botón para cambiar su nombre (2), Habilitar ambiente (3), Cantidad de mesas (4) y Crear Nuevo Ambiente (5)',
                        before: async (page) => { await page.waitForTimeout(3500); },
                        crop: ['.el-tabs__header', { tag: 'button', has: 'Crear Ambiente' }],
                        markers: [
                            { n: 1, target: { tag: 'h4', has: 'Delivery' }, placement: 'left' },
                            { n: 2, target: { tag: 'h4', has: 'Salón' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Habilitar ambiente', within: '.el-tabs' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Cantidad de mesas', within: '.el-tabs' }, placement: 'left' },
                            { n: 5, target: { tag: 'h4', has: 'Crear Nuevo Ambiente' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-config-adicional',
                        path: '/restaurant/configuration',
                        alt: 'Configuración adicional con Habilitar botones en Comanda: Solo impresora, Solo pantalla en cocina e Impresora y pantalla (1), Permisos adicionales para mozos (2), Permisos adicionales para cajero (3) y Otros permisos generales (4)',
                        before: (page) => tab(page, 'Configuración adicional'),
                        crop: ['.el-tabs'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Habilitar botones en Comanda:' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Permisos adicionales para mozos:' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Permisos adicionales para cajero:' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Otros permisos generales:' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-usuarios',
                        path: '/restaurant/configuration',
                        alt: 'Pestaña Usuarios con Nuevo Usuario (1), la lista de usuarios con su Correo y su Rol (2), los Accesos de cada rol (3) y Editar (4)',
                        before: (page) => tab(page, 'Usuarios'),
                        crop: ['.el-tabs__header', { tag: 'tr', has: 'Vendedor' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo Usuario' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Rol' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Todos los menús' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Editar', within: 'tbody tr:first-child' } },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-usuario-nuevo',
                        path: '/restaurant/configuration',
                        alt: 'Ventana Nuevo Usuario con el Rol Mozo (1), el Nombre Carlos Huamán Rojas (2), el Pin (3) y Guardar (4)',
                        before: async (page) => {
                            await tab(page, 'Usuarios');
                            await page.locator('button', { hasText: 'Nuevo Usuario' }).click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('input').nth(1).fill('Carlos Huamán Rojas');
                            await d.locator('input').nth(2).fill('1234');
                            await d.locator('.el-dialog__title').first().click();
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Nuevo Usuario' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Rol', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Nombre', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Pin', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...rBase,
                        name: 'rest-acceso-mozo',
                        path: '/restaurant/list/items',
                        alt: 'Ventana Acceso a Mozo con la lista de usuarios con rol de restaurante (1) y el botón Generar enlace de cada uno (2)',
                        before: async (page) => {
                            await page.waitForTimeout(3000);
                            await page.evaluate(() => window.openMozoAccessModal()); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Acceso a Mozo' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Carlos Huamán Rojas', within: '.el-dialog' } },
                            { n: 2, target: { tag: 'button', has: 'Generar enlace', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...rBase,
                        name: 'rest-productos',
                        path: '/restaurant/list/items',
                        alt: 'Productos del restaurante con Carta digital (1), Importar y Nuevo (2), Mostrar todos los productos (3), el filtro Todos, Visibles, Ocultos o Con insumos (4), la casilla Publicado (5), el Stock General de cada plato (6) y Editar (7)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Lomo saltado' }).first().waitFor({ state: 'attached', timeout: 30000 });
                            await page.locator('.card .el-select').first().click(); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Visibles' }).first().click(); await page.waitForTimeout(5000);
                            await page.mouse.click(5, 5); await page.waitForTimeout(1000);
                        },
                        css: rBase.css + ' tbody tr:nth-child(n+7) { display: none !important; } .page-header { width: 1150px !important; max-width: 1150px !important; }',
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'a', has: 'Carta digital' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Importar' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', has: 'Mostrar todos los productos' }, placement: 'top-left' },
                            { n: 4, target: { tag: '.el-select', within: '.card' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', has: 'Publicado' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', has: 'Stock General' }, placement: 'top-left' },
                            { n: 7, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        name: 'rest-insumos',
                        path: '/restaurant/supplies',
                        alt: 'Gestión de Insumos con Nuevo e Importar (1), las columnas Costo, Unidad y Merma % (2), Stock y Stock Mínimo (3), el Estado Stock con Stock Bajo en el Limón (4) y Editar (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Limón' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', has: 'Merma' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', has: 'Stock Mínimo' }, placement: 'top-left' },
                            { n: 4, target: { tag: '*', text: 'Stock Bajo' }, placement: 'left' },
                            { n: 5, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        name: 'rest-insumo-nuevo',
                        path: '/restaurant/supplies',
                        alt: 'Ventana Nuevo Insumo con Nombre (1), Unidad (2), Costo (3), Merma % (4), Stock (5), Stock Mínimo (6) y Guardar (7)',
                        before: async (page) => {
                            await page.locator('tbody tr').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Nuevo' }).first().click(); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('input[placeholder="Nombre del insumo"]').fill('Ají amarillo');
                            await d.locator('.el-select').first().click(); await page.waitForTimeout(500);
                            await page.keyboard.type('KILO'); await page.waitForTimeout(600);
                            await page.locator('.el-select-dropdown__item:visible').first().click(); await page.waitForTimeout(400);
                            const nums = d.locator('.el-input-number input, input[type=number]');
                            const vals = ['9.50', '10', '3', '1'];
                            for (let i = 0; i < vals.length; i++) { await nums.nth(i).fill(vals[i]); }
                            await d.locator('.el-dialog__title').first().click();
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Nuevo Insumo' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Nombre', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Unidad', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Costo', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Merma %', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Stock', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Stock Mínimo', within: '.el-dialog' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...rBase,
                        name: 'rest-receta',
                        path: '/restaurant/list/items',
                        alt: 'Pestaña Insumos del Lomo saltado con Seleccionar Insumo y Cantidad (1), Agregar (2), la receta con la Cantidad y el Costo Unitario de cada insumo (3), Guardar Insumos (4) y el Costo de Producción Total con el Precio Sugerido (5)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 1700 }); await page.waitForTimeout(800);
                            await editItem(page, 'Lomo saltado', 'Insumos');
                            await page.addStyleTag({ content: ONLY_DIALOG + ' .el-dialog__footer { display: none !important; }' });
                        },
                        crop: { tag: '.el-dialog', has: 'Editar Producto' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Seleccionar Insumo', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', text: 'Agregar', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', has: 'Costo Unitario', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Guardar Insumos', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 5, target: { tag: '*', has: 'Costo de Producción Total', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...rBase,
                        name: 'rest-modificadores',
                        path: '/restaurant/modifier-groups',
                        alt: 'Modificadores con Nuevo (1), el nombre de cada grupo (2), el Tipo de selección (3), sus opciones con el precio o Gratis (4) y las Acciones para editar o eliminar (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Cremas' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Nombre' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Tipo' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Productos' }, placement: 'top-left' },
                            { n: 5, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        name: 'rest-modificador-form',
                        path: '/restaurant/modifier-groups',
                        alt: 'Ventana del grupo Bebida del menú con Nombre de Categoría (1), Tipo de Selección (2), Buscar Producto con la casilla Manual (3), Precio con la casilla Gratis (4), Añadir (5) y los Modificadores Agregados con Por defecto (6)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Bebida del menú' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.locator('tbody tr', { hasText: 'Bebida del menú' }).first().locator('button').first().click(); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Modificadores Agregados' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre de Categoría', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Tipo de Selección', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Buscar Producto', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Precio', within: '.el-dialog' } },
                            { n: 5, target: { tag: 'button', has: 'Añadir', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', has: 'Por defecto', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...rBase,
                        name: 'rest-producto-modificadores',
                        path: '/restaurant/list/items',
                        alt: 'Pestaña Modificadores del Lomo saltado con Grupos de Modificadores (1), Agregar Grupos (2) y los grupos asignados Cremas y Término de la carne con sus opciones (3)',
                        before: async (page) => { await editItem(page, 'Lomo saltado', 'Modificadores'); await page.addStyleTag({ content: ONLY_DIALOG }); },
                        crop: { tag: '.el-dialog', has: 'Editar Producto' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Grupos de Modificadores', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Agregar Grupos', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'td', text: 'Cremas', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-impresion',
                        path: '/restaurant/configuration',
                        alt: 'Pestaña Impresión con Impresora - Comanda (1), Impresora - Documents (2) e Impresora - Precuenta (3)',
                        before: (page) => tab(page, 'Impresión'),
                        crop: ['.el-tabs'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Impresora - Comanda' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Impresora - Documents' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Impresora - Precuenta' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        ready: '.el-tabs',
                        name: 'rest-areas',
                        path: '/restaurant/configuration',
                        alt: 'Pestaña Áreas de preparación con Permitir una impresora distinta por área (1), Impresora (2), Nombre del área (3), Guardar (4) y las áreas Cocina y Bar con su impresora (5)',
                        before: (page) => tab(page, 'Áreas de preparación'),
                        crop: ['.el-tabs__header', { tag: 'tr', has: 'EPSON TM-T20 Cocina' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Permitir una impresora distinta por área' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Impresora', within: '.el-tabs' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Nombre del área' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', text: 'Guardar', within: '.el-tabs' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', has: 'Nombre de Área' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...rBase,
                        name: 'rest-promociones',
                        path: '/restaurant/promotions',
                        alt: 'Promociones con Banners principales y su botón Nuevo (1) y Listado de Promociones (Hasta 4 imágenes) con su botón Nuevo (2)',
                        before: async (page) => { await page.waitForTimeout(3500); },
                        css: rBase.css + ' .page-header { width: 1150px !important; max-width: 1150px !important; }',
                        crop: ['.page-header', { tag: 'button', has: 'Nuevo' }, { tag: '*', text: 'Total 0' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Banners principales' }, placement: 'left' },
                            { n: 2, target: { tag: '*', has: 'Listado de Promociones' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Hoteles: pisos 1 y 2, categorías Simple / Matrimonial / Doble, tarifas Noche y Fin de semana, habitaciones 101-203;
            // 102 ocupada y pagada (NV01-5), 201 de Distribuidora El Progreso con consumos por pagar, 103 en limpieza (BB01-452), 203 en mantenimiento
            ...(() => {
                const H_IMG = FACT_IMG('rubros/hoteles');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const WIDE = NARROW + ' .page-header, .card { width: 1150px !important; max-width: 1150px !important; }';
                const hBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: H_IMG, ready: '.card', css: WIDE };
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const clickHeader = (page, t) => page.evaluate((t) => [...document.querySelectorAll('.page-header button')].find((b) => b.textContent.includes(t)).click(), t);
                const pick = async (page, scope, label, value) => {
                    await scope.locator('label', { hasText: label }).first().locator('xpath=..').locator('.el-select').first().click(); await page.waitForTimeout(600);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: value }).first().click(); await page.waitForTimeout(600);
                };
                return [
                    {
                        ...hBase,
                        name: 'hot-categorias',
                        path: '/hotels/categories',
                        alt: 'Registro de categorías con Nuevo (1), las categorías Simple, Matrimonial y Doble (2), si son Visibles (3) y los botones para editar o eliminar (4)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Matrimonial' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Nombre' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'td', text: 'Si' }, placement: 'left' },
                            { n: 4, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...hBase,
                        name: 'hot-habitacion-nueva',
                        path: '/hotels/rooms',
                        alt: 'Ventana Crear habitación con Nombre de la habitación (1), Categoría (2), Ubicación (3), Detalles (4), Mostrar habitación (5) y Guardar (6)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: '101' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await clickHeader(page, 'Nuevo'); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('label', { hasText: 'Nombre de la habitación' }).first().locator('xpath=..').locator('input').fill('204');
                            await pick(page, d, 'Categoría', 'Matrimonial');
                            await pick(page, d, 'Ubicación', 'Piso 2');
                            await d.locator('textarea').fill('Cama de 2 plazas, baño privado, TV y wifi');
                            await d.locator('.el-dialog__title').first().click();
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Crear habitación' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre de la habitación', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Categoría', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Ubicación', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Detalles', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Mostrar habitación', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...hBase,
                        name: 'hot-habitaciones',
                        path: '/hotels/rooms',
                        alt: 'Registro de habitaciones con Nuevo (1), Mostrar filtros (2), la habitación con su Categoría y Ubicación (3), el botón Tarifas (4), el Estado (5) y el botón Mantenimiento (6)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: '203' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Habitación' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Tarifas' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'button', has: 'Mantenimiento' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...hBase,
                        name: 'hot-tarifas-habitacion',
                        path: '/hotels/rooms',
                        alt: 'Tarifas de la habitación 102 con las tarifas Noche a 120.00 y Fin de semana a 140.00 (1) y Agregar tarifa (2)',
                        before: async (page) => {
                            const row = page.locator('tbody tr').filter({ has: page.locator('td', { hasText: /^\s*102\s*$/ }) }).first();
                            await row.waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await row.locator('td').nth(5).locator('button').first().click(); await page.locator('.el-dialog:visible td', { hasText: '140' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'TARIFAS DE LA HABITACIÓN' },
                        markers: [
                            { n: 1, target: { tag: 'th', has: 'Tarifa', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Agregar tarifa', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...hBase,
                        css: NARROW,
                        name: 'hot-recepcion',
                        path: '/hotels/reception',
                        alt: 'Vista general recepción con los filtros Ubicación, Buscar habitación y Estado (1), la habitación 101 Disponible (2), la 102 ocupada por María Fernanda Salazar Ríos con su salida y Modificar (3), Agregar productos y Check-out (4), la 103 en limpieza con Finalizar limpieza (5), la 203 En mantenimiento (6) y Exportar (7)',
                        ready: '.page-header',
                        before: async (page) => { await page.getByText('Finalizar limpieza').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', { tag: '*', text: 'En mantenimiento:' }, { tag: '*', has: 'módulo Habitaciones' }],
                        markers: [
                            { n: 1, target: 'input[placeholder="Buscar habitación"]', placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Disponible' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'button', has: 'Modificar' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Check-out' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'button', has: 'Finalizar limpieza' }, placement: 'top-left' },
                            { n: 6, target: { tag: '*', text: 'En mantenimiento:' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Exportar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...hBase,
                        css: NARROW,
                        name: 'hot-checkin',
                        path: '/hotels/reception/6/rent',
                        ready: '.page-header',
                        alt: 'Check-in de la habitación 101 con la Tarifa Noche (1), el Cliente María Fernanda Salazar Ríos (2), Huéspedes Registrados (3), la Hora de entrada (4), la Fecha de salida (5), el Precio y las Cant. noches con el Total a pagar (6), el Estado de pago con su Serie, Método de pago y Destino (7) y Guardar y registrar Check-in (8)',
                        before: async (page) => {
                            await page.getByText('Tarifas disponibles').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2000);
                            await pick(page, page, 'Tarifa', 'Noche');
                            const inp = page.locator('input[placeholder*="Escriba el nombre"]');
                            await inp.click(); await inp.type('45871236', { delay: 60 }); await page.waitForTimeout(3000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'María Fernanda' }).first().click(); await page.waitForTimeout(2000);
                            const n = page.locator('label', { hasText: 'Cant. noches' }).first().locator('xpath=..').locator('input').first();
                            await n.fill('2'); await n.press('Tab'); await page.waitForTimeout(1000);
                            await page.mouse.click(5, 5); await page.waitForTimeout(500);
                        },
                        crop: [{ tag: '*', text: 'Entrada' }, { tag: 'button', has: 'Guardar y registrar Check-in' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tarifa' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Huéspedes Registrados' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'label', text: 'Hora de entrada' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Fecha de salida' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Precio' }, placement: 'left' },
                            { n: 7, target: { tag: 'label', text: 'Estado de pago' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Guardar y registrar Check-in' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...hBase,
                        css: NARROW,
                        name: 'hot-consumos',
                        path: '/hotels/reception/2/rent/products',
                        ready: '.page-header',
                        alt: 'Agregar productos de la habitación 201 con Agregar Producto (1), los productos Agua San Luis 625 ml e Inca Kola 500 ml con su cantidad e importe (2), el Estado del pago Cargar a habitación (3) y la Serie (4)',
                        before: async (page) => { await page.getByText('Agua San Luis').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', { tag: 'button', has: 'Cancelar' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Agregar Producto' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Producto' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado del pago' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...hBase,
                        css: NARROW,
                        name: 'hot-checkout',
                        path: '/hotels/reception/2/rent/checkout',
                        ready: '.page-header',
                        alt: 'Salida de la habitación 201 con el cliente y las fechas de Check-IN y Check-OUT (1), el alojamiento con la Tarifa por día, las noches y el Cargo por salir tarde (2), el Servicio a la habitación con cargo pendiente (3), lo Pagado y lo que Debe (4), el Tipo comprobante y la Serie (5), el Registro de pagos pendientes (6) y Guardar y Generar Comprobante (7)',
                        before: async (page) => { await page.getByText('Registro de pagos pendientes').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2000); },
                        crop: [{ tag: '*', text: 'Salida' }, { tag: 'button', has: 'Guardar y Generar Comprobante' }, { tag: 'label', text: 'Fecha de vencimiento' }, { tag: '*', text: '365.50' }, { tag: '*', text: '[+ Agregar]' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: '*', has: 'Alojamiento: Tarifas y Cargos Adicionales' }, placement: 'left' },
                            { n: 3, target: { tag: '*', has: 'Servicio a la habitación (Cargo Pendiente)' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Debe' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 6, target: { tag: '*', has: 'Registro de pagos pendientes' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar y Generar Comprobante' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Farmacia: giro activo con código de establecimiento 0045821; Paracetamol, Ibuprofeno y Amoxicilina enlazados con el catálogo DIGEMID
            // El giro Farmacia queda apagado en el demo para no alterar las capturas de Productos: actívalo en Giro de negocio antes de capturar y apágalo después
            ...(() => {
                const F_IMG = FACT_IMG('rubros/farmacia');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const fBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: F_IMG, ready: '.page-header', css: NARROW + ' .page-header, .card { width: 1150px !important; max-width: 1150px !important; }' };
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const waitList = (page) => page.locator('tbody tr', { hasText: 'Paracetamol' }).first().waitFor({ timeout: 30000 });
                const menu = async (page, btn, item) => {
                    await page.locator('.page-header button', { hasText: btn }).first().click(); await page.waitForTimeout(800);
                    await page.locator('.dropdown-menu.show .dropdown-item', { hasText: item }).first().click(); await page.waitForTimeout(1500);
                };
                return [
                    {
                        ...fBase,
                        name: 'far-giro',
                        path: '/bussiness_turns',
                        css: NARROW,
                        alt: 'Pestaña Farmacia de Giros de negocio con el interruptor para activar el giro (1), el Código de observación DIGEMID 0045821 (2) y Guardar (3)',
                        before: async (page) => { await page.waitForTimeout(2500); await page.locator('.el-tabs__item', { hasText: 'Farmacia' }).first().click(); await page.waitForTimeout(2000); },
                        crop: ['.el-tabs'],
                        markers: [
                            { n: 1, target: '.el-tab-pane:not([style*="display: none"]) .el-switch', placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Código de observación DIGEMID' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Guardar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'far-producto',
                        path: '/digemid',
                        alt: 'Ficha del producto Paracetamol 500 mg x 100 tab con la Línea de producto (1), el Registro Sanitario EN-03271 (2) y el Código DIGEMID 04312 (3)',
                        before: async (page) => {
                            await waitList(page); await page.waitForTimeout(1000);
                            await page.locator('tbody tr', { hasText: 'Paracetamol' }).first().locator('button', { hasText: 'Editar' }).first().click(); await page.waitForTimeout(3000);
                            await page.locator('.el-dialog:visible .el-tabs__item', { hasText: 'General' }).first().click(); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG + ' .el-dialog__footer { visibility: hidden !important; }' });
                        },
                        crop: [{ tag: '.el-dialog__header', has: 'Editar Producto' }, { tag: '.form-group', has: 'Código DIGEMID', within: '.el-dialog' }, { tag: 'label', has: 'Registro Sanitario', within: '.el-dialog' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Línea de producto', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Registro Sanitario', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Código DIGEMID', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...fBase,
                        name: 'far-importar',
                        path: '/digemid',
                        alt: 'Ventana Selección de productos DIGEMID con Seleccione un archivo (xlsx) (1), Obtener un ejemplo de catalogo para DIGEMID (2) y Procesar (3)',
                        before: async (page) => {
                            await waitList(page); await page.waitForTimeout(800);
                            await menu(page, 'Importar', 'DIGEMID');
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Selección de productos DIGEMID' },
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Seleccione un archivo', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 2, target: { tag: '*', text: 'Obtener un ejemplo de catalogo para DIGEMID', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Procesar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...fBase,
                        name: 'far-productos',
                        path: '/digemid',
                        alt: 'Productos DIGEMID con Exportar, Importar y Nuevo (1), el registro sanitario R.S. y el código DIGEMID (2), el nombre oficial y el Laboratorio del catálogo (3), la casilla Exportable (4) y el precio de venta (5)',
                        before: async (page) => { await waitList(page); await page.waitForTimeout(1000); },
                        css: fBase.css + ' tbody td:last-child .btn:not(:first-child) { display: none !important; }',
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Exportar' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'R.S.' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Nom. DIGEMID' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Exportable' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'P.Unitario (Venta)' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...fBase,
                        name: 'far-exportar',
                        path: '/digemid',
                        alt: 'Ventana Excel DIGEMID con el aviso Se generará un excel para importarlo en DIGEMID (1) y Procesar (2)',
                        before: async (page) => {
                            await waitList(page); await page.waitForTimeout(800);
                            await menu(page, 'Exportar', 'DIGEMID');
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Excel DIGEMID' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Se generará un excel para importarlo en DIGEMID', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Procesar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                ];
            })(),
            // Trámite documentario: etapas con color, requisitos, tipos Constitución de empresa (S/ 350) y Licencia de funcionamiento (S/ 180);
            // expedientes EXP-2026-014 (El Progreso, en Validación), EXP-2026-015 (María Fernanda, Observados), EXP-2026-016 (finalizado) y EXP-2026-012 (archivado)
            ...(() => {
                const T_IMG = FACT_IMG('rubros/tramite-documentario');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const tBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: T_IMG, ready: '.page-header', css: NARROW + ' .page-header, .card { width: 1150px !important; max-width: 1150px !important; }' };
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const clickHeader = (page, t) => page.evaluate((t) => [...document.querySelectorAll('.page-header button, .page-header a')].find((b) => b.textContent.includes(t)).click(), t);
                return [
                    {
                        ...tBase,
                        name: 'td-etapas',
                        path: '/documentary-procedure/offices',
                        alt: 'Registro de etapas con Nuevo (1), Filtrar por nombre (2), las etapas Caja, Procesos, Seguimiento y Validación (3) y Editar (4)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Validación' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: 'input[placeholder="Filtrar por nombre"]', placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Etapa' }, placement: 'top-left' },
                            { n: 4, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tBase,
                        name: 'td-tipo-tramite',
                        path: '/documentary-procedure/processes',
                        alt: 'Ventana Crear trámite con Nombre del trámite (1), Descripción del trámite (2), Precio (3), Activo (4) y la pestaña Requisitos (5)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Constitución' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await clickHeader(page, 'Nuevo'); await page.waitForTimeout(1500);
                            const d = page.locator('.el-dialog:visible').last();
                            await d.locator('label', { hasText: 'Nombre del trámite' }).first().locator('xpath=..').locator('input').fill('Constitución de empresa');
                            await d.locator('label', { hasText: 'Descripción del trámite' }).first().locator('xpath=..').locator('input, textarea').first().fill('Constitución de S.A.C. o E.I.R.L. ante notaría y SUNARP');
                            await d.locator('label', { hasText: 'Precio' }).first().locator('xpath=..').locator('input').first().fill('350');
                            await d.locator('.el-dialog__title').first().click();
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Nombre del trámite' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre del trámite', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Descripción del trámite', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Precio', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Activo', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: '.el-tabs__item', has: 'Requisitos', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...tBase,
                        name: 'td-tramite',
                        path: '/documentary-procedure/files_simplify/edit/1',
                        alt: 'Expediente EXP-2026-014 con el Cliente Distribuidora El Progreso S.A.C. (1), el Tipo de tramite Constitución de empresa (2), el Código de expediente (3), la Fecha y Hora de registro (4), las etapas Caja, Procesos y Validación con su plazo, su Fecha Concluida y su Estado (5), Agregar Etapa (6) y Guardar (7)',
                        css: NARROW + ' .card { width: 1400px !important; max-width: 1400px !important; } th:nth-child(3), td:nth-child(3), th:nth-child(n+8), td:nth-child(n+8) { display: none !important; }',
                        before: async (page) => { await page.getByText('SEG-0003').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', { tag: 'button', has: 'Guardar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Tipo de tramite' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Código de expediente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Fecha de registro' }, placement: 'left' },
                            { n: 5, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 6, target: { tag: '*', text: 'Agregar Etapa' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...tBase,
                        name: 'td-etapa',
                        path: '/documentary-procedure/files_simplify/edit/1',
                        alt: 'Ventana Editar Etapa de SEG-0003 con Número de seguimiento (1), Etapa (2), Fecha cuando se toma la etapa (3), Dias que toma el etapa (4), Fecha de finalizacion (5), Estado de etapa (6), Responsable (7), Observaciones (8) y Calculo por dias Hábiles (9)',
                        before: async (page) => {
                            await page.getByText('SEG-0003').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await page.locator('tbody tr', { hasText: 'SEG-0003' }).first().locator('.el-dropdown').first().click(); await page.waitForTimeout(700);
                            await page.locator('.el-dropdown-menu__item:visible', { hasText: 'Editar/Ver' }).first().click(); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Número de seguimiento' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Número de seguimiento', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Etapa *', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Fecha cuando se toma la etapa', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Dias que toma el etapa', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Fecha de finalizacion', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Estado de etapa', within: '.el-dialog' }, placement: 'left' },
                            { n: 7, target: { tag: 'label', has: 'Responsable', within: '.el-dialog' }, placement: 'left' },
                            { n: 8, target: { tag: 'label', has: 'Observaciones', within: '.el-dialog' }, placement: 'left' },
                            { n: 9, target: { tag: '*', text: 'Calculo por dias Hábiles', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...tBase,
                        name: 'td-tramites',
                        path: '/documentary-procedure/files_simplify',
                        alt: 'Trámites con Mostrar filtros y el filtro de fecha Este año (1), Buscar (2), Exporta Excel y Exportar PDF (3), el expediente con su Trámite y Cliente (4), la Etapa y su Status de Etapa (5), la Fecha de fin con los días que faltan (6) y el menú de opciones (7)',
                        css: NARROW,
                        before: async (page) => {
                            await page.waitForTimeout(3500);
                            await page.locator('button', { hasText: 'Mostrar filtros' }).click(); await page.waitForTimeout(1000);
                            await page.evaluate(() => [...document.querySelectorAll('input')].find((i) => i.value === 'Hoy').click()); await page.waitForTimeout(700);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Este año' }).first().click(); await page.waitForTimeout(800);
                            await page.locator('button', { hasText: 'Buscar' }).first().click();
                            await page.getByText('EXP-2026-014').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                        },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Ocultar filtros' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Buscar' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Exporta Excel' }, placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Numero de expediente' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Etapa' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Fecha de fin' }, placement: 'top-left' },
                            { n: 7, target: 'tbody tr:first-child td:last-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Configuración y más: Sucursales y series (Oficina Principal 0000 con sus series en uso; Tienda Ate 0002 con BB02 y NV02)
            ...(() => {
                const CF_IMG = FACT_IMG('configuracion');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const cBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CF_IMG, ready: '.page-header', css: NARROW };
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const openNewUser = async (page, tab) => {
                    await page.setViewportSize({ width: 1280, height: 2000 });
                    await page.locator('tbody tr').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                    await page.evaluate(() => [...document.querySelectorAll('.page-header button')].find((b) => b.textContent.includes('Nuevo')).click());
                    const d = page.locator('.el-dialog:visible').last();
                    await d.locator('.el-tabs__item').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                    const field = (label) => d.locator('.form-group, .el-form-item', { has: page.locator('label', { hasText: label }) }).first();
                    await field('Nombre').locator('input').fill('Ana Flores Ramos');
                    await field('Correo electrónico').locator('input').fill('ana@comercialandina.example');
                    await field('Pin').locator('input').fill('4821');
                    await field('Contraseña').locator('input').first().fill('Ana2026*');
                    await field('Confirmar Contraseña').locator('input').fill('Ana2026*');
                    await field('Sucursal').locator('.el-select').click(); await page.waitForTimeout(500);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Tienda Ate' }).last().click(); await page.waitForTimeout(1200);
                    await field('Perfil').locator('.el-select').click(); await page.waitForTimeout(500);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Vendedor' }).last().click(); await page.waitForTimeout(600);
                    if (tab) { await d.locator('.el-tabs__item', { hasText: tab }).first().click(); await page.waitForTimeout(1200); }
                    return { d, field };
                };
                const DIALOG_FULL = ONLY_DIALOG + ' .el-dialog__wrapper { overflow: visible !important; } .el-dialog__body, .el-dialog .el-tabs__content { max-height: none !important; overflow: visible !important; }';
                const stubPosts = (page) => page.route('**/*', (route) => (route.request().method() === 'POST'
                    ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, message: '' }) })
                    : route.continue()));
                const AV_IMG = FACT_IMG('configuracion/avanzado');
                const rowBtn = (page, row, i) => page.locator('tbody tr', { hasText: row }).first().locator('button').nth(i);
                return [
                    {
                        ...cBase,
                        name: 'cfg-sucursales',
                        path: '/establishments',
                        alt: 'Sucursales con Nuevo (1), las sucursales Oficina Principal y Tienda Ate con su Código (2), el botón Series (3), Editar (4) y Eliminar (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Tienda Ate' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Código' }, placement: 'top-left' },
                            { n: 3, target: 'tbody tr:nth-child(2) td:nth-child(3) button', placement: 'left' },
                            { n: 4, target: 'tbody tr:nth-child(2) td:last-child button:first-child', placement: 'top-left' },
                            { n: 5, target: 'tbody tr:nth-child(2) td:last-child button:last-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-sucursal',
                        path: '/establishments',
                        alt: 'Ventana Editar Sucursal de Tienda Ate con Descripción (1), Código Domicilio Fiscal 0002 (2), Departamento, Provincia y Distrito (3), Dirección Fiscal (4), Teléfono (5), Cliente por defecto (6), Logo de la sucursal (7), Sujeto al IGV - Ley 31556 (8) y Guardar (9)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1500 });
                            await page.locator('tbody tr', { hasText: 'Tienda Ate' }).first().waitFor({ timeout: 30000 });
                            await rowBtn(page, 'Tienda Ate', 1).click();
                            await page.locator('.el-dialog:visible input').first().waitFor();
                            await page.waitForFunction(() => [...document.querySelectorAll('.el-dialog input')].some((i) => i.value === 'Tienda Ate'), null, { timeout: 30000 });
                            await page.waitForTimeout(1500);
                            await page.addStyleTag({ content: ONLY_DIALOG + ' .el-dialog__body, .el-dialog .el-tabs__content, .el-dialog form { max-height: none !important; overflow: visible !important; }' });
                        },
                        crop: { tag: '.el-dialog', has: 'Editar Sucursal' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Descripción' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Código Domicilio Fiscal' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Departamento' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Dirección Fiscal' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Teléfono' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Cliente por defecto' }, placement: 'left' },
                            { n: 7, target: { tag: 'label', text: 'Logo de la sucursal' }, placement: 'left' },
                            { n: 8, target: { tag: 'label', text: 'Sujeto al IGV - Ley 31556' }, placement: 'left' },
                            { n: 9, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-series',
                        path: '/establishments',
                        alt: 'Ventana Series de Tienda Ate con los filtros por categoría (1), las series BB02 y NV02 con su Correlativo (2) y Eliminar (3), y la fila nueva con el Tipo de documento Factura electrónica (4), el modo Auto con la serie FF02 (5), la emisión Normal o Contingencia (6), el Correlativo (7) y el botón para guardarla (8)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Tienda Ate' }).first().waitFor({ timeout: 30000 });
                            await page.locator('tbody tr', { hasText: 'Tienda Ate' }).first().locator('button', { hasText: 'Series' }).click();
                            await page.locator('.el-dialog__wrapper:visible tbody tr', { hasText: 'BB02' }).waitFor({ timeout: 30000 });
                            await page.locator('.el-dialog__wrapper:visible button', { hasText: 'Nuevo' }).click();
                            await page.waitForFunction(() => [...document.querySelectorAll('.el-dialog input')].some((i) => (i.placeholder || '').startsWith('FF') || i.value.startsWith('FF')), null, { timeout: 30000 });
                            await page.waitForTimeout(1000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Tienda Ate' },
                        markers: [
                            { n: 1, target: '.el-dialog .series-filters', placement: 'left' },
                            { n: 2, target: '.el-dialog thead th:nth-child(4)', placement: 'top-left' },
                            { n: 3, target: '.el-dialog tbody tr:first-child td:last-child button', placement: 'left' },
                            { n: 4, target: '.el-dialog .el-select', placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Auto' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'label', text: 'Normal' }, placement: 'left' },
                            { n: 7, target: '.el-dialog .col-3.text-end', placement: 'left' },
                            { n: 8, target: '.el-dialog button.btn-primary.btn-xs', placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...cBase,
                        name: 'cfg-usuarios',
                        path: '/users',
                        alt: 'Usuarios con Nuevo (1), Mostrar columnas (2), las columnas Perfil (3) y Sucursal (4), el estado del Bot (5) y el menú de opciones de cada usuario (6)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Sofía Torres Vega' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Mostrar columnas' }, placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Perfil' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Sucursal' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Bot' }, placement: 'top-left' },
                            { n: 6, target: 'tbody tr:nth-child(2) td:last-child button', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-usuario',
                        path: '/users',
                        alt: 'Ventana Nuevo Usuario con la pestaña Datos de Usuario: Nombre Ana Flores Ramos (1), Correo electrónico (2), Pin (3), Sucursal Tienda Ate (4), Contraseña y Confirmar Contraseña (5), Perfil Vendedor (6) y Guardar (7)',
                        before: async (page) => { await openNewUser(page); await page.addStyleTag({ content: DIALOG_FULL }); },
                        crop: { tag: '.el-dialog', has: 'Nuevo Usuario' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Correo electrónico' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Pin' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Contraseña' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Perfil' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-usuario-permisos',
                        path: '/users',
                        alt: 'Pestaña Permisos con Seleccionar todo (1), los módulos Ventas y Clientes marcados (2), Permisos App (3), Otros Permisos con Recrear documentos y Editar precios de productos (4), y los permisos de Pagos (5) y Compras (6)',
                        before: async (page) => {
                            const { d } = await openNewUser(page, 'Permisos');
                            for (const m of ['Ventas', 'Clientes']) {
                                await d.locator('.el-tree-node__content', { has: page.locator('.el-tree-node__label', { hasText: new RegExp(`^${m}$`) }) }).first().locator('.el-checkbox').click();
                                await page.waitForTimeout(300);
                            }
                            await page.addStyleTag({ content: DIALOG_FULL });
                        },
                        crop: { tag: '.el-dialog', has: 'Nuevo Usuario' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Seleccionar todo' }, placement: 'left' },
                            { n: 2, target: { tag: '.el-tree-node__label', text: 'Ventas' }, placement: 'left', dx: -36 },
                            { n: 3, target: { tag: 'label', has: 'Permisos App' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Otros Permisos' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Pagos' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', has: 'Compras' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-usuario-documentos',
                        path: '/users',
                        alt: 'Pestaña Config. Documentos con ¿Múltiples tipos de documento por defecto? en No (1), el Documento Boleta de venta electrónica (2) y la Serie BB02 (3)',
                        before: async (page) => {
                            const { d, field } = await openNewUser(page, 'Config. Documentos');
                            await field('Documento').locator('.el-select').click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'BOLETA' }).last().click(); await page.waitForTimeout(1000);
                            await field('Serie').locator('.el-select').click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'BB02' }).last().click(); await page.waitForTimeout(600);
                            await page.addStyleTag({ content: DIALOG_FULL });
                        },
                        crop: { tag: '.el-dialog', has: 'Nuevo Usuario' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Múltiples tipos de documento' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Documento' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    // Empresa: correo, link de pago (links demo: El Progreso S/ 750 por FF01-236 y Clientes varios S/ 200) y WhatsApp.
                    // Los POST se responden en el navegador para no guardar nada al encender opciones.
                    {
                        ...cBase,
                        name: 'cfg-correo',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/advanced?tab=mail',
                        alt: 'Pestaña Correo de Configuración avanzada con Dirección del host de correo smtp.gmail.com (1), Puerto 465 (2), Encriptación SSL (3), Nombre de usuario de correo (4), Contraseña (5), Hacer prueba (6) y Guardar configuración (7)',
                        before: async (page) => {
                            await stubPosts(page);
                            await page.locator('#smtp_host').waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            await page.locator('#smtp_host').fill('smtp.gmail.com');
                            await page.locator('#smtp_port').fill('465');
                            await page.locator('#smtp_encryption').click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'SSL' }).last().click(); await page.waitForTimeout(400);
                            await page.locator('#smtp_user').fill('ventas@comercialandina.pe');
                            await page.locator('#smtp_password').fill('clave-de-aplicacion');
                            await page.waitForTimeout(600);
                        },
                        crop: [{ tag: '.card-body', has: 'Datos del servidor de correo saliente' }, { tag: '.card-body', has: 'Datos de autenticación' }, { tag: '.card-body', has: 'Acciones de configuración' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Dirección del host de correo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Puerto del host de correo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Encriptación de correo' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Nombre de usuario de correo' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Contraseña del usuario de correo' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Hacer prueba' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar configuración' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-links',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/payment-links',
                        alt: 'Links de pago con Nuevo (1), los links de Clientes - Varios por 200.00 y de Distribuidora El Progreso S.A.C. por 750.00 con su Estado Pendiente (2), el botón Copiar (3), el Total (4) y el menú de opciones (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Progreso' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 3, target: 'tbody tr:nth-child(2) td:nth-child(5) button', placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Total' }, placement: 'top-left' },
                            { n: 5, target: 'tbody tr:nth-child(2) td:last-child button', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-link-nuevo',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/payment-links',
                        alt: 'Ventana Nuevo link de pago con Agregar cliente (1) y Agregar comprobantes (2) activados, el Cliente Distribuidora El Progreso S.A.C. (3), la Factura con Agregar (4), la factura FF01-236 con su Pendiente y su Monto a pagar 750.00 (5), el Total a cobrar (6) y Guardar (7)',
                        before: async (page) => {
                            await stubPosts(page);
                            await page.locator('tbody tr').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.evaluate(() => [...document.querySelectorAll('.page-header button, .page-header a')].find((b) => b.textContent.includes('Nuevo')).click());
                            const d = page.locator('.el-dialog:visible').last(); await d.locator('.el-switch').first().waitFor(); await page.waitForTimeout(800);
                            await d.locator('.el-switch').nth(0).click(); await page.waitForTimeout(500);
                            await d.locator('.el-switch').nth(1).click(); await page.waitForTimeout(500);
                            const cs = d.locator('input[placeholder*="nombre o número de documento"]'); await cs.click(); await cs.type('Progreso', { delay: 60 }); await page.waitForTimeout(2500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Progreso' }).first().click(); await page.waitForTimeout(1000);
                            const ds = d.locator('input[placeholder*="serie o el número"]'); await ds.click(); await ds.type('236', { delay: 60 }); await page.waitForTimeout(2500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: '236' }).first().click(); await page.waitForTimeout(600);
                            await d.locator('button', { hasText: 'Agregar' }).click(); await page.waitForTimeout(1500);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'link de pago' },
                        markers: [
                            { n: 1, target: { tag: '.pl-toggle__title', text: 'Agregar cliente' }, placement: 'left' },
                            { n: 2, target: { tag: '.pl-toggle__title', text: 'Agregar comprobantes' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Factura' }, placement: 'left' },
                            { n: 5, target: '.pl-docs__table th.pl-docs__col-input', placement: 'top-left' },
                            { n: 6, target: '.pl-total__label', placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-wa-envio',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/whatsapp-bot/configuration',
                        alt: 'Pestaña Envío de comprobantes con Habilitar QR Api en Sí (1), los Mensajes de WhatsApp del ciclo actual (2), el Formato del PDF enviado (3), Usar el mismo número del bot (4), el Nombre de la instancia (5) y Conectar (6)',
                        before: async (page) => {
                            await stubPosts(page);
                            const sw = page.locator('.form-group, div', { has: page.locator('label', { hasText: 'Habilitar QR Api' }) }).locator('.el-switch').first();
                            await sw.waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await sw.click(); await page.waitForTimeout(2500);
                        },
                        crop: { tag: '.card', has: 'Envío de mensajes a través de QR Api' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Habilitar QR Api' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Mensajes de WhatsApp' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Formato del PDF enviado' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Usar el mismo número del bot' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Nombre de la instancia' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Conectar' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-wa-bot',
                        docImgDir: FACT_IMG('configuracion/empresa'),
                        path: '/whatsapp-bot/configuration',
                        alt: 'Pestaña Bot conversacional con Bot activo (1), Usar el mismo número de QR Api (2), el Nombre de la instancia (3), Conectar (4) y el enlace para vincular un canal de ChatBuho (5)',
                        before: async (page) => {
                            await page.locator('.el-tabs__item', { hasText: 'Bot conversacional' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            await page.locator('.el-tabs__item', { hasText: 'Bot conversacional' }).first().click(); await page.waitForTimeout(2500);
                        },
                        crop: '.el-tab-pane:not([style*="display: none"])',
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Bot activo' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Usar el mismo número de QR Api' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Nombre de la instancia' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Conectar' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'button', has: 'ChatBuho' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    // General: destinos BCP Cuenta corriente, Yape Comercial Andina, Tarjeta BBVA empresa y BBVA Cuenta en dólares
                    {
                        ...cBase,
                        name: 'cfg-destinos',
                        docImgDir: FACT_IMG('configuracion/general'),
                        path: '/list-bank-accounts',
                        alt: 'Destinos y orígenes de dinero con Nuevo (1), los destinos BCP Cuenta corriente, Yape Comercial Andina, Tarjeta BBVA empresa y BBVA Cuenta en dólares con su Tipo (2), Uso (3), Sucursal (4) y Dónde se cuadra (5), y Editar (6)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'BBVA Cuenta' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Tipo' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Uso' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Sucursal' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Dónde se cuadra' }, placement: 'top-left' },
                            { n: 6, target: 'tbody tr:first-child td:last-child button:first-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-destino',
                        docImgDir: FACT_IMG('configuracion/general'),
                        path: '/list-bank-accounts',
                        alt: 'Ventana Editar Cuenta Bancaria con Tipo de cuenta Cuenta bancaria (1), Banco (2), Descripción BCP Cuenta corriente (3), Número y Moneda (4), CCI y Saldo inicial (5), ¿Para qué se usa? con Recibe cobros y Permite pagos (6), Visualizar en el pdf al generar comprobantes (7), Sucursal (8) y Logotipo (9)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1300 });
                            await page.locator('tbody tr', { hasText: 'BCP' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.locator('tbody tr', { hasText: 'BCP' }).first().locator('td:last-child button').first().click();
                            await page.locator('.el-dialog:visible', { hasText: 'Editar Cuenta Bancaria' }).waitFor(); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Editar Cuenta Bancaria' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de cuenta' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Banco' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Descripción' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Número' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'CCI' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: '¿Para qué se usa?' }, placement: 'left' },
                            { n: 7, target: '.el-dialog .el-switch', placement: 'left' },
                            { n: 8, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 9, target: { tag: 'label', text: 'Logotipo' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-monedas',
                        docImgDir: FACT_IMG('configuracion/general'),
                        path: '/list-currencies',
                        alt: 'Listado de monedas con Soles (PEN, S/) y Dólares Americanos (USD, $), la columna Activo (1) y Editar (2)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'USD' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Activo' }, placement: 'top-left', dx: 68 },
                            { n: 2, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Ingresos y egresos: Yape va a Yape Comercial Andina; Plin, Tunki y demás vienen desactivados
                    {
                        ...cBase,
                        name: 'cfg-metodos',
                        docImgDir: FACT_IMG('configuracion/ingresos-y-egresos'),
                        path: '/list-payment-methods',
                        alt: 'Métodos de pago con Nuevo (1), el icono para arrastrar y ordenar (2), la Condición de pago (3), el Uso (4), la Cuenta a la que va el dinero (5), el interruptor de Estado (6) y Editar (7)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Yape' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody tr:nth-child(9)'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: 'tbody tr:first-child td:first-child', placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'Condición de pago' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Uso' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Cuenta' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 7, target: 'tbody tr:first-child td:last-child button', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-metodo',
                        docImgDir: FACT_IMG('configuracion/ingresos-y-egresos'),
                        path: '/list-payment-methods',
                        alt: 'Ventana Editar método de pago de Yape con Descripción (1), Tipo de pago Contado (2), ¿Para qué se usa? con Para cobrar (3), ¿Entra a la caja? No, llega a una cuenta (4), ¿A dónde va este cobro? Yape Comercial Andina (5) y Logotipo (6)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Yape' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.locator('tbody tr', { hasText: 'Yape' }).first().locator('td:last-child button').first().click();
                            await page.locator('.el-dialog:visible', { hasText: 'Editar método de pago' }).waitFor(); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Editar método de pago' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Descripción' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de pago' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: '¿Para qué se usa?' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: '¿Entra a la caja?' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: '¿A dónde va este cobro?' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Logotipo' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    // Plantillas PDF: la tarjeta "partials" no es una plantilla (la galería toma la carpeta de parciales); se oculta
                    {
                        ...cBase,
                        name: 'cfg-plantillas',
                        path: '/configurations/pdf_templates',
                        alt: 'Plantilla PDF con Actualizar listado (1), la Sucursal Oficina Principal (2), la Plantilla actual default (3), la plantilla Plantilla_personalizable con su botón para configurar columnas (4), la plantilla default activa (5) y Activar plantilla en marca_de_agua (6)',
                        before: async (page) => {
                            await stubPosts(page);
                            await page.setViewportSize({ width: 1440, height: 1500 });
                            await page.locator('.pdf-template-content', { hasText: 'marca_de_agua' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
                            await page.evaluate(() => document.querySelectorAll('.pdf-template-content').forEach((c) => { if (/Plantilla:\s*partials/.test(c.textContent)) c.remove(); }));
                            await page.waitForTimeout(500);
                        },
                        crop: ['.page-header', { tag: '.pdf-template-content', has: 'Plantilla_personalizable' }, { tag: '.pdf-template-content', has: 'marca_de_agua' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Actualizar listado' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'label', text: 'Sucursal' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Plantilla actual' }, placement: 'left' },
                            { n: 4, target: 'button.col-2', placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Plantilla activa' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'label', has: 'Activar plantilla' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // Avanzado: campos Orden de compra y Forma de entrega, variables Talla y Color, webhook ERP contable
                    {
                        ...cBase,
                        name: 'cfg-inventarios',
                        docImgDir: AV_IMG,
                        path: '/inventories/configuration',
                        alt: 'Configuraciones de inventario con Venta con restricción de stock (1), Validar stock al agregar producto (2), Generar automáticamente codigo interno del producto (3) y Revisión de inventario (4)',
                        before: async (page) => {
                            await stubPosts(page);
                            const sw = page.locator('div', { has: page.locator('label', { hasText: 'Venta con restricción de stock' }) }).locator('.el-switch').first();
                            await sw.waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                            await sw.click(); await page.waitForTimeout(1500);
                        },
                        crop: ['.page-header', 'form .form-body'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Venta con restricción de stock' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Validar stock al agregar producto' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Generar automáticamente' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Revisión de inventario' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-campos',
                        docImgDir: AV_IMG,
                        path: '/configurations/custom-fields',
                        alt: 'Campos Personalizados con Nuevo (1), los campos Orden de compra y Forma de entrega con su Tipo (2) y si es Requerido (3), los interruptores para mostrarlos en Factura/Boleta, Nota de venta, Guía de remisión, Pedido y Cotización (4), y Editar (5)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Forma de entrega' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Tipo' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Requerido' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Factura/Boleta' }, placement: 'top-left' },
                            { n: 5, target: 'tbody tr:first-child td:last-child button:first-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-campo',
                        docImgDir: AV_IMG,
                        path: '/configurations/custom-fields',
                        alt: 'Ventana Editar campo personalizado de Forma de entrega con Nombre (1), Tipo de Campo Selección (2), Requerido (3), Mostrar en PDF (4) y las Opciones Recojo en tienda, Delivery y Agencia (5)',
                        before: async (page) => {
                            await page.locator('tbody tr', { hasText: 'Forma de entrega' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800);
                            await page.locator('tbody tr', { hasText: 'Forma de entrega' }).first().locator('td:last-child button').first().click();
                            await page.locator('.el-dialog:visible').last().waitFor(); await page.waitForTimeout(1800);
                            await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'campo personalizado' },
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Nombre' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Tipo de Campo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', has: 'Requerido' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Mostrar en PDF' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Opciones' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...cBase,
                        name: 'cfg-atributos',
                        docImgDir: AV_IMG,
                        path: '/configurations/product-variables',
                        alt: 'Atributos de productos con Importar (1), Nueva variable (2), las variables Color (con color: Rojo, Azul, Negro) y Talla (lista: S, M, L, XL) con su interruptor Activo (3), su Tipo (4) y sus Valores (5), y Editar (6)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Talla' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Importar' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'button', has: 'Nueva variable' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Activo' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Tipo' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Valores' }, placement: 'top-left' },
                            { n: 6, target: 'tbody tr:first-child td:last-child button:first-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-webhooks',
                        docImgDir: AV_IMG,
                        path: '/configurations/webhooks',
                        alt: 'Webhooks con Nuevo (1), las pestañas Suscripciones y Entregas (2), el webhook ERP contable con su URL de destino (3), sus Eventos (4), su Estado Activo (5), los Fallos consecutivos (6) y los botones para pausar, editar y eliminar (7)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'ERP contable' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: '.el-tabs__nav', placement: 'left' },
                            { n: 3, target: { tag: 'th', text: 'URL de destino' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Eventos' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'th', text: 'Fallos consecutivos' }, placement: 'top-left' },
                            { n: 7, target: 'tbody tr:first-child td:last-child button:first-child', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-etiquetas',
                        docImgDir: AV_IMG,
                        path: '/item-editor-tag',
                        ready: '#labelCanvas',
                        css: DOC_CSS,
                        alt: 'Editor de Etiquetas con el tamaño de 100 x 60 mm (1), Seleccionar datos con Nombre, Precio y Código de Barras (2), la etiqueta con sus campos (3), las Propiedades del Campo elegido (4), el Nombre del diseño Etiqueta góndola (5), Guardar Diseño (6) y Descargar (7)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 760 });
                            await page.locator('input[placeholder="Buscar"]').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
                            const sel = page.locator('input[placeholder="Buscar"]').first();
                            for (const t of ['Nombre', 'Precio', 'Código de Barras']) {
                                await sel.click(); await page.waitForTimeout(600);
                                await page.locator('.el-select-dropdown__item:visible', { hasText: t }).first().click(); await page.waitForTimeout(800);
                                await page.keyboard.press('Escape'); await page.waitForTimeout(300);
                            }
                            const box = async (i) => (await page.locator('#labelCanvas .field').nth(i).boundingBox());
                            const drag = async (b, dx, dy) => { const x = b.x + 30, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(500); };
                            await drag(await box(2), 60, 120);
                            await drag(await box(1), 0, 50);
                            await page.locator('#labelCanvas .field').nth(0).click(); await page.waitForTimeout(500);
                            await page.locator('input[placeholder*="nombre para el diseño"]').fill('Etiqueta góndola'); await page.waitForTimeout(400);
                        },
                        screen: true,
                        markers: [
                            { n: 1, target: 'input[type="number"]', placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Seleccionar datos' }, placement: 'right' },
                            { n: 3, target: '#labelCanvas', placement: 'top-left' },
                            { n: 4, target: { tag: 'h4', has: 'Propiedades del Campo' }, placement: 'right' },
                            { n: 5, target: { tag: 'label', text: 'Nombre del diseño' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Guardar Diseño' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'button', has: 'Descargar' }, placement: 'left' },
                        ],
                        maxWidth: 1200,
                    },
                    // Visual, comisiones (Rosa 3 %, Luis 5 %; Aceite Primor 2 %, Arroz Costeño S/ 0.50) y APP
                    {
                        ...cBase,
                        name: 'cfg-login',
                        path: '/login-page',
                        alt: 'Configuración de la página de inicio de sesión con Mostrar logo en el formulario (1), Mostrar botones de redes sociales (2), los campos Facebook, Twitter, Instagram, Linkedin y TikTok (3) y GUARDAR (4)',
                        before: async (page) => { await page.getByText('Mostrar logo en el formulario').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', { tag: 'button', has: 'GUARDAR' }, { tag: 'button', has: 'Cambiar imagen de fondo' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Mostrar logo en el formulario' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Mostrar botones de redes sociales' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Facebook' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'GUARDAR' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-comisiones-vendedores',
                        path: '/user-commissions',
                        alt: 'Comisiones por vendedor con Nuevo (1), los vendedores Rosa Quispe Mamani y Luis Paredes Soto con su Tipo Porcentaje (2) y su Comisión (3), y Editar (4)',
                        before: async (page) => { await page.locator('tbody tr', { hasText: 'Luis Paredes' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(800); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Tipo' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Comisión' }, placement: 'top-left' },
                            { n: 4, target: 'tbody tr:first-child td:last-child button:first-child', placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...cBase,
                        name: 'cfg-app',
                        path: '/app/configuration',
                        alt: 'App Móvil con el botón para Gestionar color de la app (1), Gestionar permisos con los usuarios y sus Permisos asignados (2), el botón para asignar permisos (3) y Enviar comprobantes por WhatsApp (4)',
                        before: async (page) => { await page.getByText('Gestionar permisos').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2000); },
                        crop: ['.page-header', { tag: '*', text: 'Opciones de la app' }, { tag: 'th', text: 'Acciones' }, 'tbody'],
                        markers: [
                            { n: 1, target: '.page-header button', placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Permisos asignados' }, placement: 'top-left' },
                            { n: 3, target: 'tbody tr:nth-child(2) td:last-child button', placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Enviar comprobantes por WhatsApp' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Suscripción: planes Canasta mensual básica (12 meses) y Canasta familiar premium (ilimitado, 7 días de prueba);
            // suscripciones de El Progreso (SO-0001 pagada con FF01-237), María Fernanda (SO-0002 pagada), Lucía (en prueba, SO-0003 con 1 envío)
            // y Carmen Flores Vega (SO-0004 expirada). Suscripción Escolar: Jorge Luis Huamán Castillo con Mateo (3ro A) y Valeria (1er B),
            // planes Matrícula 2027 (Anual x1) y Pensión 2027 (Mensual x10), NV01-6 pagada y convertida en BB01-460.
            ...(() => {
                const SU_IMG = FACT_IMG('rubros/suscripcion');
                const ES_IMG = FACT_IMG('rubros/suscripcion-escolar');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const DIALOG_FULL = ONLY_DIALOG + ' .el-dialog__wrapper { overflow: visible !important; } .el-dialog__body, .el-dialog .el-tabs__content { max-height: none !important; overflow: visible !important; }';
                const sBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: SU_IMG, ready: '.page-header', css: NARROW };
                const eBase = { ...sBase, docImgDir: ES_IMG };
                const rows = (page, text) => page.locator('tbody tr', { hasText: text }).first().waitFor({ timeout: 30000 });
                const clickNew = (page) => page.evaluate(() => document.querySelector('.page-header .right-wrapper button, .page-header button').click());
                const dlg = (page) => page.locator('.el-dialog:visible').last();
                const pick = async (page, d, placeholder, typed, option) => {
                    const input = d.locator(`input[placeholder="${placeholder}"]`).first();
                    await input.click(); await page.waitForTimeout(500);
                    if (typed) await input.pressSequentially(typed, { delay: 100 });
                    const opt = page.locator('.el-select-dropdown__item:visible', { hasText: option }).first();
                    await opt.waitFor({ timeout: 30000 }); await opt.click(); await page.waitForTimeout(1500);
                };
                const choose = async (page, d, label, option) => {
                    await d.locator('.form-group, .el-form-item', { has: page.locator('label', { hasText: label }) }).first().locator('.el-select').click();
                    await page.waitForTimeout(500);
                    await page.locator('.el-select-dropdown__item:visible').filter({ hasText: new RegExp(`^\\s*${option}\\s*$`) }).first().click();
                    await page.waitForTimeout(600);
                };
                const editRow = async (page, text, title) => {
                    await rows(page, text);
                    const row = page.locator('tbody tr', { hasText: text }).first();
                    await (title ? row.locator(`button[title="${title}"], [title="${title}"]`).first() : row.locator('td:last-child button').first()).click();
                    await dlg(page).locator('.el-tabs__item').first().waitFor({ timeout: 30000 });
                    await page.waitForTimeout(2500);
                };
                const onlyDialog = (page, extra = '') => page.addStyleTag({ content: DIALOG_FULL + extra });
                return [
                    // --- Suscripción ---
                    {
                        ...sBase,
                        name: 'sus-planes',
                        path: '/full_suscription/plans',
                        alt: 'Planes de suscripción con Nuevo plan (1), Mostrar filtros (2), el interruptor de Estado (3), la Frecuencia y los Periodos de cada plan (4), los Suscriptores (5) y los botones Editar, Ver suscripciones, Copiar enlace de suscripción y Eliminar (6)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1100 }); await rows(page, 'Canasta familiar premium'); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo plan' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Frecuencia' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Suscriptores' }, placement: 'top-left', dx: 60 },
                            { n: 6, target: { tag: 'th', text: 'Acciones' }, placement: 'top-left', dx: 150 },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...sBase,
                        name: 'sus-plan-configuracion',
                        path: '/full_suscription/plans',
                        alt: 'Ventana Nuevo Plan, pestaña 1. Configuración del plan, con Nombre (1), Tipo de Periodos (2), Cant de Periodos (3), Ilimitado — sin vencimiento (4), Descripcion (5) y la pestaña 2. Productos y precios (6)',
                        before: async (page) => {
                            await rows(page, 'Canasta'); await clickNew(page);
                            const d = dlg(page); await d.locator('.el-tabs__item').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await d.locator('.form-group, .el-form-item', { has: page.locator('label', { hasText: 'Nombre' }) }).first().locator('input').fill('Canasta quincenal para bodegas');
                            await choose(page, d, 'Tipo de Periodos', 'Quincenal');
                            await d.locator('.form-group, .el-form-item', { has: page.locator('label', { hasText: 'Cant de Periodos' }) }).first().locator('input').fill('24');
                            await d.locator('.form-group, .el-form-item', { has: page.locator('label', { hasText: 'Descripcion' }) }).first().locator('input, textarea').first().fill('Reposición de abarrotes cada 15 días para bodegas del distrito');
                            await page.waitForTimeout(800); await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Nuevo Plan' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Nombre' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de Periodos' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Cant de Periodos' }, placement: 'left' },
                            { n: 4, target: '.el-dialog .el-switch', placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Descripcion' }, placement: 'left' },
                            { n: 6, target: { tag: '.el-tabs__item', has: '2. Productos y precios' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...sBase,
                        name: 'sus-plan-productos',
                        path: '/full_suscription/plans',
                        alt: 'Pestaña 2. Productos y precios del plan Canasta familiar premium con los servicios Canasta familiar premium y Reparto a domicilio (1), + Agregar Producto (2), Periodo de prueba de 7 días (3), el TOTAL DEL PLAN de S/ 199.90 (4) y Guardar (5)',
                        before: async (page) => {
                            await editRow(page, 'Canasta familiar premium', 'Editar');
                            const d = dlg(page); await d.locator('.el-tabs__item', { hasText: '2. Productos y precios' }).click();
                            await d.getByText('Reparto a domicilio').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Editar Plan' },
                        markers: [
                            { n: 1, target: { tag: 'td', has: 'Canasta familiar premium', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Agregar Producto', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: '.el-dialog input[placeholder="N° Días"]', placement: 'left' },
                            { n: 4, target: { tag: 'h3', has: 'TOTAL DEL PLAN', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...sBase,
                        name: 'sus-suscripciones',
                        path: '/full_suscription/payments',
                        alt: 'Suscripciones con Nuevo (1), Mostrar filtros (2), el Estado de cada suscripción, como Activa o En prueba (3), los Ciclos cobrados (4), el Últ. Vencimiento (5) y el menú de Acciones (6)',
                        before: async (page) => { await rows(page, 'Carmen Flores'); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Ciclos' }, placement: 'top-left', dx: 50 },
                            { n: 5, target: { tag: 'th', text: 'Últ. Vencimiento' }, placement: 'top-left', dx: 40 },
                            { n: 6, target: { tag: 'th', text: 'Acciones' }, placement: 'top-left', dx: 50 },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...sBase,
                        name: 'sus-nueva',
                        path: '/full_suscription/payments',
                        alt: 'Ventana Nueva suscripción con el Cliente María Fernanda Salazar Ríos (1), el plan Canasta familiar premium (2), el PERÍODO DE PRUEBA de 7 días (3), el PRIMER COBRO (4), el ÚLTIMO COBRO Ilimitado (5), los productos y el TOTAL DEL PLAN (6) y Guardar (7)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1600 });
                            await rows(page, 'Carmen Flores'); await clickNew(page);
                            const d = dlg(page); await d.locator('.el-tabs__item').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await pick(page, d, 'Escriba el nombre o número de documento del padre', 'María', 'María Fernanda');
                            await pick(page, d, 'Escriba el nombre del plan', null, 'Canasta familiar premium');
                            await d.getByText('Reparto a domicilio').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Nueva suscripción' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Seleccione el plan' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'PERÍODO DE PRUEBA' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'PRIMER COBRO' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'ÚLTIMO COBRO' }, placement: 'left' },
                            { n: 6, target: { tag: '*', has: 'TOTAL DEL PLAN', within: '.el-dialog' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...sBase,
                        name: 'sus-pagos-pendientes',
                        path: '/full-suscription/pending-payments',
                        alt: 'Pagos pendientes con la casilla para elegir órdenes (1), Link manual (2), el N° Orden (3), el Estado editable de cada orden (4), las Notificaciones enviadas (5) y Copiar el link de pago (6)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1000 }); await rows(page, 'SO-0003'); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: 'tbody tr:first-child td:first-child', placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Link manual' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'N° Orden' }, placement: 'top-left', dx: 40 },
                            { n: 4, target: { tag: 'th', text: 'Estado' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Notificaciones' }, placement: 'top-left', dx: 50 },
                            { n: 6, target: { tag: 'th', text: 'Link de pago' }, placement: 'top-left', dx: 40 },
                        ],
                        maxWidth: 1200,
                    },
                    {
                        ...sBase,
                        name: 'sus-link-manual',
                        path: '/full-suscription/pending-payments',
                        alt: 'Ventana Recordatorio manual de pago con la Plantilla de mensaje (1), las variables para insertar (2), Guardar mensaje (3) y Enviar links (4)',
                        before: async (page) => {
                            await rows(page, 'SO-0003');
                            await page.locator('tbody tr', { hasText: 'SO-0003' }).first().locator('input[type=checkbox], .el-checkbox').first().click();
                            await page.getByRole('button', { name: /Link manual/ }).click();
                            await dlg(page).getByText('Plantilla de mensaje').waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Recordatorio manual de pago' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Plantilla de mensaje' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: '{{ plan_nombre }}' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Guardar mensaje' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Enviar links' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...sBase,
                        name: 'sus-recibos',
                        path: '/full_suscription/payment_receipt',
                        alt: 'Recibos de pago con las tarjetas Total cobrado, Pagos aprobados, Pagos rechazados y Pagos pendientes (1), el N° Orden (2), el Estado de la orden (3), la F. del pago (4) y la columna Comprobante con el número y Descargar PDF, o el botón Generar (5)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1000 }); await rows(page, 'SO-0004'); await page.waitForTimeout(1500); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Total cobrado' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'N° Orden' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado de la orden' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'F. del pago' }, placement: 'top-left', dx: 40 },
                            { n: 5, target: { tag: 'th', text: 'Comprobante' }, placement: 'top-left', dx: 80 },
                        ],
                        maxWidth: 1200,
                    },
                    {
                        ...sBase,
                        name: 'sus-recordatorios',
                        path: '/full-suscription/payment-reminders',
                        alt: 'Recordatorios de Pago con Días de anticipación para crear la orden (1) y su Guardar (2), las reglas de notificación con Canal, Días, Momento de envío y Hora (3), Añadir regla (4) y Guardar configuración (5)',
                        before: async (page) => { await page.getByText('Programación de notificaciones automáticas').first().waitFor({ timeout: 30000 }); await page.locator('tbody tr').nth(2).waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.page-header', { tag: 'button', has: 'Guardar configuración' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Días de anticipación para crear la orden' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', text: 'Guardar' }, placement: 'right' },
                            { n: 3, target: { tag: 'th', text: 'Canal' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', has: 'Añadir regla' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Guardar configuración' }, placement: 'top-left' },
                        ],
                        maxWidth: 1100,
                    },
                    // --- Suscripción Escolar ---
                    {
                        ...eBase,
                        name: 'esc-grados',
                        path: '/suscription/grade_section',
                        alt: 'Grados y secciones con el Listado de Grados y su botón Nuevo (1), el Listado de Secciones y su botón Nuevo (2) y los botones Editar y Eliminar de cada fila (3)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1100 }); await page.getByText('Listado de Secciones').first().waitFor({ timeout: 30000 }); await page.locator('tbody tr', { hasText: '8vo' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1000); },
                        crop: [{ tag: '*', text: 'Listado de Grados' }, { tag: '*', text: 'Listado de Secciones' }, { tag: 'button', has: 'Nuevo' }, '.el-pagination'],
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Listado de Grados' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Listado de Secciones' }, placement: 'left' },
                            { n: 3, target: 'tbody tr:first-child td:last-child button', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...eBase,
                        name: 'esc-padre',
                        path: '/suscription/client',
                        alt: 'Ventana Editar Cliente del padre Jorge Luis Huamán Castillo con las pestañas Datos del cliente, Dirección, Otros Datos y Datos de los hijos (1), Tipo Doc. Identidad (2), Número con el botón RENIEC (3), Nombre (4) y Código interno (5)',
                        before: async (page) => { await editRow(page, 'Jorge Luis'); await page.waitForFunction(() => [...document.querySelectorAll('.el-dialog input')].some((i) => i.value.includes('Jorge Luis')), null, { timeout: 30000 }); await onlyDialog(page); },
                        crop: { tag: '.el-dialog', has: 'Datos del cliente' },
                        markers: [
                            { n: 1, target: { tag: '.el-tabs__item', has: 'Datos del cliente' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'label', has: 'Tipo Doc. Identidad' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Número' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', has: 'Nombre' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Código interno' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-hijos',
                        path: '/suscription/client',
                        alt: 'Pestaña Datos de los hijos del padre Jorge Luis Huamán Castillo con sus hijos Mateo y Valeria Huamán Ríos (1), los botones para editar o quitar un hijo (2), + Agregar Hijo (3) y Guardar (4)',
                        before: async (page) => {
                            await editRow(page, 'Jorge Luis');
                            await dlg(page).locator('.el-tabs__item', { hasText: 'Datos de los hijos' }).click();
                            await dlg(page).getByText('Valeria').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Datos de los hijos' },
                        markers: [
                            { n: 1, target: '.el-dialog tbody tr:first-child td:first-child', placement: 'left' },
                            { n: 2, target: '.el-dialog tbody tr:first-child td:last-child button', placement: 'left' },
                            { n: 3, target: { tag: '*', text: '+ Agregar Hijo' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-planes',
                        path: '/suscription/plans',
                        alt: 'Planes escolares con Nuevo (1), el Periodo (2), la Cant. Veces o cantidad de recibos (3), los planes Matrícula 2027 y Pensión 2027 (4) y los botones Editar y Eliminar (5)',
                        before: async (page) => { await rows(page, 'Pensión 2027'); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Periodo' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Cant. Veces' }, placement: 'top-left', dx: 40 },
                            { n: 4, target: { tag: 'td', has: 'Pensión 2027' }, placement: 'left' },
                            { n: 5, target: { tag: 'th', text: 'Acciones' }, placement: 'top-left', dx: 60 },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...eBase,
                        name: 'esc-plan',
                        path: '/suscription/plans',
                        alt: 'Ventana Editar Plan de Pensión 2027, pestaña Datos del plan, con Nombre (1), Tipo de Periodos Mensual (2), Cantidad de Periodos 10 (3), Descripcion (4) y la pestaña Servicios en el plan (5)',
                        before: async (page) => { await editRow(page, 'Pensión 2027'); await onlyDialog(page); },
                        crop: { tag: '.el-dialog', has: 'Datos del plan' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Nombre' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Tipo de Periodos' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Cantidad de Periodos' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Descripcion' }, placement: 'left' },
                            { n: 5, target: { tag: '.el-tabs__item', has: 'Servicios en el plan' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-plan-servicios',
                        path: '/suscription/plans',
                        alt: 'Pestaña Servicios en el plan de Pensión 2027 con el servicio Pensión escolar 2027 (1), + Agregar Producto (2) y el TOTAL DEL PLAN de S/ 450.00 (3)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1800, height: 1200 });
                            await editRow(page, 'Pensión 2027');
                            await dlg(page).locator('.el-tabs__item', { hasText: 'Servicios en el plan' }).click();
                            await dlg(page).getByText('Pensión escolar 2027').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Servicios en el plan' },
                        markers: [
                            { n: 1, target: { tag: 'td', has: 'Pensión escolar 2027', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Agregar Producto', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: 'h3', has: 'TOTAL DEL PLAN', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-matriculas',
                        path: '/suscription/payments',
                        alt: 'Listado de matrículas con Nuevo (1), el Padre y el Hijo (2), el Plan (3), el Grado y la Sección (4), la Cant.Periodo/Ciclo (5) y el botón Ver (6)',
                        before: async (page) => { await rows(page, 'Valeria'); await page.waitForTimeout(1000); },
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Nuevo' }, placement: 'left' },
                            { n: 2, target: { tag: 'th', text: 'Hijo' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Plan' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Grado' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', has: 'Cant.Periodo' }, placement: 'top-left', dx: 40 },
                            { n: 6, target: 'tbody tr:first-child td:last-child button', placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                    {
                        ...eBase,
                        name: 'esc-matricula',
                        path: '/suscription/payments',
                        alt: 'Ventana Nueva matrícula con el Padre (1), Seleccione el hijo (2), Seleccione el plan Pensión 2027 (3), Grado y Sección (4), Fecha de primer pago 01/03/2027 (5), Fecha de último pago (6), el servicio del plan (7) y Guardar (8)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1500 });
                            await rows(page, 'Valeria'); await clickNew(page);
                            const d = dlg(page); await d.locator('.el-tabs__item').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                            await pick(page, d, 'Escriba el nombre o número de documento del padre', 'Huamán', 'Jorge Luis');
                            await pick(page, d, 'Escriba el nombre o número de documento del hijo', null, 'Mateo');
                            await pick(page, d, 'Escriba el nombre del plan', null, 'Pensión 2027');
                            await choose(page, d, 'Grado', '3ro');
                            await choose(page, d, 'Sección', 'A');
                            const date = d.locator('input').nth(5); await date.click(); await date.fill('01/03/2027'); await date.press('Enter');
                            await page.waitForTimeout(800); await d.locator('label', { hasText: 'Padre' }).first().click(); await page.waitForTimeout(800);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Nueva matrícula' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Padre' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Seleccione el hijo' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Seleccione el plan' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Grado' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Fecha de primer pago' }, placement: 'top-left' },
                            { n: 6, target: { tag: 'label', text: 'Fecha de último pago' }, placement: 'top-left' },
                            { n: 7, target: { tag: 'td', has: 'Pensión escolar 2027', within: '.el-dialog' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', text: 'Guardar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-matricula-recibos',
                        path: '/suscription/payments',
                        alt: 'Matrícula de Mateo Huamán Ríos en Pensión 2027 abierta con Ver, en la pestaña Ver Recibos de pago (1), con los recibos NV01 de marzo a diciembre (2), su Estado pago Pendiente (3) y Cancelar para cerrar sin guardar (4)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 2000, height: 1600 });
                            await rows(page, 'Pensión 2027');
                            await page.locator('tbody tr').filter({ hasText: 'Mateo' }).filter({ hasText: 'Pensión 2027' }).first().locator('td:last-child button').first().click();
                            const d = dlg(page); await d.locator('.el-tabs__item', { hasText: 'Ver Recibos de pago' }).waitFor({ timeout: 30000 });
                            await d.locator('.el-tabs__item', { hasText: 'Ver Recibos de pago' }).click();
                            await d.getByText('NV01-15').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Ver Recibos de pago' },
                        markers: [
                            { n: 1, target: { tag: '.el-tabs__item', has: 'Ver Recibos de pago' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Recibo de pago', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Estado pago', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'button', text: 'Cancelar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...eBase,
                        name: 'esc-recibos',
                        path: '/suscription/payment_receipt',
                        alt: 'Recibos de pago escolares filtrados por fecha de emisión, con el Cliente o padre y el Hijo (1), el Grado y la Sección (2), el Recibo de pago (3), los Comprobantes generados (4), el Estado pago (5), el botón Pagos (6) y las acciones Anular, Generar comprobante e Imprimir (7)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1600, height: 1000 });
                            await rows(page, 'NV01');
                            await page.getByRole('button', { name: /Mostrar filtros/ }).click(); await page.waitForTimeout(800);
                            const f = page.locator('.el-select:visible').first(); await f.click(); await page.waitForTimeout(400);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Fecha de emisión' }).first().click(); await page.waitForTimeout(800);
                            const di = page.locator('.el-date-editor input:visible').first(); await di.click(); await di.fill('2027-02-01'); await di.press('Enter');
                            await page.waitForTimeout(800); await page.locator('button:has(.el-icon-search), button:has(.fa-search)').first().click();
                            await page.locator('tbody tr', { hasText: 'BB01-460' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        },
                        crop: ['tbody'],
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Hijo' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Grado' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Recibo de pago' }, placement: 'top-left', dx: 30 },
                            { n: 4, target: { tag: 'th', text: 'Comprobantes' }, placement: 'top-left', dx: 40 },
                            { n: 5, target: { tag: 'th', text: 'Estado pago' }, placement: 'top-left', dx: 30 },
                            { n: 6, target: { tag: 'th', text: 'Pagos' }, placement: 'top-left', dx: 30 },
                            { n: 7, target: { tag: 'th', text: 'Acciones' }, placement: 'top-left', dx: 60 },
                        ],
                        maxWidth: 1300,
                    },
                    {
                        ...eBase,
                        name: 'esc-pagos',
                        path: '/suscription/payment_receipt',
                        alt: 'Ventana Pagos del comprobante NV01-7 con una fila nueva: Fecha de pago (1), Método de pago Efectivo (2), Destino (3), Monto 450 (4), el botón para guardar el pago (5) y los totales TOTAL PAGADO, TOTAL A PAGAR y PENDIENTE DE PAGO (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1600, height: 1000 });
                            for (let i = 0; i < 4 && !(await page.locator('tbody tr', { hasText: 'NV01-7' }).count()); i++) {
                                if (!i) await rows(page, 'NV01');
                                else { await page.locator('.el-pagination .btn-next').first().click(); await page.waitForTimeout(2500); }
                            }
                            await page.locator('tbody tr', { hasText: 'NV01-7' }).first().locator('td').nth(12).locator('button').first().click();
                            const d = dlg(page); await d.getByRole('button', { name: /Nuevo/ }).waitFor({ timeout: 30000 }); await page.waitForTimeout(1000);
                            await d.getByRole('button', { name: /Nuevo/ }).click(); await page.waitForTimeout(1200);
                            const tr = d.locator('tbody tr').last(); const sels = tr.locator('.el-select');
                            await sels.nth(0).click(); await page.waitForTimeout(400);
                            await page.locator('.el-select-dropdown__item:visible').filter({ hasText: /^\s*Efectivo\s*$/ }).first().click(); await page.waitForTimeout(400);
                            await sels.nth(1).click(); await page.waitForTimeout(400);
                            await page.locator('.el-select-dropdown__item:visible').first().click(); await page.waitForTimeout(400);
                            await tr.locator('input').last().fill('450'); await page.waitForTimeout(600);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Pagos del comprobante' },
                        markers: [
                            { n: 1, target: { tag: 'th', text: 'Fecha de pago', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 2, target: { tag: 'th', text: 'Método de pago', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 3, target: { tag: 'th', text: 'Destino', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 4, target: { tag: 'th', text: 'Monto', within: '.el-dialog' }, placement: 'top-left' },
                            { n: 5, target: '.el-dialog tbody tr:last-child button.btn-info', placement: 'left' },
                            { n: 6, target: { tag: 'td', text: 'TOTAL PAGADO', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 1000,
                    },
                    {
                        ...eBase,
                        name: 'esc-generar',
                        path: '/suscription/payment_receipt',
                        alt: 'Ventana Recibo de pago registrada NV01-17 para generar el comprobante, con Tipo comprobante BOLETA DE VENTA ELECTRÓNICA (1), Serie BB01 (2), Condición de pago (3), el Método de pago, el Destino y el Monto (4) y Generar (5)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1600, height: 1300 });
                            for (let i = 0; i < 4 && !(await page.locator('tbody tr', { hasText: 'NV01-17' }).count()); i++) {
                                if (!i) await rows(page, 'NV01');
                                else { await page.locator('.el-pagination .btn-next').first().click(); await page.waitForTimeout(2500); }
                            }
                            await page.locator('tbody tr', { hasText: 'NV01-17' }).first().locator('td').nth(14).locator('button').nth(1).click();
                            await dlg(page).getByText('Tipo comprobante').waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
                            await onlyDialog(page);
                        },
                        crop: { tag: '.el-dialog', has: 'Tipo comprobante' },
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo comprobante' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Serie' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Condición de pago' }, placement: 'left' },
                            { n: 4, target: '.el-dialog .payment-lines__head', placement: 'left' },
                            { n: 5, target: { tag: 'button', text: 'Generar', within: '.el-dialog' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                ];
            })(),
            // Libro de Reclamaciones: canales Oficina Principal, Tienda Ate y WhatsApp; Registrado notifica al cliente y asigna a Luis;
            // R1126-001-0 (María Elena, aceite Primor, Leido), Q1126-001-0 (Julio César, reparto, Registrado),
            // R1026-001-0 (Ana Lucía, cerrado el 09/10, código X779H) y R1026-002-0 (El Progreso, vencido).
            ...(() => {
                const RC_IMG = FACT_IMG('libro-de-reclamaciones');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                const ONLY_DIALOG = 'body * { visibility: hidden !important; } .el-dialog__wrapper .el-dialog, .el-dialog__wrapper .el-dialog *, #docs-annotations, #docs-annotations * { visibility: visible !important; }';
                const DIALOG_FULL = ONLY_DIALOG + ' .el-dialog__wrapper { overflow: visible !important; } .el-dialog__body { max-height: none !important; overflow: visible !important; }';
                const rBase = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: RC_IMG, path: '/claims', ready: '.page-header', css: NARROW };
                // El widget arma la URL como {protocolo}//{dominio}/..., sin el puerto del demo: se redirige al puerto real.
                const portFix = async (page, stubStore) => {
                    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
                    const port = process.env.DOCS_PORT || 8099;
                    await page.route(new RegExp(`^http://andina\\.${HOST.replace(/\./g, '\\.')}/`), async (route) => {
                        const req = route.request();
                        if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
                        if (stubStore && req.method() === 'POST') {
                            return route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ success: true, message: 'Reclamo registrado correctamente', code: 'D377E', pdf_url: '#', email: 'maria.huaman@gmail.com' }) });
                        }
                        const resp = await route.fetch({ url: req.url().replace(`http://andina.${HOST}/`, `http://andina.${HOST}:${port}/`) });
                        await route.fulfill({ response: resp, headers: { ...resp.headers(), ...cors } });
                    });
                };
                const wBase = { ...rBase, path: '/claims/widget', ready: '.cf-wrapper', css: DOC_CSS, routes: async (page) => { await preloadTenantIcons(page); await portFix(page, false); } };
                const fItem = (page, label) => page.locator('.el-form-item:visible', { has: page.locator('label', { hasText: label }) }).first();
                const wSel = async (page, label, option) => {
                    await fItem(page, label).locator('.el-select').first().click(); await page.waitForTimeout(500);
                    await page.locator('.el-select-dropdown__item:visible').filter({ hasText: new RegExp(`^\\s*${option}\\s*$`) }).first().click(); await page.waitForTimeout(400);
                };
                const step1 = async (page) => {
                    await page.setViewportSize({ width: 1280, height: 1600 });
                    await page.locator('input[placeholder="Seleccione"]').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                    await wSel(page, 'Tipo de documento', 'DNI');
                    await fItem(page, 'Número de documento').locator('input').fill('45872163');
                    await fItem(page, 'Nombre completo').locator('input').fill('María Elena Huamán Ccori');
                    await fItem(page, 'Correo electrónico').locator('input').fill('maria.huaman@gmail.com');
                    await fItem(page, 'Teléfono').locator('input').fill('987321654');
                    await fItem(page, 'Dirección').locator('input').fill('Jr. Los Jazmines 245');
                    const loc = fItem(page, 'Departamento').locator('input').first(); await loc.click(); await loc.pressSequentially('Ate', { delay: 80 }); await page.waitForTimeout(1500);
                    await page.locator('.el-cascader__suggestion-item:visible').filter({ hasText: 'Ate' }).first().click(); await page.waitForTimeout(600);
                };
                const step2 = async (page) => {
                    await step1(page);
                    await page.getByRole('button', { name: 'Continuar' }).click(); await page.waitForTimeout(1200);
                    await wSel(page, 'Tipo de bien', 'Producto');
                    const fd = fItem(page, 'Fecha de contratación').locator('input'); await fd.click(); await fd.fill('2026-11-03'); await fd.press('Enter'); await page.waitForTimeout(400);
                    await fItem(page, 'Descripción del bien').locator('textarea').fill('6 cajas de aceite vegetal Primor 1 L (12 unidades cada una)');
                    await page.locator('.el-switch:visible').last().click(); await page.waitForTimeout(800);
                    await fItem(page, 'Monto').locator('input').fill('1140');
                    await fItem(page, 'Serie').locator('input').fill('BB01');
                    await fItem(page, 'N° de comprobante').locator('input').fill('00000452');
                    await page.mouse.click(5, 5); await page.waitForTimeout(400);
                };
                const step3 = async (page) => {
                    await step2(page);
                    await page.getByRole('button', { name: 'Continuar' }).click(); await page.waitForTimeout(1200);
                    await wSel(page, 'Tipo de registro', 'Reclamo');
                    await fItem(page, 'Canal de atención').locator('.el-select').click(); await page.waitForTimeout(500);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: 'Tienda Ate' }).first().click(); await page.waitForTimeout(400);
                    await fItem(page, 'Detalle de la queja').locator('textarea').fill('Al abrir el pedido entregado el 04/11/2026 encontré 2 cajas con 7 botellas rotas y el aceite derramado. Avisé al repartidor pero no se llevó las cajas.');
                    await fItem(page, 'Resultado esperado').locator('textarea').fill('Reposición de las 2 cajas de aceite o la devolución de S/ 380.00.');
                    await page.locator('.cf-checkbox-row .el-checkbox__inner').click(); await page.waitForTimeout(400);
                };
                const panel = async (page) => { await page.setViewportSize({ width: 1440, height: 1100 }); await page.locator('tbody tr', { hasText: 'R1126-001-0' }).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); };
                const openModal = async (page, button, text) => {
                    await panel(page);
                    await page.getByRole('button', { name: button }).first().click();
                    await page.locator('.el-dialog:visible').last().getByText(text).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
                };
                return [
                    {
                        ...rBase,
                        name: 'rec-panel',
                        alt: 'Libro de Reclamaciones con Gestionar estados, Canales e Integrar en mi web (1), las tarjetas Total registros, En proceso, Resueltos, Vencidos y Tasa de resolución (2), Mostrar filtros (3), el Código interno y el código de consulta (4), el Vencimiento (5), el Estado (6), el Responsable (7) y Abrir (8)',
                        before: panel,
                        crop: ['.page-header', 'tbody'],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Gestionar estados' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Total registros' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Mostrar filtros' }, placement: 'left' },
                            { n: 4, target: { tag: 'th', text: 'Código' }, placement: 'top-left' },
                            { n: 5, target: { tag: 'th', text: 'Vencimiento' }, placement: 'top-left', dx: 30 },
                            { n: 6, target: { tag: 'th', text: 'Estado' }, placement: 'top-left', dx: 30 },
                            { n: 7, target: { tag: 'th', text: 'Responsable' }, placement: 'top-left', dx: 30 },
                            { n: 8, target: 'tbody tr:first-child td:last-child button', placement: 'left' },
                        ],
                        maxWidth: 1200,
                    },
                    {
                        ...rBase,
                        name: 'rec-detalle',
                        alt: 'Detalle del reclamo R1126-001-0 con el Código público para el cliente (1), Datos del reclamante (2), Bien contratado (3), Detalle del reclamo con la constancia PDF (4), Gestión del reclamo con estado, responsable, resolución y fecha límite (5), Archivos de respuesta (6) y Guardar cambios (7)',
                        before: async (page) => {
                            await panel(page); await page.setViewportSize({ width: 1440, height: 3000 });
                            await page.locator('tbody tr', { hasText: 'R1126-001-0' }).first().locator('td:last-child button').click();
                            await page.locator('.el-dialog:visible').last().getByText('Código público').waitFor({ timeout: 30000 }); await page.waitForTimeout(2000);
                            await page.addStyleTag({ content: DIALOG_FULL });
                        },
                        crop: { tag: '.el-dialog', has: 'Código público' },
                        markers: [
                            { n: 1, target: { tag: '*', has: 'Código público', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Datos del reclamante', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Bien contratado', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Detalle del reclamo', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Gestión del reclamo', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: '*', text: 'Archivos de respuesta', within: '.el-dialog' }, placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Guardar cambios' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...rBase,
                        name: 'rec-cerrar',
                        alt: 'Ventana Registrar resolución final al pasar el reclamo a Cerrado, con la resolución escrita (1), Adjuntar archivos de respuesta (2) y Confirmar y cerrar (3)',
                        before: async (page) => {
                            await panel(page);
                            const row = page.locator('tbody tr', { hasText: 'R1126-001-0' }).first();
                            await row.locator('.el-select').first().click(); await page.waitForTimeout(500);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Cerrado' }).first().click();
                            const d = page.locator('.el-dialog:visible').last(); await d.getByText('Registrar resolución final').waitFor({ timeout: 30000 });
                            await d.locator('.ck-editor__editable').click();
                            await page.keyboard.type('Repusimos las 2 cajas de aceite Primor 1 L en la Tienda Ate el 13/11/2026. La clienta firmó la guía de conformidad.', { delay: 5 });
                            await page.waitForTimeout(800); await page.addStyleTag({ content: ONLY_DIALOG });
                        },
                        crop: { tag: '.el-dialog', has: 'Registrar resolución final' },
                        markers: [
                            { n: 1, target: '.el-dialog .ck-editor__editable', placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Adjuntar archivos' }, placement: 'left' },
                            { n: 3, target: { tag: 'button', has: 'Confirmar y cerrar' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...rBase,
                        name: 'rec-estados',
                        alt: 'Estados del libro de reclamaciones con los estados Registrado, Leido, Borrador y Cerrado y sus etiquetas Notificar cliente, Inicial y Final (1), Registrado abierto con Nombre del estado y Color (2), Responsable por defecto Luis Paredes Soto (3), Notificar al cliente (4), los estados inicial y final (5) y Nuevo estado (6)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 1800 });
                            await openModal(page, 'Gestionar estados', 'Registrado');
                            await page.locator('.el-dialog:visible').last().getByText('Registrado', { exact: true }).first().click(); await page.waitForTimeout(1200);
                            await page.addStyleTag({ content: DIALOG_FULL });
                        },
                        crop: { tag: '.el-dialog', has: 'Estados del libro de reclamaciones' },
                        markers: [
                            { n: 1, target: { tag: '*', text: 'Inicial', within: '.el-dialog' }, placement: 'right' },
                            { n: 2, target: { tag: '*', text: 'Nombre del estado', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Responsable por defecto', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Notificar al cliente', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Usar como estado inicial (apertura)', within: '.el-dialog' }, placement: 'left' },
                            { n: 6, target: { tag: 'button', has: 'Nuevo estado' }, placement: 'top-left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...rBase,
                        name: 'rec-canales',
                        alt: 'Canales de atención con Sincronizar sucursales (1), las Sucursales del sistema (2), los Canales registrados Oficina Principal, Tienda Ate y WhatsApp (3) y Agregar canal manualmente con Nombre, Descripción y Agregar (4)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1600 }); await openModal(page, 'Canales', 'WhatsApp'); await page.addStyleTag({ content: DIALOG_FULL }); },
                        crop: { tag: '.el-dialog', has: 'Canales de atención' },
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Sincronizar sucursales' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Sucursales del sistema', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: '*', has: 'Canales registrados', within: '.el-dialog' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Agregar canal manualmente', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 800,
                    },
                    ...[
                        ['rec-integrar-url', 'URL pública del libro', 'Código de integración del Libro de Reclamaciones con Color primario (1), Datos de la empresa (2), las pestañas URL pública del libro, Código de integración y Aviso (3), el Enlace público (4) y los botones Copiar y Abrir (5)'],
                        ['rec-integrar-codigo', 'Código de integración', 'Pestaña Código de integración con el código script para pegar en tu sitio web (1) y Copiar (2)'],
                        ['rec-integrar-aviso', 'Aviso', 'Pestaña Aviso con Imprimir aviso (1), Ver QR (2) y Usar URL personalizada (3)'],
                    ].map(([name, tab, alt]) => ({
                        ...rBase,
                        name,
                        alt,
                        before: async (page) => {
                            await page.setViewportSize({ width: 1440, height: 1500 });
                            await openModal(page, 'Integrar en mi web', 'URL pública del libro');
                            await page.locator('.el-dialog:visible').last().locator('.el-tabs__item', { hasText: tab }).first().click(); await page.waitForTimeout(1200);
                            await page.addStyleTag({ content: DIALOG_FULL });
                        },
                        crop: { tag: '.el-dialog', has: 'URL pública del libro' },
                        markers: name === 'rec-integrar-url' ? [
                            { n: 1, target: { tag: '*', text: 'Color primario', within: '.el-dialog' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Datos de la empresa', within: '.el-dialog' }, placement: 'left' },
                            { n: 3, target: { tag: '.el-tabs__item', has: 'URL pública del libro' }, placement: 'top-left' },
                            { n: 4, target: { tag: '*', text: 'Enlace público', within: '.el-dialog' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Abrir' }, placement: 'top-left' },
                        ] : name === 'rec-integrar-codigo' ? [
                            { n: 1, target: '.el-dialog pre', placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Copiar' }, placement: 'top-left' },
                        ] : [
                            { n: 1, target: { tag: 'button', has: 'Imprimir aviso' }, placement: 'left' },
                            { n: 2, target: { tag: 'button', has: 'Ver QR' }, placement: 'top-left' },
                            { n: 3, target: { tag: '*', text: 'Usar URL personalizada', within: '.el-dialog' }, placement: 'left' },
                        ],
                        maxWidth: 800,
                    })),
                    {
                        ...wBase,
                        name: 'rec-form-datos',
                        alt: 'Formulario público del Libro de Reclamaciones, paso Datos, con la consulta de un reclamo anterior (1), los pasos Datos, Bien y Detalle (2), Tipo y Número de documento (3), Nombre completo (4), Correo electrónico (5), Teléfono, Dirección y ubicación (6), Soy menor de edad (7) y Continuar (8)',
                        before: step1,
                        crop: ['.cf-header', { tag: 'button', has: 'Continuar' }],
                        markers: [
                            { n: 1, target: { tag: '*', text: '¿Ya presentó un reclamo? Consulte su estado aqui' }, placement: 'left' },
                            { n: 2, target: '.cf-step-item', placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Tipo de documento' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Nombre completo' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Correo electrónico' }, placement: 'left' },
                            { n: 6, target: { tag: 'label', text: 'Dirección' }, placement: 'left' },
                            { n: 7, target: { tag: '*', text: 'Soy menor de edad' }, placement: 'left' },
                            { n: 8, target: { tag: 'button', has: 'Continuar' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...wBase,
                        name: 'rec-form-bien',
                        alt: 'Paso Bien del formulario público con Tipo de bien Producto (1), Fecha de contratación (2), Descripción del bien o servicio (3), Cuenta con comprobante de pago (4) y los datos del comprobante: Moneda, Monto, Tipo de documento, Serie y N° de comprobante (5)',
                        before: step2,
                        crop: ['.cf-section-title', { tag: 'button', has: 'Continuar' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de bien' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Fecha de contratación' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Descripción del bien o servicio' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Cuenta con comprobante de pago' }, placement: 'left' },
                            { n: 5, target: { tag: 'label', text: 'Monto' }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...wBase,
                        name: 'rec-form-detalle',
                        alt: 'Paso Detalle del formulario público con Tipo de registro Reclamo o Queja (1), Canal de atención Tienda Ate (2), Detalle de la queja o reclamo (3), Resultado esperado (4), Adjuntar archivos (5), la declaración aceptada (6) y Enviar reclamo (7)',
                        before: step3,
                        crop: ['.cf-section-title', { tag: 'button', has: 'Enviar reclamo' }],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Tipo de registro' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Canal de atención' }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Detalle de la queja o reclamo' }, placement: 'left' },
                            { n: 4, target: { tag: 'label', text: 'Resultado esperado' }, placement: 'left' },
                            { n: 5, target: { tag: 'button', has: 'Adjuntar archivos' }, placement: 'left' },
                            { n: 6, target: '.cf-checkbox-row', placement: 'left' },
                            { n: 7, target: { tag: 'button', has: 'Enviar reclamo' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...wBase,
                        name: 'rec-registrado',
                        alt: 'Reclamo registrado con el código de seguimiento D377E (1), el plazo de 15 días hábiles (2) y Descargar constancia (PDF) (3)',
                        routes: async (page) => { await preloadTenantIcons(page); await portFix(page, true); },
                        before: async (page) => {
                            await step3(page);
                            await page.getByRole('button', { name: /Enviar reclamo/ }).click();
                            await page.getByText('¡Reclamo registrado!').waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                            await page.addStyleTag({ content: '.crd-overlay { background: transparent !important; } .cf-wrapper * { visibility: hidden !important; } .crd-overlay, .crd-overlay *, #docs-annotations, #docs-annotations * { visibility: visible !important; }' });
                        },
                        crop: '.crd-dialog',
                        markers: [
                            { n: 1, target: '.crd-code-box', placement: 'left' },
                            { n: 2, target: { tag: 'p', has: '15 días hábiles' }, placement: 'left' },
                            { n: 3, target: { tag: 'a', has: 'Descargar constancia' }, placement: 'left' },
                        ],
                        maxWidth: 700,
                    },
                    {
                        ...wBase,
                        name: 'rec-consulta',
                        alt: 'Consulta del reclamo X779H en el formulario público con el código y Verificar (1), el Estado Cerrado (2), la Resolución de la empresa (3) y Enviar respuesta para responder a la resolución (4)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1800 });
                            await page.locator('input[placeholder="Seleccione"]').first().waitFor({ timeout: 30000 });
                            await page.getByText('¿Ya presentó un reclamo?').click(); await page.waitForTimeout(600);
                            await page.locator('input[placeholder^="Ej:"]').fill('X779H');
                            await page.getByRole('button', { name: 'Verificar' }).click();
                            await page.getByText('Resolución de la empresa').waitFor({ timeout: 30000 }); await page.waitForTimeout(1200);
                        },
                        crop: [{ tag: '*', text: '¿Ya presentó un reclamo? Consulte su estado aqui' }, { tag: 'button', has: 'Enviar respuesta' }],
                        markers: [
                            { n: 1, target: { tag: 'button', has: 'Verificar' }, placement: 'left' },
                            { n: 2, target: { tag: '*', has: 'Estado:' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Resolución de la empresa' }, placement: 'left' },
                            { n: 4, target: { tag: 'button', has: 'Enviar respuesta' }, placement: 'top-left' },
                        ],
                        maxWidth: 900,
                    },
                ];
            })(),
            // Apps (/list-extras): página informativa con los módulos adicionales del plan.
            ...(() => {
                const AP_IMG = FACT_IMG('configuracion');
                const NARROW = DOC_CSS + ' #sidebar-left, .sidebar-left { visibility: hidden !important; } #styleSwitcher { display: none !important; }';
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        routes: preloadTenantIcons,
                        docImgDir: AP_IMG,
                        ready: '.tab-content-default',
                        css: NARROW + ' .tab-content-default { width: 1120px !important; max-width: 1120px !important; flex-wrap: wrap; }',
                        name: 'cfg-apps',
                        path: '/list-extras',
                        alt: 'Apps con la tarjeta de cada módulo adicional, como Hoteles (1), su estado Activo (2), el enlace Descárgala de la App Móvil (3) y Transporte en Próximamente (4)',
                        before: async (page) => { await page.setViewportSize({ width: 1440, height: 1400 }); await page.getByText('Transporte').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: ['.tab-content-default'],
                        markers: [
                            { n: 1, target: { tag: 'h3', text: 'Hoteles' }, placement: 'left' },
                            { n: 2, target: '.tab-content-default > div:first-child .badge', placement: 'left' },
                            { n: 3, target: { tag: 'a', text: 'Descárgala' }, placement: 'left' },
                            { n: 4, target: { tag: 'span', text: 'Próximamente' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Restaurante: la carta digital pública (/lista) con los platos publicados del demo.
            ...(() => {
                const R_IMG = FACT_IMG('rubros/restaurante');
                return [
                    {
                        ...base,
                        ...ANDINA_ADMIN,
                        routes: preloadTenantIcons,
                        docImgDir: R_IMG,
                        ready: '.category-grid',
                        css: DOC_CSS + ' .container { width: 1100px !important; max-width: 1100px !important; }',
                        name: 'rest-carta-digital',
                        path: '/lista',
                        alt: 'Carta digital con el logo de la empresa (1), el título La Carta (2), las categorías Bebidas, Platos de fondo y Entradas (3) y cada plato con su precio, por ejemplo Lomo saltado a S/ 28.00 (4)',
                        before: async (page) => { await page.waitForTimeout(2000); },
                        crop: ['.container'],
                        markers: [
                            { n: 1, target: '.content-logo img', placement: 'left' },
                            { n: 2, target: 'h1.title', placement: 'left' },
                            { n: 3, target: { tag: 'h2', text: 'Bebidas' }, placement: 'left' },
                            { n: 4, target: { tag: 'span', text: 'Lomo saltado' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
            // Ventas › Casos especiales: ICBPER (Bolsa plástica mediana BOL-001, S/ 0.20, ICBPER S/ 0.50) y retención del IGV
            // (cliente agente de retención Minera Santa Rosa S.A.A., RUC 20551239871, 40 Arroz Costeño Extra 5 kg = S/ 996.00).
            ...(() => {
                const CE_IMG = FACT_IMG('ventas/casos-especiales');
                const CSS = '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .ws-flotante, .minitour-fab { display: none !important; }';
                const docRoutes = async (page) => {
                    await preloadTenantIcons(page);
                    await page.addInitScript(() => { try { localStorage.setItem('tour_doc_generate_buttons', '2'); } catch (e) {} });
                };
                const invoice = (doc, product, qty) => async (page) => {
                    await page.waitForTimeout(2500);
                    const cli = page.locator('input[placeholder*="nombre o número de documento del cliente"]');
                    await cli.click(); await cli.type(doc.slice(0, 4), { delay: 80 }); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: doc }).first().click(); await page.waitForTimeout(1500);
                    await page.getByText('Agregar producto').first().click(); await page.waitForTimeout(2000);
                    await page.locator('.el-select-dropdown__item:visible', { hasText: product }).first().click(); await page.waitForTimeout(1200);
                    await page.mouse.click(5, 5);
                    const dlg = page.locator('.el-dialog:visible', { hasText: 'Agregar Producto o Servicio' }).last();
                    await dlg.locator('.form-group', { has: page.locator('label', { hasText: 'Cantidad' }) }).first().locator('input').first().fill(String(qty));
                    await page.keyboard.press('Tab'); await page.waitForTimeout(800);
                    await dlg.locator('button', { hasText: /Agregar/ }).last().click(); await page.waitForTimeout(1200);
                    const close = page.locator('.el-dialog__wrapper:visible button', { hasText: /^\s*Cerrar\s*$/ });
                    if (await close.count()) await close.last().click();
                    await page.waitForTimeout(1500);
                };
                const inv = { ...base, ...ANDINA_ADMIN, routes: docRoutes, docImgDir: CE_IMG, path: '/documents/create', ready: '.sidebar-left', css: CSS, maxWidth: 1100 };
                const cfg = { ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CE_IMG, path: '/advanced?tab=third', ready: '.el-tabs', css: CSS, maxWidth: 900 };
                const TAX_CARD = { tag: '.card-body', has: 'Impuestos y Tributación' };
                return [
                    {
                        ...cfg,
                        name: 'icbper-config',
                        alt: 'Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Impuesto bolsa plástica en 0.50 (1)',
                        before: async (page) => { await page.getByText('Impuesto bolsa plástica').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: TAX_CARD,
                        markers: [{ n: 1, target: { tag: 'label', has: 'Impuesto bolsa plástica' }, placement: 'left' }],
                    },
                    {
                        ...inv,
                        name: 'icbper-comprobante',
                        alt: 'Nuevo comprobante con 3 Bolsa plástica mediana (1), la fila ICBPER de S/ 1.50 (2) y el Total a pagar de S/ 2.10 (3)',
                        before: invoice('20512345678', 'Bolsa plástica', 3),
                        crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'th', text: 'Total' }, '.summary-list'],
                        markers: [
                            { n: 1, target: { tag: 'td', has: 'Bolsa plástica mediana' }, placement: 'left' },
                            { n: 2, target: { tag: 'span', text: 'ICBPER' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'Total a pagar' }, placement: 'left' },
                        ],
                    },
                    {
                        ...cfg,
                        name: 'ret-config',
                        alt: 'Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Porcentaje retención IGV en 3 (1)',
                        before: async (page) => { await page.getByText('Porcentaje retención IGV').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: TAX_CARD,
                        markers: [{ n: 1, target: { tag: 'label', has: 'Porcentaje retención IGV' }, placement: 'left' }],
                    },
                    {
                        ...inv,
                        name: 'ret-comprobante',
                        alt: 'Factura a Minera Santa Rosa S.A.A. con 40 Arroz Costeño Extra 5 kg (1), Importe total S/ 996.00 (2), M. retención (3%) de S/ 29.88 (3), Total a pagar S/ 966.12 (4) y el pago por S/ 966.12 (5)',
                        before: invoice('20551239871', 'Arroz Costeño Extra 5 kg', 40),
                        crop: [{ tag: 'th', text: 'Descripción' }, { tag: 'th', text: 'Total' }, '.summary-list', '.checkout-panel__payment'],
                        markers: [
                            { n: 1, target: { tag: 'td', has: 'Arroz Costeño' }, placement: 'left' },
                            { n: 2, target: { tag: '*', text: 'Importe total' }, placement: 'left' },
                            { n: 3, target: { tag: '*', text: 'M. retención (3%)' }, placement: 'left' },
                            { n: 4, target: { tag: '*', text: 'Total a pagar' }, placement: 'left' },
                            { n: 5, target: { tag: '*', text: 'Monto' }, placement: 'left' },
                        ],
                    },
                    {
                        ...inv,
                        name: 'puntos-04',
                        alt: 'Nuevo comprobante a Distribuidora El Progreso S.A.C. con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)',
                        before: async (page) => {
                            await invoice('20512345678', 'Arroz Costeño Extra 5 kg', 4)(page);
                            await page.waitForFunction(() => {
                                const vm = document.querySelector('.points-system .points-discount .el-input-number')?.__vue__;
                                return vm && vm.max >= 100 && !vm.inputNumberDisabled;
                            }, null, { timeout: 15000 });
                            await page.evaluate(() => document.querySelector('.points-system .points-discount .el-input-number').__vue__.setCurrentValue(100));
                            await page.waitForTimeout(1200);
                        },
                        crop: [{ tag: 'label', text: 'Cliente' }, '.points-system'],
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Puntos acumulados:' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Puntos por la compra:' }, placement: 'left' },
                            { n: 3, target: '.points-system .points-discount__row span', placement: 'left' },
                            { n: 4, target: { tag: 'p', has: 'Descuento por puntos', within: '.points-system' }, placement: 'left' },
                        ],
                        maxWidth: 800,
                    },
                    {
                        ...inv,
                        name: 'ret-informacion',
                        alt: 'Ventana Información Adicional con ¿Tiene retención de igv? activado (1)',
                        before: async (page) => {
                            await invoice('20551239871', 'Arroz Costeño Extra 5 kg', 40)(page);
                            await page.locator('button', { hasText: 'Información adicional' }).first().click(); await page.waitForTimeout(1500);
                        },
                        crop: ['.additional-information.show h3', { tag: '*', text: 'Mostrar términos y condiciones.', within: '.additional-information.show' }],
                        markers: [{ n: 1, target: { tag: '*', text: '¿Tiene retención de igv?' }, placement: 'left' }],
                        maxWidth: 500,
                    },
                ];
            })(),
            // Ventas › Casos especiales: consignados. Distribuidora El Progreso tiene la dirección secundaria Jr. Ica 820, Huancayo,
            // con el consignado Almacenes del Centro S.A.C. (RUC 20608745123).
            ...(() => {
                const CE_IMG = FACT_IMG('ventas/casos-especiales');
                const CSS = '#systemAdsToolbar { display: none !important; } header.header { visibility: hidden !important; } .ws-flotante, .minitour-fab { display: none !important; }';
                const DLGC = '.el-dialog__wrapper:not([style*="display: none"]) .el-dialog';
                const SEC = { tag: '.address-card', has: 'Dirección secundaria #1', within: DLGC };
                return [
                    {
                        ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CE_IMG, css: CSS,
                        name: 'consignados-config',
                        path: '/advanced?tab=second',
                        ready: '.el-tabs',
                        alt: 'Opción Habilitar consignados activada (1), en la tarjeta Productos y Stock de la pestaña Visual',
                        before: async (page) => { await page.getByText('Habilitar consignados').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500); },
                        crop: [{ tag: 'label', has: 'Mostrar detalle de Conjuntos' }, { tag: '.col-12', has: 'Habilitar consignados' }],
                        markers: [{ n: 1, target: { tag: '.col-12', has: 'Habilitar consignados' }, placement: 'left' }],
                        maxWidth: 800,
                    },
                    {
                        ...base, ...ANDINA_ADMIN, routes: preloadTenantIcons, docImgDir: CE_IMG, css: CSS,
                        name: 'consignados-cliente',
                        path: '/persons/customers',
                        ready: 'tbody tr',
                        alt: 'Pestaña Dirección de Distribuidora El Progreso con la Dirección secundaria #1: Ubigeo Huancayo (1), Dirección Jr. Ica 820, Huancayo (2), Teléfono (3), ¿Agregar consignado? marcado (4) y el Consignado Almacenes del Centro S.A.C. con [+ Nuevo] (5)',
                        before: async (page) => {
                            await page.setViewportSize({ width: 1280, height: 1600 });
                            await page.waitForTimeout(2500);
                            await page.locator('tbody tr', { hasText: 'Distribuidora El Progreso' }).first().locator('.btn-dropdown-toggle').click(); await page.waitForTimeout(800);
                            await page.locator('.el-dropdown-menu:visible li', { hasText: 'Editar' }).first().click(); await page.waitForTimeout(3000);
                            const d = page.locator(DLGC).last();
                            await d.locator('.el-tabs__item', { hasText: 'Dirección' }).first().click(); await page.waitForTimeout(1500);
                            await d.locator('.address-card', { hasText: 'Dirección secundaria #1' }).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
                        },
                        crop: SEC,
                        markers: [
                            { n: 1, target: { tag: 'label', has: 'Ubigeo', within: SEC }, placement: 'left' },
                            { n: 2, target: { tag: 'label', text: 'Dirección', within: SEC }, placement: 'left' },
                            { n: 3, target: { tag: 'label', text: 'Teléfono', within: SEC }, placement: 'left' },
                            { n: 4, target: { tag: '.el-checkbox', has: '¿Agregar consignado?', within: SEC }, placement: 'left' },
                            { n: 5, target: { tag: 'label', has: 'Consignado', within: SEC }, placement: 'left' },
                        ],
                        maxWidth: 900,
                    },
                    {
                        ...base, ...ANDINA_ADMIN, docImgDir: CE_IMG, css: CSS,
                        routes: async (page) => { await preloadTenantIcons(page); await page.addInitScript(() => { try { localStorage.setItem('tour_doc_generate_buttons', '2'); } catch (e) {} }); },
                        name: 'consignados-comprobante',
                        path: '/documents/create',
                        ready: '.sidebar-left',
                        alt: 'Nuevo comprobante a Distribuidora El Progreso S.A.C. (1) con el Consignado Almacenes del Centro S.A.C. (2) y su Dirección Jr. Ica 820, Huancayo (3)',
                        before: async (page) => {
                            await page.waitForTimeout(2500);
                            const cli = page.locator('input[placeholder*="nombre o número de documento del cliente"]');
                            await cli.click(); await cli.type('2051', { delay: 80 }); await page.waitForTimeout(2000);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Distribuidora El Progreso' }).first().click(); await page.waitForTimeout(2000);
                            const c = page.locator('.form-group', { has: page.locator('label', { hasText: 'Consignado' }) }).first();
                            await c.locator('.el-select').click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Almacenes del Centro' }).first().click(); await page.waitForTimeout(1500);
                            const dir = page.locator('.form-group', { has: page.locator('label.text-info', { hasText: 'Dirección' }) }).last();
                            await dir.locator('.el-select').click(); await page.waitForTimeout(800);
                            await page.locator('.el-select-dropdown__item:visible', { hasText: 'Jr. Ica' }).first().click(); await page.waitForTimeout(1000);
                            await page.mouse.click(5, 5);
                        },
                        crop: [{ tag: 'label', text: 'Cliente' }, { tag: 'label', text: 'Fec. Vencimiento' }, { tag: '.form-group', has: 'Consignado' }, '.form-group:has(> label.text-info):not(:has(a))'],
                        markers: [
                            { n: 1, target: { tag: 'label', text: 'Cliente' }, placement: 'left' },
                            { n: 2, target: { tag: 'label', has: 'Consignado' }, placement: 'left' },
                            { n: 3, target: { tag: 'label.text-info', text: 'Dirección' }, placement: 'left' },
                        ],
                        maxWidth: 1100,
                    },
                ];
            })(),
        ];
    })(),
];
