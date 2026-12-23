/* TEMP FESTIVE 2026 — isolated overlay. Remove this file with assets/festive-2026/ after 2 Jan 2027. */
(function () {
    'use strict';

    var EXPIRY_MS = Date.parse('2027-01-02T23:59:59+02:00');
    var STORAGE_PAUSED = 'fci-festive-2026-paused';
    var BLINK_GROUPS = ['a', 'b', 'c', 'd'];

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

        var toggle = buildToggle(paused);
        document.body.appendChild(toggle);

        var particles = null;
        if (!reduceMotion) {
            particles = createParticles(canvas);
        }

        function refreshLayout() {
            positionGarland(garland);
            renderGarland(garland);
            if (particles) {
                particles.resize();
            }
        }

        refreshLayout();
        window.addEventListener('resize', refreshLayout);
        window.addEventListener('scroll', function () {
            positionGarland(garland);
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

        toggle.addEventListener('click', function () {
            var nowPaused = !document.documentElement.classList.contains('fci-festive-paused');
            document.documentElement.classList.toggle('fci-festive-paused', nowPaused);
            toggle.setAttribute('aria-pressed', nowPaused ? 'true' : 'false');
            toggle.setAttribute('aria-label', nowPaused ? 'Show festive animations' : 'Hide festive animations');
            toggle.querySelector('.fci-festive-toggle-label').textContent = nowPaused ? 'Show festive lights' : 'Hide festive lights';
            toggle.querySelector('.fci-festive-toggle-icon').innerHTML = toggleIconMarkup(nowPaused);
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

    function toggleIconMarkup(paused) {
        if (paused) {
            return '<path d="M6.2 4.4v15.2L18.8 12 6.2 4.4z" fill="#F7C948"/>';
        }
        return '<rect x="6" y="5" width="3.2" height="14" rx="0.8" fill="#F7C948"/><rect x="14.8" y="5" width="3.2" height="14" rx="0.8" fill="#F7C948"/>';
    }

    function buildToggle(paused) {
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'fci-festive-toggle';
        toggle.id = 'fci-festive-toggle';
        toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
        toggle.setAttribute('aria-label', paused ? 'Show festive animations' : 'Hide festive animations');
        toggle.innerHTML =
            '<svg class="fci-festive-toggle-icon" viewBox="0 0 24 24" aria-hidden="true">' +
                toggleIconMarkup(paused) +
            '</svg>' +
            '<span class="fci-festive-toggle-label">' + (paused ? 'Show festive lights' : 'Hide festive lights') + '</span>';
        return toggle;
    }

    function positionGarland(garland) {
        var header = document.querySelector('.main-header');
        var top = 0;
        if (header) {
            top = Math.max(0, Math.round(header.getBoundingClientRect().bottom - 1));
        }
        garland.style.top = top + 'px';
    }

    function awardClearance(width) {
        if (!document.body.classList.contains('home-page') || width < 769) {
            return { left: 0, right: 0 };
        }
        var tag = document.querySelector('.hero-award-tag-wrapper');
        if (tag) {
            var rect = tag.getBoundingClientRect();
            if (rect.width > 0) {
                if (rect.left < width / 2) {
                    return { left: Math.round(rect.right + 10), right: 0 };
                }
                return { left: 0, right: Math.max(0, Math.round(width - rect.left + 10)) };
            }
        }
        return width < 992 ? { left: 120, right: 0 } : { left: 0, right: 196 };
    }

    function renderGarland(garland) {
        var width = Math.max(document.documentElement.clientWidth, 320);
        var height = width < 992 ? 56 : 64;
        var swag = width < 520 ? 42 : 54;
        var sag = width < 520 ? 11 : 14;
        var clearance = awardClearance(width);
        var startX = clearance.left;
        var usable = Math.max(swag * 2, width - clearance.left - clearance.right);
        var count = Math.ceil(usable / swag);
        var wires = '';
        var drops = '';
        var leds = '';
        var i;

        for (i = 0; i < count; i += 1) {
            var x1 = startX + i * swag;
            var x2 = Math.min(startX + usable, startX + (i + 1) * swag);
            if (x2 - x1 < 12) {
                continue;
            }
            var mid = (x1 + x2) / 2;
            wires += '<path class="fci-festive-wire" d="M ' + x1.toFixed(1) + ' 1.5 Q ' + mid.toFixed(1) + ' ' + (1.5 + sag) + ' ' + x2.toFixed(1) + ' 1.5"/>';

            var dropXs = [x1 + (x2 - x1) * 0.28, mid, x1 + (x2 - x1) * 0.74];
            var d;
            for (d = 0; d < dropXs.length; d += 1) {
                var x = dropXs[d];
                if (x > startX + usable - 4) {
                    continue;
                }
                var hang = 10 + ((i * 3 + d * 5) % 7) * 3.4;
                var yAttach = 1.5 + sag * (1 - Math.pow((x - mid) / ((x2 - x1) / 2 || 1), 2));
                var yLed = Math.min(height - 8, yAttach + hang);
                var group = BLINK_GROUPS[(i + d) % BLINK_GROUPS.length];
                var delay = (((i * 0.17) + (d * 0.29)) % 1.8).toFixed(2);
                drops += '<line class="fci-festive-drop" x1="' + x.toFixed(1) + '" y1="' + yAttach.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (yLed - 2.4).toFixed(1) + '"/>';
                leds +=
                    '<g class="fci-festive-led fci-festive-led-' + group + '" style="animation-delay:' + delay + 's">' +
                        '<circle class="fci-festive-led-bloom" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="6.4" fill="#F29F05"/>' +
                        '<circle class="fci-festive-led-glow" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="3.5" fill="#F7C948"/>' +
                        '<circle class="fci-festive-led-core" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="1.45" fill="#FFF8E1"/>' +
                    '</g>';
            }
        }

        garland.innerHTML =
            '<svg viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" aria-hidden="true">' +
                wires + drops + leds +
            '</svg>';
    }

    function createParticles(canvas) {
        var ctx = canvas.getContext('2d', { alpha: true });
        var snow = [];
        var bokeh = [];
        var stars = [];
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
            snow = [];
            bokeh = [];
            stars = [];
            var i;
            for (i = 0; i < (mobile ? 14 : 24); i += 1) {
                snow.push(makeSnow(true));
            }
            for (i = 0; i < (mobile ? 7 : 12); i += 1) {
                bokeh.push(makeBokeh());
            }
            for (i = 0; i < (mobile ? 8 : 14); i += 1) {
                stars.push(makeStar());
            }
        }

        function makeSnow(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -6,
                r: 0.6 + Math.random() * 1.15,
                s: 0.18 + Math.random() * 0.32,
                drift: 0.12 + Math.random() * 0.28,
                phase: Math.random() * Math.PI * 2,
                a: 0.16 + Math.random() * 0.22
            };
        }

        function makeBokeh() {
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                r: 10 + Math.random() * 22,
                phase: Math.random() * Math.PI * 2,
                speed: 0.004 + Math.random() * 0.007,
                drift: 0.04 + Math.random() * 0.08
            };
        }

        function makeStar() {
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                r: 2.2 + Math.random() * 2.8,
                phase: Math.random() * Math.PI * 2,
                speed: 0.018 + Math.random() * 0.03
            };
        }

        function drawStar(x, y, r, alpha) {
            ctx.save();
            ctx.translate(x, y);
            ctx.strokeStyle = 'rgba(255, 248, 225,' + alpha + ')';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.lineTo(0, r);
            ctx.moveTo(-r, 0);
            ctx.lineTo(r, 0);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(247, 201, 72,' + (alpha * 0.7) + ')';
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(-r * 0.45, -r * 0.45);
            ctx.lineTo(r * 0.45, r * 0.45);
            ctx.moveTo(r * 0.45, -r * 0.45);
            ctx.lineTo(-r * 0.45, r * 0.45);
            ctx.stroke();
            ctx.restore();
        }

        function frame() {
            if (!running) {
                return;
            }
            ctx.clearRect(0, 0, width, height);
            var i;

            for (i = 0; i < bokeh.length; i += 1) {
                var orb = bokeh[i];
                orb.phase += orb.speed;
                orb.y += orb.drift * 0.15;
                if (orb.y - orb.r > height) {
                    orb.y = -orb.r;
                }
                var pulse = 0.08 + (Math.sin(orb.phase) + 1) * 0.05;
                var glow = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
                glow.addColorStop(0, 'rgba(247, 201, 72,' + pulse + ')');
                glow.addColorStop(0.45, 'rgba(242, 159, 5,' + (pulse * 0.35) + ')');
                glow.addColorStop(1, 'rgba(242, 159, 5, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
                ctx.fill();
            }

            for (i = 0; i < snow.length; i += 1) {
                var flake = snow[i];
                flake.phase += 0.008;
                flake.y += flake.s;
                flake.x += Math.sin(flake.phase) * flake.drift;
                if (flake.y > height + 4) {
                    snow[i] = makeSnow(false);
                    continue;
                }
                ctx.beginPath();
                ctx.fillStyle = 'rgba(255, 248, 225,' + flake.a + ')';
                ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
                ctx.fill();
            }

            for (i = 0; i < stars.length; i += 1) {
                var star = stars[i];
                star.phase += star.speed;
                var twinkle = Math.max(0, Math.sin(star.phase));
                if (twinkle > 0.12) {
                    drawStar(star.x, star.y, star.r * (0.7 + twinkle * 0.5), 0.18 + twinkle * 0.55);
                }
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
        document.documentElement.classList.remove('fci-festive-on', 'fci-festive-motion', 'fci-festive-paused', 'fci-festive-menu-open');
        ['fci-festive-root', 'fci-festive-garland', 'fci-festive-toggle'].forEach(function (id) {
            var node = document.getElementById(id);
            if (node && node.parentNode) {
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
