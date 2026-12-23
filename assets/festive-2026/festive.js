/* TEMP FESTIVE 2026 — isolated overlay. Remove this file with assets/festive-2026/ after 2 Jan 2027. */
(function () {
    'use strict';

    var EXPIRY_MS = Date.parse('2027-01-02T23:59:59+02:00');
    var STORAGE_PAUSED = 'fci-festive-2026-paused';
    var STORAGE_BANNER = 'fci-festive-2026-banner-dismissed';
    var ASSET_BASE = 'assets/festive-2026/';
    var BULB_COLORS = ['#FFF6D8', '#F29F05', '#C44536', '#5C8F3D', '#FFD27A', '#FAF5EB'];

    if (!isFinite(EXPIRY_MS) || Date.now() > EXPIRY_MS) {
        return;
    }

    var remaining = EXPIRY_MS - Date.now();
    if (remaining > 0 && remaining < 2147483647) {
        window.setTimeout(teardownAll, remaining + 50);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    function boot() {
        if (Date.now() > EXPIRY_MS) {
            return;
        }
        if (document.getElementById('fci-festive-root')) {
            return;
        }

        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var paused = safeGet(STORAGE_PAUSED) === '1';
        var bannerDismissed = safeGet(STORAGE_BANNER) === '1';

        document.documentElement.classList.add('fci-festive-on');
        if (!reduceMotion) {
            document.documentElement.classList.add('fci-festive-motion');
        }
        if (paused) {
            document.documentElement.classList.add('fci-festive-paused');
        }

        var root = document.createElement('div');
        root.id = 'fci-festive-root';
        root.className = 'fci-festive-root';
        root.setAttribute('aria-hidden', 'true');

        var canvas = document.createElement('canvas');
        canvas.className = 'fci-festive-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        root.appendChild(canvas);
        document.body.appendChild(root);

        var garland = document.createElement('div');
        garland.className = 'fci-festive-garland';
        garland.id = 'fci-festive-garland';
        garland.setAttribute('aria-hidden', 'true');
        document.body.appendChild(garland);

        appendCorner('tl', ASSET_BASE + 'holly.svg');
        appendCorner('tr', ASSET_BASE + 'star.svg');
        appendCorner('bl', ASSET_BASE + 'ornament.svg');

        var banner = buildBanner();
        var syncBannerVisibility = function () {
            var allowBanner = document.body.classList.contains('home-page') || window.innerWidth >= 768;
            banner.hidden = bannerDismissed || !allowBanner;
        };
        syncBannerVisibility();
        document.body.appendChild(banner);

        var toggle = buildToggle(paused);
        document.body.appendChild(toggle);

        var particles = null;
        if (!reduceMotion) {
            particles = createParticles(canvas);
        }

        function refreshLayout() {
            syncHeaderOffset();
            positionGarland(garland);
            positionBanner(banner);
            syncBannerVisibility();
            renderGarland(garland);
            if (particles) {
                particles.resize();
            }
        }

        refreshLayout();
        window.addEventListener('resize', refreshLayout);
        window.addEventListener('scroll', function () {
            syncHeaderOffset();
            positionGarland(garland);
            positionBanner(banner);
        }, { passive: true });

        if (particles && !paused) {
            particles.start();
        }

        document.addEventListener('visibilitychange', function () {
            if (!particles) {
                return;
            }
            if (document.hidden || document.documentElement.classList.contains('fci-festive-paused')) {
                particles.stop();
            } else {
                particles.start();
            }
        });

        var navMenu = document.getElementById('nav-menu');
        if (navMenu && window.MutationObserver) {
            var syncMenuState = function () {
                document.documentElement.classList.toggle('fci-festive-menu-open', navMenu.classList.contains('open'));
            };
            syncMenuState();
            new MutationObserver(syncMenuState).observe(navMenu, { attributes: true, attributeFilter: ['class'] });
        }

        banner.querySelector('.fci-festive-banner-close').addEventListener('click', function () {
            bannerDismissed = true;
            banner.hidden = true;
            safeSet(STORAGE_BANNER, '1');
        });

        toggle.addEventListener('click', function () {
            var nowPaused = !document.documentElement.classList.contains('fci-festive-paused');
            document.documentElement.classList.toggle('fci-festive-paused', nowPaused);
            toggle.setAttribute('aria-pressed', nowPaused ? 'true' : 'false');
            toggle.setAttribute('aria-label', nowPaused ? 'Show festive animations' : 'Hide festive animations');
            toggle.querySelector('.fci-festive-toggle-label').textContent = nowPaused ? 'Show festive' : 'Hide festive';
            safeSet(STORAGE_PAUSED, nowPaused ? '1' : '0');
            if (particles) {
                if (nowPaused) {
                    particles.stop();
                } else if (!document.hidden) {
                    particles.start();
                }
            }
        });
    }

    function appendCorner(slot, src) {
        var wrap = document.createElement('div');
        wrap.className = 'fci-festive-corner fci-festive-corner-' + slot;
        wrap.setAttribute('aria-hidden', 'true');
        var img = document.createElement('img');
        img.src = src;
        img.alt = '';
        wrap.appendChild(img);
        document.body.appendChild(wrap);
    }

    function buildBanner() {
        var banner = document.createElement('div');
        banner.className = 'fci-festive-banner';
        banner.id = 'fci-festive-banner';
        banner.setAttribute('role', 'status');
        banner.innerHTML =
            '<img class="fci-festive-banner-star" src="' + ASSET_BASE + 'star.svg" alt="">' +
            '<span class="fci-festive-banner-text">' +
                '<span class="fci-festive-banner-text-full">Season\'s greetings from FCI Community Housing Services</span>' +
                '<span class="fci-festive-banner-text-short">Season\'s greetings from FCI</span>' +
            '</span>' +
            '<button type="button" class="fci-festive-banner-close" aria-label="Dismiss festive greeting">&times;</button>';
        return banner;
    }

    function buildToggle(paused) {
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'fci-festive-toggle';
        toggle.id = 'fci-festive-toggle';
        toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
        toggle.setAttribute('aria-label', paused ? 'Show festive animations' : 'Hide festive animations');
        toggle.innerHTML =
            '<svg class="fci-festive-toggle-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">' +
                '<path d="M4 7c4 4 12 4 16 0" stroke="#F29F05" stroke-width="1.6" stroke-linecap="round"/>' +
                '<circle cx="7" cy="11" r="1.7" fill="#FFF6D8"/>' +
                '<circle cx="12" cy="13.2" r="1.7" fill="#C44536"/>' +
                '<circle cx="17" cy="11" r="1.7" fill="#5C8F3D"/>' +
            '</svg>' +
            '<span class="fci-festive-toggle-label">' + (paused ? 'Show festive' : 'Hide festive') + '</span>';
        return toggle;
    }

    function syncHeaderOffset() {
        var header = document.querySelector('.main-header');
        var bottom = 80;
        if (header) {
            bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
        }
        document.documentElement.style.setProperty('--fci-festive-header-bottom', bottom + 'px');
    }

    function positionGarland(garland) {
        var header = document.querySelector('.main-header');
        var top = 0;
        if (header) {
            top = Math.max(0, Math.round(header.getBoundingClientRect().bottom - 6));
        }
        garland.style.top = top + 'px';
    }

    function positionBanner(banner) {
        var header = document.querySelector('.main-header');
        var top = 96;
        if (header) {
            var extra = window.innerWidth < 768 ? 36 : 28;
            top = Math.round(header.getBoundingClientRect().bottom + extra);
        }
        banner.style.top = top + 'px';
    }

    function renderGarland(garland) {
        var width = Math.max(document.documentElement.clientWidth, 320);
        var spacing = width < 520 ? 34 : 46;
        var sag = width < 520 ? 13 : 16;
        var count = Math.ceil(width / spacing) + 1;
        var awardGap = document.body.classList.contains('home-page') && width >= 992 ? 168 : 0;
        var d = 'M 0 5';
        var bulbs = '';
        var i;
        for (i = 0; i < count; i += 1) {
            var x1 = i * spacing;
            var x2 = (i + 1) * spacing;
            var mid = (x1 + x2) / 2;
            d += ' Q ' + mid + ' ' + (5 + sag) + ' ' + x2 + ' 5';
            if (awardGap && mid > width - awardGap) {
                continue;
            }
            var color = BULB_COLORS[i % BULB_COLORS.length];
            var delay = ((i % 8) * 0.22).toFixed(2);
            var cy = 8 + sag;
            bulbs +=
                '<g class="fci-festive-bulb" style="color:' + color + '">' +
                    '<line x1="' + mid + '" y1="' + (5 + sag - 1) + '" x2="' + mid + '" y2="' + (cy - 3) + '" stroke="#3A2A18" stroke-width="1"/>' +
                    '<circle class="fci-festive-bulb-glow" cx="' + mid + '" cy="' + cy + '" r="6.2" fill="' + color + '" style="animation-delay:' + delay + 's"/>' +
                    '<circle class="fci-festive-bulb-core" cx="' + mid + '" cy="' + cy + '" r="3.3" fill="' + color + '" style="animation-delay:' + delay + 's"/>' +
                '</g>';
        }
        garland.innerHTML =
            '<svg viewBox="0 0 ' + width + ' 42" preserveAspectRatio="none" aria-hidden="true">' +
                '<path class="fci-festive-cord" d="' + d + '"/>' +
                bulbs +
            '</svg>';
    }

    function createParticles(canvas) {
        var ctx = canvas.getContext('2d', { alpha: true });
        var flakes = [];
        var sparkles = [];
        var rafId = 0;
        var running = false;
        var width = 0;
        var height = 0;
        var dpr = 1;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            seed();
        }

        function seed() {
            var mobile = width < 768;
            var flakeCount = mobile ? 20 : 38;
            var sparkleCount = mobile ? 8 : 14;
            flakes = [];
            sparkles = [];
            var i;
            for (i = 0; i < flakeCount; i += 1) {
                flakes.push(makeFlake(true));
            }
            for (i = 0; i < sparkleCount; i += 1) {
                sparkles.push(makeSparkle(true));
            }
        }

        function makeFlake(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -8,
                r: 0.8 + Math.random() * 1.8,
                s: 0.28 + Math.random() * 0.55,
                drift: 0.25 + Math.random() * 0.45,
                phase: Math.random() * Math.PI * 2,
                a: 0.28 + Math.random() * 0.4
            };
        }

        function makeSparkle(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : Math.random() * height,
                r: 0.7 + Math.random() * 1.3,
                phase: Math.random() * Math.PI * 2,
                speed: 0.012 + Math.random() * 0.02
            };
        }

        function frame() {
            if (!running) {
                return;
            }
            ctx.clearRect(0, 0, width, height);
            var i;
            for (i = 0; i < flakes.length; i += 1) {
                var f = flakes[i];
                f.phase += 0.01;
                f.y += f.s;
                f.x += Math.sin(f.phase) * f.drift;
                if (f.y > height + 6) {
                    flakes[i] = makeFlake(false);
                    continue;
                }
                ctx.beginPath();
                ctx.fillStyle = 'rgba(250, 245, 235,' + f.a + ')';
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
            for (i = 0; i < sparkles.length; i += 1) {
                var sp = sparkles[i];
                sp.phase += sp.speed;
                var glow = 0.15 + (Math.sin(sp.phase) + 1) * 0.28;
                ctx.beginPath();
                ctx.fillStyle = 'rgba(242, 159, 5,' + glow + ')';
                ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
                ctx.fill();
            }
            rafId = window.requestAnimationFrame(frame);
        }

        function start() {
            if (running) {
                return;
            }
            running = true;
            rafId = window.requestAnimationFrame(frame);
        }

        function stop() {
            running = false;
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
            ctx.clearRect(0, 0, width, height);
        }

        return { resize: resize, start: start, stop: stop };
    }

    function teardownAll() {
        document.documentElement.classList.remove('fci-festive-on', 'fci-festive-motion', 'fci-festive-paused');
        ['fci-festive-root', 'fci-festive-garland', 'fci-festive-banner', 'fci-festive-toggle'].forEach(function (id) {
            var node = document.getElementById(id);
            if (node && node.parentNode) {
                node.parentNode.removeChild(node);
            }
        });
        document.querySelectorAll('.fci-festive-corner').forEach(function (node) {
            if (node.parentNode) {
                node.parentNode.removeChild(node);
            }
        });
    }

    function safeGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (err) {
            return null;
        }
    }

    function safeSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (err) {
            /* private mode can block storage */
        }
    }
})();
