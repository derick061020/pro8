import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue2';
import laravel from 'laravel-vite-plugin';
import path from 'path';

/**
 * Junta en un solo CSS, cargado junto con la entrada, el CSS de todos los chunks
 * asíncronos de esa entrada (los componentes registrados con () => import()).
 *
 * Muchos .vue tienen <style> sin scoped que en la práctica es CSS global (ajustes
 * de Element UI, clases que usan otras vistas). Cuando todos los componentes iban
 * en app.js ese CSS siempre estaba en la página; al dividir el JS por componente,
 * cada CSS llegaría solo con su componente y otras vistas perderían estilos.
 * Así el JS se sigue descargando bajo demanda pero el CSS queda como antes.
 *
 * Corre antes de vite:build-import-analysis (enforce: 'post'), así que los
 * import() dinámicos ya no piden esos CSS por separado.
 */
function mergeAsyncCssIntoEntry(entry, name) {
  return {
    name: 'merge-async-css-into-entry',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
      const isEntry = (c) => c.isEntry && c.facadeModuleId
        && c.facadeModuleId.replace(/\\/g, '/').endsWith(entry);
      const target = chunks.find(isEntry);
      if (!target) return;

      const reach = (start, withDynamic) => {
        const seen = new Set([start.fileName]);
        const queue = [start];
        while (queue.length) {
          const chunk = queue.shift();
          const next = withDynamic ? [...chunk.imports, ...chunk.dynamicImports] : chunk.imports;
          for (const file of next) {
            if (!seen.has(file) && bundle[file] && bundle[file].type === 'chunk') {
              seen.add(file);
              queue.push(bundle[file]);
            }
          }
        }
        return seen;
      };

      // Chunks que también usa otra entrada (p. ej. marketplace): no se tocan.
      const shared = new Set();
      chunks.filter((c) => c.isEntry && c !== target)
        .forEach((c) => reach(c, true).forEach((f) => shared.add(f)));
      // El CSS de los imports estáticos ya se carga con la entrada.
      const staticSet = reach(target, false);

      // Orden en que el bundle único concatenaba el CSS: recorrido en profundidad
      // del grafo de módulos (imports estáticos y luego import(), en el orden del
      // código), dependencias primero. Cada chunk va en la posición de su primer
      // módulo. Las reglas sin scoped dependen de este orden.
      const rank = new Map();
      let position = 0;
      const visit = (id) => {
        if (rank.has(id)) return;
        rank.set(id, Infinity);
        const info = this.getModuleInfo(id);
        if (info) {
          info.importedIds.forEach(visit);
          info.dynamicallyImportedIds.forEach(visit);
        }
        rank.set(id, position++);
      };
      visit(target.facadeModuleId);
      const chunkRank = (file) => Math.min(...Object.keys(bundle[file].modules)
        .map((id) => (rank.has(id) ? rank.get(id) : Infinity)));
      const ordered = [...reach(target, true)]
        .filter((file) => !staticSet.has(file) && !shared.has(file))
        .sort((a, b) => chunkRank(a) - chunkRank(b));

      const moved = new Set();
      let css = '';
      for (const file of ordered) {
        const meta = bundle[file].viteMetadata;
        if (!meta || !meta.importedCss.size) continue;
        for (const cssFile of meta.importedCss) {
          if (!moved.has(cssFile) && bundle[cssFile]) {
            moved.add(cssFile);
            // @charset solo es válido al inicio del archivo: se quita y se pone uno.
            css += String(bundle[cssFile].source).replace(/^\s*@charset "UTF-8";\s*/i, '') + '\n';
          }
        }
        meta.importedCss.clear();
      }
      if (!css) return;

      css = '@charset "UTF-8";\n' + css;
      const ref = this.emitFile({ type: 'asset', name: `${name}.css`, source: css });
      target.viteMetadata.importedCss.add(this.getFileName(ref));

      // Borrar los CSS movidos que ya no referencia ningún chunk.
      const stillUsed = new Set();
      chunks.forEach((c) => c.viteMetadata && c.viteMetadata.importedCss.forEach((f) => stillUsed.add(f)));
      moved.forEach((f) => { if (!stillUsed.has(f)) delete bundle[f]; });
    },
  };
}


