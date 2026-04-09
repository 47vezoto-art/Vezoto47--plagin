(function () {
    'use strict';

    // ===== ФИКС ЗАПУСКА (главное отличие — стабильная инициализация)
    function waitLampa(callback) {
        if (typeof Lampa !== 'undefined') callback();
        else setTimeout(() => waitLampa(callback), 200);
    }

    waitLampa(function () {

        console.log('Mob Interface FIX loaded');

        // ===== НАСТРОЙКИ ПО УМОЛЧАНИЮ
        var defaults = {
            animation: true,
            ui_anim: true,
            slideshow: true
        };

        Object.keys(defaults).forEach(function (key) {
            if (!Lampa.Storage.get('mi_' + key)) {
                Lampa.Storage.set('mi_' + key, defaults[key]);
            }
        });

        // ===== СТИЛИ (упрощённо, без конфликтов)
        function injectStyles() {
            if (document.getElementById('mi_styles')) return;

            let style = document.createElement('style');
            style.id = 'mi_styles';

            style.innerHTML = `
            .full-start-new__right {
                align-items:center !important;
                text-align:center !important;
            }

            .mi-rating {
                font-size:16px;
                margin-top:5px;
                opacity:0.8;
            }

            .mi-quality {
                display:flex;
                justify-content:center;
                gap:6px;
                margin-top:5px;
            }

            .mi-badge {
                padding:2px 6px;
                background:rgba(255,255,255,0.15);
                border-radius:6px;
                font-size:12px;
            }
            `;

            document.head.appendChild(style);
        }

        // ===== КАЧЕСТВО (простое определение)
        function detectQuality(results) {
            let q = [];

            results.forEach(r => {
                let t = (r.title || '').toLowerCase();

                if (t.includes('4k')) q.push('4K');
                else if (t.includes('1080')) q.push('FHD');
                else if (t.includes('720')) q.push('HD');

                if (t.includes('hdr')) q.push('HDR');
                if (t.includes('ukr') || t.includes('укр')) q.push('UKR');
            });

            return [...new Set(q)].slice(0, 4);
        }

        // ===== ОСНОВНАЯ ЛОГИКА
        function init() {

            Lampa.Listener.follow('full', function (e) {

                if (e.type !== 'complete' && e.type !== 'complite') return;

                let movie = e.data.movie;
                let render = e.object.activity.render();

                injectStyles();

                // === РЕЙТИНГ
                let rating = movie.vote_average || 0;

                render.find('.mi-rating').remove();
                render.find('.full-start-new__right').append(
                    `<div class="mi-rating">⭐ ${rating}</div>`
                );

                // === КАЧЕСТВО
                render.find('.mi-quality').remove();

                let qWrap = $('<div class="mi-quality"></div>');
                render.find('.full-start-new__right').append(qWrap);

                if (Lampa.Parser && Lampa.Parser.get) {
                    Lampa.Parser.get({
                        search: movie.title || movie.name,
                        movie: movie
                    }, function (res) {

                        if (!res || !res.Results) return;

                        let list = detectQuality(res.Results);

                        list.forEach(q => {
                            qWrap.append(`<div class="mi-badge">${q}</div>`);
                        });
                    });
                }

            });
        }

        // ===== НАСТРОЙКИ В МЕНЮ
        function settings() {
            Lampa.SettingsApi.addComponent({
                component: 'mi',
                name: 'Mob Interface FIX'
            });

            Lampa.SettingsApi.addParam({
                component: 'mi',
                param: {
                    name: 'mi_animation',
                    type: 'trigger',
                    default: true
                },
                field: {
                    name: 'Анимация'
                }
            });
        }

        // ===== СТАРТ
        init();
        settings();

    });

})();
