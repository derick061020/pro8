// Paletas de /public/json/themes. Las piden dom-fixes.js (aplicar el tema al
// cargar) y configurations/visual.vue (selector de estilos del header) en la
// misma página: se descarga una sola vez por página.
// cache: 'no-cache' revalida con el servidor (304 si no cambió) en lugar de
// saltarse la caché con ?v=Date.now().
const loaded = {}

function loadJson(file) {
    if (!loaded[file]) {
        loaded[file] = fetch(`/json/themes/${file}`, { cache: 'no-cache' })
            .then((response) => response.json())
            .catch((error) => {
                delete loaded[file]
                throw error
            })
    }
    return loaded[file]
}

export const loadThemesJson = () => loadJson('themes.json')
export const loadBlackThemesJson = () => loadJson('black-themes.json')
