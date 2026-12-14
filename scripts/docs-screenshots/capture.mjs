// Genera las capturas de la documentación con un estilo uniforme.
// Uso: node scripts/docs-screenshots/capture.mjs [nombre ...] [--install]
//   nombre     solo esas capturas (p. ej. dashboard-2); sin nombres, todas
//   --install  copia el resultado a la carpeta de imágenes de la doc
//              (la primera vez mueve la imagen original a img/_old/)
// Lo normal es llamarlo desde run.sh (npm run docs:shots), que levanta el servidor.

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_URL, HOST, LOGIN, shots as panelShots } from './shots.config.mjs';
import { appShots } from './app-shots.mjs';

const shots = [...panelShots, ...appShots];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(HERE, 'out');

const STYLE = {
    air: 16, // aire alrededor del componente recortado
    padding: 32, // padding del lienzo
    light: { canvas: '#f4f4f5', shadow: '0 8px 24px rgba(0,0,0,.08)' },
    dark: { canvas: '#18181b', shadow: '0 8px 24px rgba(0,0,0,.4)' },
    accent: '#2563eb',
    // La doc muestra las imágenes a 800px (50rem); con el lienzo a ese ancho exacto todas se ven
    // a escala 1:1, con el mismo tamaño de texto y de marcadores y sin reescalado borroso
    width: 800,
};

// Oculta todo lo que no forma parte del componente explicado
const CLEAN_CSS = `
*, *::before, *::after {
    animation-duration: 0s !important; animation-delay: 0s !important;
    transition: none !important; caret-color: transparent !important;
}
* { scrollbar-width: none !important; }
::-webkit-scrollbar { display: none !important; }
.v-modal, .modal-backdrop { opacity: 0 !important; }
.el-message, .el-notification, .toast, .toast-container, .swal2-toast,
.phpdebugbar, #phpdebugbar, .sf-toolbar, .scroll-shadow,
.theme-sidebar, .theme-overlay,
iframe[src*="chat"], [id*="chat-widget"], [class*="chat-widget"], [class*="support-widget"],
#tidio-chat, .crisp-client, #hubspot-messages-iframe-container, .fb_dialog {
    display: none !important;
}
`;

// Busca el elemento de un target: selector CSS (primer elemento visible) u objeto
//   { text }  texto visible exacto (normalizado)    { has }  texto visible que lo contiene
//   { tag }   limita a esa etiqueta                 { within } selector del contenedor
// Con varios candidatos gana el más interno.
const FIND_SCRIPT = `window.__docsFind = (target) => {
    const visible = (el) => el.offsetWidth > 0 && el.offsetHeight > 0 && getComputedStyle(el).visibility !== 'hidden';
    if (typeof target === 'string') return [...document.querySelectorAll(target)].find(visible) || null;
    const scope = target.within ? window.__docsFind(target.within) : document;
    if (!scope) return null;
    // sin distinguir mayúsculas: text-transform cambia lo que devuelve innerText
    const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim().toLocaleLowerCase('es');
    const nodes = [...scope.querySelectorAll(target.tag || '*')].filter(visible);
    const match = (el) => (target.text !== undefined ? norm(el.innerText) === norm(target.text) : norm(el.innerText).includes(norm(target.has)));
    return nodes.reverse().find(match) || null;
};`;

