(function () {
    var sidebar = document.getElementById('docs-sidebar');
    var toggle = document.getElementById('docs-menu-toggle');
    var backdrop = document.getElementById('docs-sidebar-backdrop');
    var collapse = document.getElementById('docs-sidebar-collapse');
    var expand = document.getElementById('docs-sidebar-expand');
    var themeToggle = document.getElementById('docs-theme-toggle');
    var themeColor = document.getElementById('docs-theme-color');
    var searchRoot = document.getElementById('docs-search');
    var searchOpen = document.getElementById('docs-search-open');
    var searchInput = document.getElementById('docs-search-input');
    var searchResults = document.getElementById('docs-search-results');
    var searchIndex = null;
    var searchIndexPromise = null;
    var activeResult = -1;
    var visibleResults = [];

    function setMobileOpen(open) {
        if (!sidebar) return;
        sidebar.classList.toggle('is-open', open);
        document.body.classList.toggle('docs-sidebar-open', open);
        if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (backdrop) backdrop.hidden = !open;
    }

    function setSidebarCollapsed(collapsed) {
        document.body.classList.toggle('docs-sidebar-collapsed', collapsed);
        if (expand) expand.hidden = !collapsed;
        try {
            localStorage.setItem('docs-sidebar-collapsed', collapsed ? '1' : '0');
        } catch (e) {}
    }

    if (toggle && sidebar) {
        toggle.addEventListener('click', function () {
            setMobileOpen(!sidebar.classList.contains('is-open'));
        });
    }
    if (backdrop) {
        backdrop.addEventListener('click', function () { setMobileOpen(false); });
    }

    try {
        if (localStorage.getItem('docs-sidebar-collapsed') === '1') {
            setSidebarCollapsed(true);
        }
    } catch (e) {}

    if (collapse) {
        collapse.addEventListener('click', function () { setSidebarCollapsed(true); });
    }
    if (expand) {
        expand.addEventListener('click', function () { setSidebarCollapsed(false); });
    }

    if (sidebar) {
        sidebar.addEventListener('click', function (event) {
            var button = event.target.closest('.docs-menu__chevron');
            if (!button) return;
            event.preventDefault();
            event.stopPropagation();
            var item = button.closest('[data-docs-item]');
            if (!item) return;
            var open = !item.classList.contains('is-open');

            if (open) {
                // Modo acordeón: cerrar las otras secciones abiertas en el mismo nivel
                var parentList = item.parentElement;
                if (parentList) {
                    var siblings = parentList.querySelectorAll(':scope > [data-docs-item].is-open');
                    siblings.forEach(function (sibling) {
                        if (sibling !== item) {
                            sibling.classList.remove('is-open');
                            var sibBtn = sibling.querySelector(':scope > .docs-menu__row .docs-menu__chevron');
                            if (sibBtn) sibBtn.setAttribute('aria-expanded', 'false');
                            var sibChildren = sibling.querySelector(':scope > [data-docs-children]');
                            if (sibChildren) sibChildren.hidden = true;
                        }
                    });
                }
            }

            item.classList.toggle('is-open', open);
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
            var children = item.querySelector(':scope > [data-docs-children]');
            if (children) children.hidden = !open;
        });
    }

    var filter = document.getElementById('docs-sidebar-filter');
    if (filter && sidebar) {
        filter.addEventListener('input', function () {
            // Sin tildes ni mayúsculas: los atributos data-docs-* ya vienen normalizados igual
            var q = this.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            var items = sidebar.querySelectorAll('[data-docs-item]');
            if (!q) {
                items.forEach(function (el) { el.hidden = false; });
                items.forEach(function (el) {
                    var children = el.querySelector(':scope > [data-docs-children]');
                    if (!children) return;
                    var open = el.classList.contains('is-current') || el.classList.contains('is-open');
                    children.hidden = !open;
                    var chevron = el.querySelector(':scope > .docs-menu__row .docs-menu__chevron');
                    if (chevron) chevron.setAttribute('aria-expanded', open ? 'true' : 'false');
                });
                return;
            }
            items.forEach(function (el) {
                // Cada guía coincide por su nombre, su título o su descripción; las categorías, por su nombre
                var selfMatch = (el.getAttribute('data-docs-search') || '').indexOf(q) !== -1;
                var descendantMatch = false;
                el.querySelectorAll('[data-docs-item]').forEach(function (child) {
                    if ((child.getAttribute('data-docs-search') || '').indexOf(q) !== -1) {
                        descendantMatch = true;
                    }
                });
                var ancestorMatch = false;
                var ancestor = el.parentElement ? el.parentElement.closest('[data-docs-item]') : null;
                while (ancestor) {
                    if ((ancestor.getAttribute('data-docs-label') || '').indexOf(q) !== -1) {
                        ancestorMatch = true;
                        break;
                    }
                    ancestor = ancestor.parentElement ? ancestor.parentElement.closest('[data-docs-item]') : null;
                }
                var match = selfMatch || descendantMatch || ancestorMatch;
                el.hidden = !match;
                var children = el.querySelector(':scope > [data-docs-children]');
                if (children && match) {
                    children.hidden = false;
                    el.classList.add('is-open');
                }
            });
        });
    }

    function currentTheme() {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function applyTheme(theme, persist) {
        document.documentElement.setAttribute('data-theme', theme);
        if (themeColor) themeColor.content = theme === 'dark' ? '#09090b' : '#ffffff';
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
        }
        if (persist) {
            try { localStorage.setItem('docs-theme', theme); } catch (e) {}
        }
    }

    applyTheme(currentTheme(), false);

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
        });
    }

    try {
        if (!localStorage.getItem('docs-theme') && window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
                if (localStorage.getItem('docs-theme')) return;
                applyTheme(event.matches ? 'dark' : 'light', false);
            });
        }
    } catch (e) {}

    document.querySelectorAll('[data-docs-hotkey]').forEach(function (el) {
        var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
        el.textContent = isMac ? '⌘K' : 'Ctrl K';
    });

    var article = document.getElementById('docs-article');
    var toc = document.getElementById('docs-toc');
    var tocNav = document.getElementById('docs-toc-nav');
    var headings = [];

    if (article && toc && tocNav) {
        headings = Array.prototype.slice.call(article.querySelectorAll('h2, h3'));
        if (headings.length) {
            var list = document.createElement('ul');
            headings.forEach(function (heading) {
                if (!heading.id) {
                    heading.id = heading.textContent.trim().toLowerCase()
                        .replace(/[^a-z0-9áéíóúüñ]+/gi, '-')
                        .replace(/^-|-$/g, '');
                }
                var item = document.createElement('li');
                item.className = heading.tagName === 'H3' ? 'is-h3' : '';
                var link = document.createElement('a');
                link.href = '#' + heading.id;
                link.textContent = heading.textContent.trim();
                item.appendChild(link);
                list.appendChild(item);
            });
            tocNav.appendChild(list);
            toc.hidden = false;

            var tocLinks = tocNav.querySelectorAll('a');
            function updateSpy() {
                var marker = window.scrollY + 90;
                var current = headings[0];
                headings.forEach(function (heading) {
                    var top = heading.getBoundingClientRect().top + window.scrollY;
                    if (top <= marker) current = heading;
                });
                tocLinks.forEach(function (link) {
                    link.classList.toggle('is-active', current && link.getAttribute('href') === '#' + current.id);
                });
            }
            updateSpy();
            window.addEventListener('scroll', updateSpy, { passive: true });
        }
    }

    if (article) {
        article.querySelectorAll('pre').forEach(function (pre) {
            if (pre.parentElement && pre.parentElement.classList.contains('docs-pre-wrap')) return;
            var wrap = document.createElement('div');
            wrap.className = 'docs-pre-wrap';
            pre.parentNode.insertBefore(wrap, pre);
            wrap.appendChild(pre);
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'docs-copy';
            button.textContent = 'Copiar';
            button.addEventListener('click', function () {
                var text = pre.innerText || '';
                var done = function () {
                    button.textContent = 'Copiado';
                    button.classList.add('is-copied');
                    setTimeout(function () {
                        button.textContent = 'Copiar';
                        button.classList.remove('is-copied');
                    }, 1600);
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(done).catch(function () {
                        fallbackCopy(text, done);
                    });
                } else {
                    fallbackCopy(text, done);
                }
            });
            wrap.appendChild(button);
        });
        mountRequestSamples(article);
    }

    function mountRequestSamples(article) {
        var endpoint = article.querySelector('.docs-endpoint');
        if (!endpoint || article.querySelector('.docs-samples')) return;

        var methodEl = endpoint.querySelector('.docs-http-method');
        var pathEl = endpoint.querySelector('code');
        if (!methodEl || !pathEl) return;

        var method = methodEl.textContent.trim().toUpperCase();
        var path = pathEl.textContent.trim();
        if (path.charAt(0) !== '/') path = '/' + path;

        var isSystem = window.location.pathname.indexOf('/docs/api/system') === 0;
        var origin = isSystem ? 'https://tudominio.com' : 'https://miempresa.tudominio.com';
        var url = origin + path;
        var token = isSystem ? '<system_token>' : '<api_token>';

        var intro = '';
        var node = endpoint.nextElementSibling;
        while (node && node.tagName !== 'H2') {
            intro += ' ' + (node.innerText || '');
            node = node.nextElementSibling;
        }
        var needsAuth = /bearer/i.test(intro) && !/ninguna|pública|publico|sin token|no requiere/i.test(intro);

        var bodyText = '';
        var cuerpo = document.getElementById('cuerpo');
        if (cuerpo) {
            node = cuerpo.nextElementSibling;
            while (node && node.tagName !== 'H2') {
                var pre = node.tagName === 'PRE' ? node : node.querySelector('pre');
                if (pre) {
                    var raw = (pre.innerText || '').trim();
                    if (raw.charAt(0) === '{' || raw.charAt(0) === '[') {
                        bodyText = raw;
                        break;
                    }
                }
                node = node.nextElementSibling;
            }
        }

        var parsed = null;
        if (bodyText) {
            try { parsed = JSON.parse(bodyText); } catch (e) { parsed = null; }
        }
        var pretty = parsed ? JSON.stringify(parsed, null, 2) : bodyText;

        var samples = [
            { id: 'javascript', label: 'JavaScript', code: sampleFetch(method, url, pretty, needsAuth, token) },
            { id: 'node', label: 'Node.js', code: sampleAxios(method, url, pretty, needsAuth, token) },
            { id: 'php', label: 'PHP', code: samplePhp(method, url, pretty, needsAuth, token) },
            { id: 'python', label: 'Python', code: samplePython(method, url, parsed, pretty, needsAuth, token) },
            { id: 'httpclient', label: 'HttpClient', code: sampleHttpClient(method, url, pretty, needsAuth, token) },
            { id: 'restsharp', label: 'RestSharp', code: sampleRestSharp(method, url, pretty, needsAuth, token) }
        ];

        var panel = document.createElement('div');
        panel.className = 'docs-samples';
        var title = document.createElement('p');
        title.className = 'docs-samples__title';
        title.textContent = 'Ejemplo de la consulta';
        panel.appendChild(title);

        var tabs = document.createElement('div');
        tabs.className = 'docs-samples__tabs';
        tabs.setAttribute('role', 'tablist');
        var code = document.createElement('code');
        var pre = document.createElement('pre');
        pre.appendChild(code);
        var copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'docs-copy';
        copy.textContent = 'Copiar';
        var frame = document.createElement('div');
        frame.className = 'docs-pre-wrap docs-samples__frame';
        frame.appendChild(pre);
        frame.appendChild(copy);

        function show(sample, button) {
            code.textContent = sample.code;
            tabs.querySelectorAll('button').forEach(function (item) {
                item.classList.toggle('is-active', item === button);
                item.setAttribute('aria-selected', item === button ? 'true' : 'false');
            });
        }

        samples.forEach(function (sample, index) {
            var button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('role', 'tab');
            button.textContent = sample.label;
            if (index === 0) button.className = 'is-active';
            button.addEventListener('click', function () { show(sample, button); });
            tabs.appendChild(button);
        });

        copy.addEventListener('click', function () {
            var text = code.textContent || '';
            var done = function () {
                copy.textContent = 'Copiado';
                copy.classList.add('is-copied');
                setTimeout(function () {
                    copy.textContent = 'Copiar';
                    copy.classList.remove('is-copied');
                }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
            } else {
                fallbackCopy(text, done);
            }
        });

        panel.appendChild(tabs);
        panel.appendChild(frame);
        show(samples[0], tabs.querySelector('button'));
        endpoint.insertAdjacentElement('afterend', panel);
    }

    function authHeaders(needsAuth, token, asJs) {
        var lines = [];
        if (needsAuth) lines.push(asJs ? "    'Authorization': 'Bearer " + token + "'," : 'Authorization: Bearer ' + token);
        lines.push(asJs ? "    'Accept': 'application/json'" : 'Accept: application/json');
        return lines;
    }

    function sampleFetch(method, url, pretty, needsAuth, token) {
        var headers = [];
        if (needsAuth) headers.push("    'Authorization': 'Bearer " + token + "',");
        headers.push("    'Accept': 'application/json'" + (pretty ? ',' : ''));
        if (pretty) headers.push("    'Content-Type': 'application/json'");
        var lines = [
            "const response = await fetch('" + url + "', {",
            "  method: '" + method + "',",
            '  headers: {',
            headers.join('\n'),
            '  }' + (pretty ? ',' : '')
        ];
        if (pretty) {
            lines.push('  body: JSON.stringify(' + indentBlock(pretty, 2) + ')');
        }
        lines.push('});', '', 'const data = await response.json();', 'console.log(data);');
        return lines.join('\n');
    }

    function sampleAxios(method, url, pretty, needsAuth, token) {
        var headers = [];
        if (needsAuth) headers.push("    'Authorization': 'Bearer " + token + "',");
        headers.push("    'Accept': 'application/json'" + (pretty ? ',' : ''));
        if (pretty) headers.push("    'Content-Type': 'application/json'");
        var lines = [
            "const axios = require('axios');",
            '',
            'const response = await axios({',
            "  method: '" + method.toLowerCase() + "',",
            "  url: '" + url + "',",
            '  headers: {',
            headers.join('\n'),
            '  }' + (pretty ? ',' : '')
        ];
        if (pretty) lines.push('  data: ' + indentBlock(pretty, 2));
        lines.push('});', '', 'console.log(response.data);');
        return lines.join('\n');
    }

    function samplePhp(method, url, pretty, needsAuth, token) {
        var headers = ["    'Accept: application/json'"];
        if (needsAuth) headers.unshift("    'Authorization: Bearer " + token + "'");
        if (pretty) headers.push("    'Content-Type: application/json'");
        var lines = [
            "<?php",
            "",
            "$ch = curl_init('" + url + "');",
            "curl_setopt_array($ch, [",
            "    CURLOPT_CUSTOMREQUEST => " + phpString(method) + ","
        ];
        if (pretty) {
            lines.push("    CURLOPT_POSTFIELDS => <<<'JSON'");
            lines.push(pretty);
            lines.push("JSON,");
        }
        lines.push(
            "    CURLOPT_HTTPHEADER => [",
            headers.join(",\n"),
            "    ],",
            "    CURLOPT_RETURNTRANSFER => true,",
            "]);",
            "",
            "$body = curl_exec($ch);",
            "$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);",
            "curl_close($ch);",
            "",
            "echo $status, PHP_EOL, $body;"
        );
        return lines.join("\n");
    }

    function samplePython(method, url, parsed, pretty, needsAuth, token) {
        var headers = ["    'Accept': 'application/json'"];
        if (needsAuth) headers.unshift("    'Authorization': 'Bearer " + token + "'");
        var lines = ['import requests', '', 'response = requests.request(', "    '" + method + "',", "    '" + url + "',", '    headers={', headers.join(',\n'), '    }' + (parsed ? ',' : '')];
        if (parsed) lines.push('    json=' + indentBlock(toPython(parsed, 4), 4));
        else if (pretty) lines.push('    data=' + phpString(pretty) );
        lines.push(')', '', 'print(response.status_code)', 'print(response.text)');
        return lines.join('\n');
    }

    function sampleHttpClient(method, url, pretty, needsAuth, token) {
        var lines = [
            'var client = new HttpClient();',
            'var request = new HttpRequestMessage(HttpMethod.' + httpMethod(method) + ', "' + url + '");',
            'request.Headers.Add("Accept", "application/json");'
        ];
        if (needsAuth) lines.push('request.Headers.Add("Authorization", "Bearer ' + token + '");');
        if (pretty) {
            lines.push('var content = new StringContent("""');
            lines.push(pretty);
            lines.push('""", Encoding.UTF8, "application/json");');
            lines.push('request.Content = content;');
        }
        lines.push('var response = await client.SendAsync(request);', 'response.EnsureSuccessStatusCode();', 'Console.WriteLine(await response.Content.ReadAsStringAsync());');
        return lines.join('\n');
    }

    function sampleRestSharp(method, url, pretty, needsAuth, token) {
        var origin = url.replace(/^(https?:\/\/[^/]+).*$/, '$1');
        var path = url.slice(origin.length) || '/';
        var lines = [
            'var client = new RestClient("' + origin + '");',
            'var request = new RestRequest("' + path + '", Method.' + restMethod(method) + ');',
            'request.AddHeader("Accept", "application/json");'
        ];
        if (needsAuth) lines.push('request.AddHeader("Authorization", "Bearer ' + token + '");');
        if (pretty) {
            lines.push('request.AddStringBody("""');
            lines.push(pretty);
            lines.push('""", ContentType.Json);');
        }
        lines.push('var response = await client.ExecuteAsync(request);', 'Console.WriteLine(response.Content);');
        return lines.join('\n');
    }

    function httpMethod(method) {
        var map = { GET: 'Get', POST: 'Post', PUT: 'Put', PATCH: 'Patch', DELETE: 'Delete' };
        return map[method] || 'Post';
    }

    function restMethod(method) {
        return httpMethod(method);
    }

    function phpString(value) {
        return "'" + String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
    }

    function indentBlock(text, spaces) {
        var pad = new Array(spaces + 1).join(' ');
        return String(text).split('\n').map(function (line, index) {
            return index === 0 ? line : pad + line;
        }).join('\n');
    }

    function toPython(value, indent) {
        var pad = new Array(indent + 1).join(' ');
        var inner = new Array(indent + 5).join(' ');
        if (value === null) return 'None';
        if (typeof value === 'boolean') return value ? 'True' : 'False';
        if (typeof value === 'number') return String(value);
        if (typeof value === 'string') return JSON.stringify(value);
        if (Array.isArray(value)) {
            if (!value.length) return '[]';
            return '[\n' + value.map(function (item) {
                return inner + toPython(item, indent + 4);
            }).join(',\n') + '\n' + pad + ']';
        }
        var keys = Object.keys(value);
        if (!keys.length) return '{}';
        return '{\n' + keys.map(function (key) {
            return inner + JSON.stringify(key) + ': ' + toPython(value[key], indent + 4);
        }).join(',\n') + '\n' + pad + '}';
    }

    function fallbackCopy(text, done) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(area);
        done();
    }

    function loadSearchIndex() {
        if (searchIndex) return Promise.resolve(searchIndex);
        if (searchIndexPromise) return searchIndexPromise;
        searchIndexPromise = fetch('/docs/search.json', { headers: { 'Accept': 'application/json' } })
            .then(function (response) { return response.json(); })
            .then(function (data) {
                searchIndex = (data.pages || []).map(prepareSearchPage);
                return searchIndex;
            })
            .catch(function () {
                searchIndexPromise = null;
                return [];
            });
        return searchIndexPromise;
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function escapeRegExp(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // Minúsculas y sin tildes, para que "catalogo" encuentre "Catálogo"
    function normalizeSearch(value) {
        return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    var ACCENT_CLASSES = { a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uúü]', n: '[nñ]' };

    // Manual de cada resultado: los de uso diario pesan más que los técnicos (API y Devs)
    var SEARCH_SCOPES = [
        { prefix: '/docs/api', label: 'API', weight: 0.35 },
        { prefix: '/docs/devs', label: 'Devs', weight: 0.4 },
        { prefix: '/docs/novedades', label: 'Novedades', weight: 0.55 },
        { prefix: '/docs/admin', label: 'Admin', weight: 0.8 },
        { prefix: '/docs/usuario', label: 'Usuario', weight: 1 },
        { prefix: '/docs/mozo', label: 'Mozo', weight: 1 },
        { prefix: '/docs/vendeya', label: 'Vendeya', weight: 1 },
        { prefix: '/docs/movil', label: 'App Búho', weight: 1 },
        { prefix: '/docs/app', label: 'Facturador', weight: 1 }
    ];

    function searchScope(url) {
        for (var i = 0; i < SEARCH_SCOPES.length; i++) {
            var scope = SEARCH_SCOPES[i];
            if (url === scope.prefix || url.indexOf(scope.prefix + '/') === 0) return scope;
        }
        return { prefix: '', label: '', weight: 1 };
    }

    // El manual que se está leyendo no se castiga: desde Devs, lo de Devs sale primero
    var currentSearchScope = searchScope(window.location.pathname).prefix;

    function prepareSearchPage(page) {
        var scope = searchScope(page.url || '');
        page.scopeLabel = scope.label;
        page.weight = scope.prefix && scope.prefix === currentSearchScope ? 1 : scope.weight;
        if (page.type === 'directory' || page.type === 'index') page.weight *= 0.85;
        page.norm = {
            title: normalizeSearch(page.title),
            section: normalizeSearch(page.section),
            description: normalizeSearch(page.description),
            text: normalizeSearch(page.text)
        };
        return page;
    }

    function highlight(text, tokens) {
        var safe = escapeHtml(text);
        tokens.forEach(function (token) {
            if (!token) return;
            var pattern = escapeRegExp(token).replace(/[aeioun]/g, function (letter) { return ACCENT_CLASSES[letter]; });
            var re = new RegExp('(' + pattern + ')', 'gi');
            safe = safe.replace(re, '<mark>$1</mark>');
        });
        return safe;
    }

    function snippet(text, tokens) {
        // Quitar las tildes no cambia el largo del texto, así que la posición sirve para recortar el original
        var lower = normalizeSearch(text);
        var index = -1;
        tokens.forEach(function (token) {
            var found = lower.indexOf(token);
            if (found !== -1 && (index === -1 || found < index)) index = found;
        });
        if (index === -1) return (text || '').slice(0, 140);
        var start = Math.max(0, index - 42);
        var chunk = (start > 0 ? '…' : '') + text.slice(start, start + 160);
        return chunk + (start + 160 < text.length ? '…' : '');
    }

    // Cuenta más si la palabra empieza ahí ("caja" en "Cierre de caja") que si está en medio de otra
    function matchScore(field, token, points) {
        var index = field.indexOf(token);
        if (index === -1) return 0;
        var atWordStart = index === 0 || /[^a-z0-9]/.test(field.charAt(index - 1));
        return atWordStart ? points : points / 2;
    }

    function scorePage(page, tokens, phrase) {
        var norm = page.norm;
        var total = 0;
        for (var i = 0; i < tokens.length; i++) {
            var token = tokens[i];
            var part = matchScore(norm.title, token, 12)
                + matchScore(norm.section, token, 5)
                + matchScore(norm.description, token, 3)
                + matchScore(norm.text, token, 1);
            if (!part) return 0;
            total += part;
        }
        // Título igual a la búsqueda, o que empieza con ella
        if (norm.title === phrase) total += 15;
        else if (norm.title.indexOf(phrase) === 0) total += 6;
        return total * page.weight;
    }

    function renderResults(query) {
        if (!searchResults) return;
        var phrase = normalizeSearch(query).trim().replace(/\s+/g, ' ');
        var tokens = phrase.split(' ').filter(Boolean);
        if (!tokens.length) {
            searchResults.innerHTML = '<p class="docs-search__status">Escribe para buscar en las guías.</p>';
            visibleResults = [];
            activeResult = -1;
            return;
        }
        var ranked = (searchIndex || []).map(function (page) {
            return { page: page, score: scorePage(page, tokens, phrase) };
        }).filter(function (row) {
            return row.score > 0;
        }).sort(function (a, b) {
            return b.score - a.score;
        }).slice(0, 12);

        if (!ranked.length) {
            searchResults.innerHTML = '<p class="docs-search__empty">No hay resultados para “' + escapeHtml(query) + '”.</p>';
            visibleResults = [];
            activeResult = -1;
            return;
        }

        visibleResults = ranked.map(function (row) { return row.page; });
        activeResult = 0;
        searchResults.innerHTML = visibleResults.map(function (page, index) {
            var excerpt = page.description || snippet(page.text || '', tokens);
            return '<a class="docs-search__item' + (index === 0 ? ' is-active' : '') + '" href="' + escapeHtml(page.url) + '" role="option">' +
                '<strong>' + highlight(page.title || '', tokens) + '</strong>' +
                '<small>' + escapeHtml([page.scopeLabel, page.section].filter(Boolean).join(' · ')) + '</small>' +
                (excerpt ? '<p>' + highlight(excerpt, tokens) + '</p>' : '') +
                '</a>';
        }).join('');
    }

    function setActiveResult(index) {
        var items = searchResults ? searchResults.querySelectorAll('.docs-search__item') : [];
        if (!items.length) return;
        activeResult = (index + items.length) % items.length;
        items.forEach(function (item, i) {
            item.classList.toggle('is-active', i === activeResult);
        });
        items[activeResult].scrollIntoView({ block: 'nearest' });
    }

    function openSearch() {
        if (!searchRoot) return;
        searchRoot.hidden = false;
        document.body.style.overflow = 'hidden';
        loadSearchIndex().then(function () {
            renderResults(searchInput ? searchInput.value : '');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        });
    }

    function closeSearch() {
        if (!searchRoot) return;
        searchRoot.hidden = true;
        document.body.style.overflow = '';
        activeResult = -1;
    }

    if (searchOpen) {
        searchOpen.addEventListener('click', openSearch);
    }
    // Buscador grande del inicio de la documentación
    // Los accesos rápidos (data-docs-search-query) abren el buscador con la búsqueda ya escrita
    document.querySelectorAll('[data-docs-search-open]').forEach(function (el) {
        el.addEventListener('click', function () {
            var query = el.getAttribute('data-docs-search-query');
            if (query !== null && searchInput) searchInput.value = query;
            openSearch();
        });
    });
    if (searchRoot) {
        searchRoot.addEventListener('click', function (event) {
            if (event.target.closest('[data-docs-search-close]')) closeSearch();
        });
    }
    if (searchInput) {
        var debounce;
        searchInput.addEventListener('input', function () {
            var value = this.value;
            clearTimeout(debounce);
            debounce = setTimeout(function () { renderResults(value); }, 80);
        });
    }

    document.addEventListener('keydown', function (event) {
        var key = event.key;
        var meta = event.ctrlKey || event.metaKey;
        if (meta && key.toLowerCase() === 'k') {
            event.preventDefault();
            if (searchRoot && !searchRoot.hidden) {
                closeSearch();
            } else {
                openSearch();
            }
            return;
        }
        if (key === 'Escape') {
            if (searchRoot && !searchRoot.hidden) {
                event.preventDefault();
                closeSearch();
                return;
            }
            setMobileOpen(false);
            return;
        }
        if (searchRoot && !searchRoot.hidden) {
            if (key === 'ArrowDown') {
                event.preventDefault();
                setActiveResult(activeResult + 1);
            } else if (key === 'ArrowUp') {
                event.preventDefault();
                setActiveResult(activeResult - 1);
            } else if (key === 'Enter' && visibleResults[activeResult]) {
                event.preventDefault();
                window.location.href = visibleResults[activeResult].url;
            }
        }
    });

    // ---------- Lightbox / Zoom de Imágenes ----------
    var lightbox = document.createElement('div');
    lightbox.className = 'docs-lightbox';
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.innerHTML = '<button type="button" class="docs-lightbox__close" aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button><img class="docs-lightbox__img" src="" alt="Vista previa">';
    document.body.appendChild(lightbox);

    var lightboxImg = lightbox.querySelector('.docs-lightbox__img');

    function openLightbox(src, alt) {
        lightboxImg.src = src;
        lightboxImg.alt = alt || 'Vista previa';
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightbox.classList.contains('is-open')) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        setTimeout(function () {
            if (!lightbox.classList.contains('is-open')) {
                lightboxImg.src = '';
            }
        }, 250);
    }

    document.addEventListener('click', function (event) {
        var img = event.target.closest('.markdown-body img');
        // Las imágenes dentro de un enlace (por ejemplo, las tarjetas de Nuevas funciones) siguen el enlace
        if (img && !img.closest('a')) {
            event.preventDefault();
            openLightbox(img.src, img.alt);
            return;
        }

        if (event.target.closest('.docs-lightbox') || event.target.closest('.docs-lightbox__close')) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
            event.preventDefault();
            closeLightbox();
        }
    });
    // Novedades: filtros por tipo de cambio y módulo sobre las listas de la página
    document.querySelectorAll('[data-nov-filters]').forEach(function (bar) {
        var root = bar.closest('.docs-article') || document;
        var groups = root.querySelectorAll('[data-nov-group]');
        var empty = bar.nextElementSibling && bar.nextElementSibling.hasAttribute('data-nov-empty') ? bar.nextElementSibling : null;
        var select = bar.querySelector('[data-nov-module]');
        var type = '';

        function apply() {
            var module = select ? select.value : '';
            var visibleTotal = 0;
            groups.forEach(function (group) {
                var visible = 0;
                group.querySelectorAll('.nov-item').forEach(function (item) {
                    var show = (!type || item.getAttribute('data-type') === type) &&
                        (!module || item.getAttribute('data-module') === module);
                    item.hidden = !show;
                    if (show) visible++;
                });
                group.hidden = visible === 0;
                visibleTotal += visible;
            });
            if (empty) empty.hidden = visibleTotal > 0;
        }

        bar.querySelectorAll('[data-nov-type]').forEach(function (button) {
            button.addEventListener('click', function () {
                type = button.getAttribute('data-nov-type');
                bar.querySelectorAll('[data-nov-type]').forEach(function (other) {
                    other.classList.toggle('is-active', other === button);
                    other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
                });
                apply();
            });
        });
        if (select) select.addEventListener('change', apply);
    });
    // API: bloques "Pruébalo" (<div class="docs-try" data-method data-path data-example>).
    // Cada bloque muestra con Swagger UI solo su endpoint, con el ejemplo de la página primero.
    var tryBlocks = document.querySelectorAll('.docs-try[data-path]');
    if (tryBlocks.length) {
        var SWAGGER_CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/';
        var loadAsset = function (tag, attrs) {
            return new Promise(function (resolve, reject) {
                var el = document.createElement(tag);
                Object.keys(attrs).forEach(function (k) { el[k] = attrs[k]; });
                el.onload = resolve;
                el.onerror = reject;
                document.head.appendChild(el);
            });
        };
        tryBlocks.forEach(function (block) {
            block.innerHTML = '<p class="docs-try__loading">Cargando el endpoint…</p>';
        });
        Promise.all([
            loadAsset('link', { rel: 'stylesheet', href: SWAGGER_CDN + 'swagger-ui.css' }),
            loadAsset('script', { src: SWAGGER_CDN + 'swagger-ui-bundle.js' }),
            fetch('/docs/api/tenant/openapi.json').then(function (r) { return r.json(); }),
        ]).then(function (results) {
            var spec = results[2];
            tryBlocks.forEach(function (block, index) {
                var method = block.getAttribute('data-method');
                var path = block.getAttribute('data-path');
                var exampleKey = block.getAttribute('data-example');
                var source = spec.paths[path] && spec.paths[path][method];
                if (!source) {
                    block.innerHTML = '<p class="docs-try__loading">Este endpoint no está en la referencia.</p>';
                    return;
                }
                var op = JSON.parse(JSON.stringify(source));
                // La página ya explica los campos: el bloque queda solo con el request, el ejemplo y las respuestas
                delete op.description;
                // El ejemplo de la página va primero: Swagger muestra el primero al abrir
                var examples = op.requestBody && op.requestBody.content && op.requestBody.content['application/json']
                    && op.requestBody.content['application/json'].examples;
                if (examples && exampleKey && examples[exampleKey]) {
                    var ordered = {};
                    ordered[exampleKey] = examples[exampleKey];
                    Object.keys(examples).forEach(function (k) { if (k !== exampleKey) ordered[k] = examples[k]; });
                    op.requestBody.content['application/json'].examples = ordered;
                }
                var paths = {};
                paths[path] = {};
                paths[path][method] = op;
                block.id = block.id || 'docs-try-' + index;
                block.innerHTML = '';
                window.SwaggerUIBundle({
                    spec: {
                        openapi: spec.openapi,
                        info: { title: spec.info.title, version: spec.info.version },
                        servers: spec.servers,
                        components: spec.components,
                        security: spec.security,
                        tags: (spec.tags || []).filter(function (t) { return (op.tags || []).indexOf(t.name) !== -1; }),
                        paths: paths,
                    },
                    dom_id: '#' + block.id,
                    docExpansion: 'full',
                    defaultModelsExpandDepth: -1,
                    persistAuthorization: true,
                    tryItOutEnabled: false,
                });
            });
        }).catch(function () {
            tryBlocks.forEach(function (block) {
                block.innerHTML = '<p class="docs-try__loading">No se pudo cargar el probador. Revisa tu conexión a internet.</p>';
            });
        });
    }
})();
