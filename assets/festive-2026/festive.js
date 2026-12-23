/* TEMP FESTIVE 2026 — isolated overlay. Remove this file with assets/festive-2026/ after 2 Jan 2027. */
(function () {
    'use strict';

    var EXPIRY_MS = Date.parse('2027-01-02T23:59:59+02:00');
    var STORAGE_PAUSED = 'fci-festive-2026-paused';
    var LED_PATTERNS = ['chase-0', 'chase-1', 'chase-2', 'twinkle', 'pulse'];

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

        var header = document.querySelector('.main-header');
        if (header && window.ResizeObserver) {
            new ResizeObserver(function () {
                positionGarland(garland);
            }).observe(header);
        }
        if (header && window.MutationObserver) {
            new MutationObserver(function () {
                positionGarland(garland);
            }).observe(header, { attributes: true, attributeFilter: ['class'] });
        }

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
            top = Math.max(0, header.getBoundingClientRect().bottom);
        }
        garland.style.top = top + 'px';
    }

    function viewportWidth() {
        return Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0, 320);
    }

    function renderGarland(garland) {
        var width = viewportWidth();
        var height = width < 992 ? 58 : 68;
        var swag = width < 520 ? 40 : 52;
        var sag = width < 520 ? 10 : 13;
        var count = Math.ceil(width / swag);
        var wires = '';
        var drops = '';
        var leds = '';
        var i;

        for (i = 0; i < count; i += 1) {
            var x1 = i * swag;
            var x2 = i === count - 1 ? width : Math.min(width, (i + 1) * swag);
            if (x2 - x1 < 8) {
                continue;
            }
            var mid = (x1 + x2) / 2;
            wires += '<path class="fci-festive-wire" d="M ' + x1.toFixed(1) + ' 0.6 Q ' + mid.toFixed(1) + ' ' + (0.6 + sag) + ' ' + x2.toFixed(1) + ' 0.6"/>';

            var dropXs = [x1 + (x2 - x1) * 0.22, x1 + (x2 - x1) * 0.5, x1 + (x2 - x1) * 0.78];
            var d;
            for (d = 0; d < dropXs.length; d += 1) {
                var x = Math.min(width - 4, Math.max(4, dropXs[d]));
                var hang = 9 + ((i * 3 + d * 5) % 7) * 3.2;
                var yAttach = 0.6 + sag * (1 - Math.pow((x - mid) / ((x2 - x1) / 2 || 1), 2));
                var yLed = Math.min(height - 8, yAttach + hang);
                var pattern = LED_PATTERNS[(i + d) % LED_PATTERNS.length];
                var chaseDelay = ((x / width) * 1.05 + d * 0.07).toFixed(2);
                var twinkleDelay = (((i * 0.19) + (d * 0.31)) % 0.9).toFixed(2);
                var delay = pattern === 'twinkle' || pattern === 'pulse' ? twinkleDelay : chaseDelay;
                drops += '<line class="fci-festive-drop" x1="' + x.toFixed(1) + '" y1="' + yAttach.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (yLed - 2.4).toFixed(1) + '"/>';
                leds +=
                    '<g class="fci-festive-led fci-festive-led-' + pattern + '" style="animation-delay:' + delay + 's">' +
                        '<circle class="fci-festive-led-bloom" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="7.2" fill="#F29F05"/>' +
                        '<circle class="fci-festive-led-glow" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="3.8" fill="#F7C948"/>' +
                        '<circle class="fci-festive-led-core" cx="' + x.toFixed(1) + '" cy="' + yLed.toFixed(1) + '" r="1.55" fill="#FFF8E1"/>' +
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
        var stars = [];
        var glitter = [];
        var rafId = 0;
        var running = false;
        var width = 0;
        var height = 0;
        var dpr = 1;
        var lastTs = 0;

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
            stars = [];
            glitter = [];
            var i;
            for (i = 0; i < (mobile ? 22 : 38); i += 1) {
                snow.push(makeSnow(true));
            }
            for (i = 0; i < (mobile ? 14 : 24); i += 1) {
                stars.push(makeStar(true));
            }
            for (i = 0; i < (mobile ? 20 : 36); i += 1) {
                glitter.push(makeGlitter(true));
            }
        }

        function makeSnow(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -8,
                r: 1.05 + Math.random() * 1.85,
                s: 0.38 + Math.random() * 0.55,
                drift: 0.28 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
                spin: 0.01 + Math.random() * 0.02,
                a: 0.55 + Math.random() * 0.35
            };
        }

        function makeStar(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -10,
                r: 3.1 + Math.random() * 3.8,
                s: 0.42 + Math.random() * 0.7,
                drift: 0.35 + Math.random() * 0.7,
                phase: Math.random() * Math.PI * 2,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.045 + Math.random() * 0.07,
                rot: Math.random() * Math.PI
            };
        }

        function makeGlitter(anywhere) {
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -6,
                r: 0.7 + Math.random() * 1.5,
                s: 0.55 + Math.random() * 0.85,
                drift: 0.22 + Math.random() * 0.6,
                phase: Math.random() * Math.PI * 2,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.06 + Math.random() * 0.1
            };
        }

        function drawStar(x, y, r, rot, alpha) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
            ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
            ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
            ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
            ctx.closePath();
            ctx.fillStyle = 'rgba(242, 159, 5,' + Math.min(1, alpha + 0.12) + ')';
            ctx.fill();
            ctx.strokeStyle = 'rgba(184, 122, 8,' + Math.min(0.7, alpha * 0.7) + ')';
            ctx.lineWidth = 0.7;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0.8, r * 0.24), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 248, 225,' + Math.min(1, alpha + 0.2) + ')';
            ctx.fill();
            ctx.restore();
        }

        function frame(ts) {
            if (!running) {
                return;
            }
            var dt = lastTs ? Math.min(32, ts - lastTs) / 16.67 : 1;
            lastTs = ts;
            ctx.clearRect(0, 0, width, height);
            var i;

            for (i = 0; i < snow.length; i += 1) {
                var flake = snow[i];
                flake.phase += flake.spin * dt;
                flake.y += flake.s * dt;
                flake.x += Math.sin(flake.phase) * flake.drift * dt;
                if (flake.y > height + 6) {
                    snow[i] = makeSnow(false);
                    continue;
                }
                ctx.beginPath();
                ctx.fillStyle = 'rgba(247, 201, 72,' + (flake.a * 0.72) + ')';
                ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.fillStyle = 'rgba(255, 248, 225,' + flake.a + ')';
                ctx.arc(flake.x, flake.y, flake.r * 0.48, 0, Math.PI * 2);
                ctx.fill();
            }

            for (i = 0; i < glitter.length; i += 1) {
                var mote = glitter[i];
                mote.phase += 0.03 * dt;
                mote.twinkle += mote.twinkleSpeed * dt;
                mote.y += mote.s * dt;
                mote.x += Math.sin(mote.phase) * mote.drift * dt;
                if (mote.y > height + 4) {
                    glitter[i] = makeGlitter(false);
                    continue;
                }
                var spark = 0.42 + (Math.sin(mote.twinkle) + 1) * 0.29;
                ctx.beginPath();
                ctx.fillStyle = 'rgba(242, 159, 5,' + spark + ')';
                ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
                ctx.fill();
                if (spark > 0.7) {
                    ctx.beginPath();
                    ctx.fillStyle = 'rgba(255, 248, 225,' + (spark * 0.85) + ')';
                    ctx.arc(mote.x, mote.y, mote.r * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            for (i = 0; i < stars.length; i += 1) {
                var star = stars[i];
                star.phase += 0.025 * dt;
                star.twinkle += star.twinkleSpeed * dt;
                star.rot += 0.012 * dt;
                star.y += star.s * dt;
                star.x += Math.sin(star.phase) * star.drift * dt;
                if (star.y > height + 12) {
                    stars[i] = makeStar(false);
                    continue;
                }
                var twinkle = 0.48 + Math.max(0, Math.sin(star.twinkle)) * 0.52;
                drawStar(star.x, star.y, star.r * (0.82 + twinkle * 0.28), star.rot, twinkle);
            }

            rafId = window.requestAnimationFrame(frame);
        }

        function start() {
            if (running) {
                return;
            }
            running = true;
            lastTs = 0;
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