// Anotaciones: elementos inyectados en el DOM y posicionados con getBoundingClientRect
async function annotate(page, { markers = [], highlights = [] }) {
    return page.evaluate(({ markers, highlights, accent }) => {
        const resolve = window.__docsFind;
        const layer = document.createElement('div');
        layer.id = 'docs-annotations';
        layer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none';
        document.body.appendChild(layer);

        const rects = [];
        const missing = [];
        for (const h of highlights) {
            const el = resolve(h);
            if (!el) { missing.push(JSON.stringify(h)); continue; }
            const r = el.getBoundingClientRect();
            const box = document.createElement('div');
            box.style.cssText = `position:absolute;box-sizing:border-box;left:${r.left + scrollX - 4}px;top:${r.top + scrollY - 4}px;`
                + `width:${r.width + 8}px;height:${r.height + 8}px;border:2px solid ${accent};border-radius:6px;background:rgba(37,99,235,.08)`;
            layer.appendChild(box);
            rects.push(box.getBoundingClientRect());
        }
        for (const m of markers) {
            const el = resolve(m.target);
            if (!el) { missing.push(JSON.stringify(m.target)); continue; }
            const r = el.getBoundingClientRect();
            const size = 22;
            // Por defecto el círculo queda justo encima del encabezado/campo;
            // 'top-left' lo centra en la esquina del campo (formularios con campos apilados)
            // y 'left' lo deja a la izquierda, a media altura (casillas y switches);
            // 'right' a la derecha del texto (títulos pegados al borde de la pantalla de la app)
            const corner = m.placement === 'top-left';
            const left = m.placement === 'left';
            const right = m.placement === 'right';
            // el borde del texto, no el de la caja: en la app los textos ocupan toda la fila
            const range = document.createRange();
            range.selectNodeContents(el);
            const textRight = Math.min(r.right, range.getBoundingClientRect().right);
            const cx = (corner ? r.left : left ? r.left - size / 2 - 8 : right ? textRight + size / 2 + 8 : r.left + r.width / 2) + (m.dx || 0);
            const cy = m.placement === 'center' || left || right ? r.top + r.height / 2 : corner ? r.top : r.top - size / 2 - 4;
            const dot = document.createElement('div');
            dot.textContent = String(m.n);
            dot.style.cssText = `position:absolute;box-sizing:content-box;left:${cx + scrollX - size / 2 - 2}px;top:${cy + (m.dy || 0) + scrollY - size / 2 - 2}px;`
                + `width:${size}px;height:${size}px;border-radius:50%;background:${accent};border:2px solid #fff;color:#fff;`
                + 'font:600 12px/22px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;text-align:center;'
                + 'box-shadow:0 1px 3px rgba(0,0,0,.2)';
            layer.appendChild(dot);
            rects.push(dot.getBoundingClientRect());
        }
        return { rects: rects.map((r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height })), missing };
    }, { markers, highlights, accent: STYLE.accent });
}

// Mide el área (componente + anotaciones). El panel hace scroll en contenedores internos,
// así que si el área no cabe en el viewport de 1280×800 se amplía el viewport solo para
// esta captura y se vuelve a medir.
async function layout(page, shot) {
    for (let attempt = 0; attempt < 3; attempt++) {
        await page.evaluate(() => { document.getElementById('docs-annotations')?.remove(); window.scrollTo(0, 0); });
        const { rects, missing } = await annotate(page, shot);
        if (missing.length) throw new Error(`Anotaciones sin elemento: ${missing.join(', ')}`);
        const targets = await Promise.all([].concat(shot.crop).map((sel) => rectOf(page, sel)));
        const area = union([...targets, ...rects]);
        const vp = page.viewportSize();
        const needW = Math.max(vp.width, Math.ceil(area.x + area.w + STYLE.air));
        const needH = Math.max(vp.height, Math.ceil(area.y + area.h + STYLE.air));
        // Un componente a todo lo ancho (p. ej. la cabecera fija) no deja aire a la derecha:
        // el aire se recorta en el borde del viewport en vez de ampliarlo sin fin
        const fullWidth = area.x <= 0 && area.x + area.w >= vp.width - 1;
        if ((needW === vp.width || fullWidth) && needH === vp.height) {
            const clip = {
                x: Math.max(0, Math.floor(area.x - STYLE.air)),
                y: Math.max(0, Math.floor(area.y - STYLE.air)),
            };
            clip.width = Math.min(vp.width, Math.ceil(area.x + area.w + STYLE.air)) - clip.x;
            clip.height = Math.min(vp.height, Math.ceil(area.y + area.h + STYLE.air)) - clip.y;
            return { clip, rects };
        }
        await page.setViewportSize({ width: fullWidth ? vp.width : needW, height: needH });
        await page.waitForTimeout(300);
    }
    throw new Error('El área a capturar no se estabiliza al ampliar el viewport');
}