export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  server: {
    host: '127.0.0.1',
    port: 5173,
    cors: true,
    origin: process.env.APP_URL,
    strictPort: true,
  },
  plugins: [
    laravel({
      input: [
        'resources/js/system.js',
        'resources/js/app.js',
        'modules/ClaimsBook/Resources/assets/js/app.js',
        'modules/Ecommerce/Resources/assets/js/frontend/cart-app.js',
        'modules/Ecommerce/Resources/assets/js/frontend/product-social-app.js',
        // Bundle público del Marketplace: standalone, sin Element UI ni Bootstrap.
        'modules/Marketplace/Resources/assets/js/marketplace.js',
        // 'resources/sass/style.scss',
        // 'resources/sass/auth.scss'
      ],
      refresh: true,
    }),
    vue({
      template: {
        // No reescribir URLs absolutas (/logo/...) a imports
        transformAssetUrls: {
          base: null,
          includeAbsolute: false,
        },
      },
    }),
    mergeAsyncCssIntoEntry('resources/js/app.js', 'tenant-components'),
  ],
  experimental: {
    // URLs relativas (new URL('./x', import.meta.url)) en lo que referencia el JS.
    // Sin esto, al hacer import() de un componente el helper de preload de Vite
    // busca link[href="/build/assets/x.css"], no reconoce los <link> que pone
    // Laravel (con URL absoluta https://host/build/...) y vuelve a insertar el CSS
    // de vendor (Bootstrap, Element) al final, pisando el CSS de los componentes.
    // En modo relativo compara link.href (absoluto) contra la URL absoluta.
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === 'js') {
        return { relative: true };
      }
    },
  },
  resolve: {
    alias: {
      '@components': path.resolve(__dirname, 'resources/js/components'),
      '@views': path.resolve(__dirname, 'resources/js/views/tenant'),
      '@helpers': path.resolve(__dirname, 'resources/js/helpers'),
      '@mixins': path.resolve(__dirname, 'resources/js/mixins'),

      '@viewsModuleSale': path.resolve(__dirname, 'modules/Sale/Resources/assets/js/views'),
      '@viewsModuleFinance': path.resolve(__dirname, 'modules/Finance/Resources/assets/js/views'),
      '@viewsModulePurchase': path.resolve(__dirname, 'modules/Purchase/Resources/assets/js/views'),
      '@viewsModuleExpense': path.resolve(__dirname, 'modules/Expense/Resources/assets/js/views'),
      '@viewsModuleOrder': path.resolve(__dirname, 'modules/Order/Resources/assets/js/views'),
      '@viewsModuleAccount': path.resolve(__dirname, 'modules/Account/Resources/assets/js/views'),
      '@viewsModuleItem': path.resolve(__dirname, 'modules/Item/Resources/assets/js/views'),
      '@viewsModuleHotel': path.resolve(__dirname, 'modules/Hotel/Resources/assets/js/views'),
      '@viewsModuleDocumentary': path.resolve(__dirname, 'modules/DocumentaryProcedure/Resources/assets/js/views'),
      '@viewsModulePayment': path.resolve(__dirname, 'modules/Payment/Resources/assets/js/views'),
      '@viewsModuleMercadoPago': path.resolve(__dirname, 'modules/MercadoPago/Resources/assets/js/views'),
      '@viewsModuleSuscription': path.resolve(__dirname, 'modules/Suscription/Resources/assets/js/views'),
      '@viewsModuleMobileApp': path.resolve(__dirname, 'modules/MobileApp/Resources/assets/js/views'),
      '@viewsModuleLevelAccess': path.resolve(__dirname, 'modules/LevelAccess/Resources/assets/js/views'),
      '@viewsModuleReport': path.resolve(__dirname, 'modules/Report/Resources/assets/js/views'),
      '@componentsModuleReport': path.resolve(__dirname, 'modules/Report/Resources/assets/js/components'),
      '@viewsModuleInventory': path.resolve(__dirname, 'modules/Inventory/Resources/assets/js'),
      '@viewsModuleMultiUser': path.resolve(__dirname, 'modules/MultiUser/Resources/assets/js/views'),
      '@viewsModuleQrChatBuho': path.resolve(__dirname, 'modules/QrChatBuho/Resources/assets/js/views'),
      '@viewsModuleQrApi' : path.resolve(__dirname, 'modules/QrApi/Resources/assets/js/views'),
      '@viewsModuleCustomField' : path.resolve(__dirname, 'modules/CustomField/Resources/assets/js'),
      '@viewsModuleClaimsBook' : path.resolve(__dirname, 'modules/ClaimsBook/Resources/assets/js'),
      '@viewsModuleWebhook' : path.resolve(__dirname, 'modules/Webhook/Resources/assets/js'),
      '@viewsModuleSync' : path.resolve(__dirname, 'modules/Sync/Resources/assets/js'),
      '@viewsModuleMarketplace' : path.resolve(__dirname, 'modules/Marketplace/Resources/assets/js'),
      'vue': path.resolve(__dirname, 'node_modules/vue/dist/vue.esm.js'),
      '@ckeditor/ckeditor5-build-classic': path.resolve(__dirname, 'resources/js/ckeditor-shim.js'),
      '@viewsModuleRestaurant' : path.resolve(__dirname, 'modules/Restaurant/Resources/assets/js/views'),
      '@viewsModuleExtraServices' : path.resolve(__dirname, 'modules/ExtraServices/Resources/assets/js/views'),
    },
  },
};
});