// shot.screen: la pantalla completa del celular, sin aire ni ampliar el viewport (la app se
// adapta al tamaño de la ventana y cambiaría al ampliarlo)
async function screenLayout(page, shot) {
    await page.evaluate(() => document.getElementById('docs-annotations')?.remove());
    const { missing } = await annotate(page, shot);
    if (missing.length) throw new Error(`Anotaciones sin elemento: ${missing.join(', ')}`);
    const { width, height } = page.viewportSize();
    return { clip: { x: 0, y: 0, width, height } };
}

async function rectOf(page, selector) {
    const r = await page.evaluate((sel) => {
        const el = window.__docsFind(sel);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height };
    }, selector);
    if (!r) throw new Error(`No se encontró el elemento a recortar: ${JSON.stringify(selector)}`);
    return r;
}

function union(rects) {
    const x1 = Math.min(...rects.map((r) => r.x));
    const y1 = Math.min(...rects.map((r) => r.y));
    const x2 = Math.max(...rects.map((r) => r.x + r.w));
    const y2 = Math.max(...rects.map((r) => r.y + r.h));
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

// Coloca la captura en el lienzo (claro u oscuro) y devuelve el PNG final
async function frame(framePage, png, cssWidth, cssHeight, theme, radius = 8) {
    const t = STYLE[theme];
    // Un componente más ancho que el lienzo se reduce para caber (se avisa al capturar)
    const fit = Math.min(1, (STYLE.width - 2 * STYLE.padding) / cssWidth);
    cssWidth = Math.round(cssWidth * fit);
    cssHeight = Math.round(cssHeight * fit);
    await framePage.setContent(`<!doctype html><html><body style="margin:0;background:${t.canvas}">
        <div id="canvas" style="display:flex;justify-content:center;box-sizing:border-box;width:${STYLE.width}px;padding:${STYLE.padding}px;background:${t.canvas}">
          <img src="data:image/png;base64,${png.toString('base64')}" style="display:block;width:${cssWidth}px;height:${cssHeight}px;
            border-radius:${radius}px;outline:1px solid rgba(0,0,0,.08);outline-offset:-1px;box-shadow:${t.shadow}">
        </div></body></html>`);
    await framePage.waitForLoadState('load');
    return framePage.locator('#canvas').screenshot({ animations: 'disabled' });
}

function optimize(file) {
    try {
        execFileSync('oxipng', ['-o', '4', '--strip', 'safe', '-q', file]);
    } catch (e) {
        console.warn(`  oxipng no disponible (${e.message.split('\n')[0]}); se deja sin optimizar`);
        return;
    }
    if (fs.statSync(file).size > 300 * 1024) {
        try {
            execFileSync('pngquant', ['--quality=80-95', '--speed', '1', '--force', '--skip-if-larger', '--output', file, file]);
        } catch (e) {
            // pngquant devuelve 98/99 cuando no puede mejorar: se deja el PNG de oxipng
        }
    }
}

// Espera a que la red quede inactiva sin fallar si el panel sigue con peticiones periódicas
async function settle(page, timeout = 10000) {
    await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
}

// shot.baseUrl / shot.login permiten capturar el facturador de una empresa (tenant)
async function login(page, shot) {
    const base = shot.baseUrl || BASE_URL;
    const credentials = shot.login || LOGIN;
    await page.goto(`${base}/login`);
    await page.fill('input[name=email]', credentials.email);
    await page.fill('input[name=password]', credentials.password);
    await Promise.all([
        page.waitForURL((url) => !url.pathname.startsWith('/login')),
        page.click('button[type=submit]'),
    ]);
}

async function main() {
    const args = process.argv.slice(2);
    const install = args.includes('--install');
    const only = args.filter((a) => !a.startsWith('--'));
    const selected = only.length ? shots.filter((s) => only.includes(s.name)) : shots;
    if (only.length && selected.length !== only.length) {
        throw new Error(`Capturas desconocidas: ${only.filter((n) => !shots.some((s) => s.name === n)).join(', ')}`);
    }
    fs.mkdirSync(OUT_DIR, { recursive: true });

    // También los subdominios de las empresas de demo (andina.pro9.test…)
    const browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP *.${HOST} 127.0.0.1`] });
    const contextOptions = {
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 2,
        locale: 'es-PE',
        timezoneId: 'America/Lima',
        reducedMotion: 'reduce',
    };
    const framePage = await (await browser.newContext({ ...contextOptions, viewport: { width: 1600, height: 800 } })).newPage();
    let failures = 0;

    for (const shot of selected) {
        // Contexto nuevo por captura: sin estado de menús, columnas ni modales previos
        // shot.context: viewport de celular y demás opciones de las capturas de la app
        const context = await browser.newContext({ ...contextOptions, ...shot.context });
        await context.addInitScript(FIND_SCRIPT);
        const page = await context.newPage();
        try {
            // shot.setup reemplaza el login del panel (la app entra y navega por su cuenta)
            if (shot.setup) await shot.setup(page, context);
            else await login(page, shot);
            // routes: respuestas simuladas, para pantallas que dependen del servidor real (git, APIs)
            if (shot.routes) await shot.routes(page);
            if (shot.path) await page.goto(`${shot.baseUrl || BASE_URL}${shot.path}`);
            await settle(page);
            await page.addStyleTag({ content: CLEAN_CSS + (shot.css || '') });
            if (shot.ready) await page.waitForSelector(shot.ready, { state: 'visible' });
            if (shot.before) await shot.before(page);
            await settle(page);
            // keepMouse: menús que se abren con hover se cierran si el mouse se aleja
            if (!shot.keepMouse) await page.mouse.move(0, 0);
            await page.waitForTimeout(400);

            const { clip } = shot.screen ? await screenLayout(page, shot) : await layout(page, shot);
            const maxWidth = STYLE.width - 2 * STYLE.padding;
            if (clip.width > maxWidth) {
                console.warn(`  ${shot.name}: ${clip.width}px de ancho, supera el máximo de ${maxWidth}px (se reducirá para caber)`);
            }

            const raw = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' });
            for (const theme of ['light', 'dark']) {
                const file = path.join(OUT_DIR, `${shot.name}${theme === 'dark' ? '-dark' : ''}.png`);
                fs.writeFileSync(file, await frame(framePage, raw, clip.width, clip.height, theme, shot.radius));
                optimize(file);
                console.log(`  ${path.relative(process.cwd(), file)}  ${STYLE.width}px CSS (componente ${clip.width}px)  ${Math.round(fs.statSync(file).size / 1024)} KB`);
            }
            if (install) installShot(shot);
        } catch (e) {
            failures++;
            console.error(`✗ ${shot.name}: ${e.message}`);
            await page.screenshot({ path: path.join(OUT_DIR, `_error-${shot.name}.png`), fullPage: true }).catch(() => {});
        } finally {
            await context.close();
        }
    }

    await browser.close();
    if (failures) process.exit(1);
}

function installShot(shot) {
    const imgDir = path.resolve(HERE, '../..', shot.docImgDir);
    const backupDir = path.join(imgDir, '_old');
    fs.mkdirSync(imgDir, { recursive: true });
    for (const suffix of ['', '-dark']) {
        const name = `${shot.name}${suffix}.png`;
        const target = path.join(imgDir, name);
        if (suffix === '' && fs.existsSync(target) && !fs.existsSync(path.join(backupDir, name))) {
            fs.mkdirSync(backupDir, { recursive: true });
            fs.renameSync(target, path.join(backupDir, name));
        }
        fs.copyFileSync(path.join(OUT_DIR, name), target);
    }
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
