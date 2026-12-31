export const effects = (() => {

    const colors = ['#f7b3c8', '#f3a0ba', '#fcc9d8', '#ffc4b5'];

    /**
     * @returns {boolean}
     */
    const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /**
     * Soft petals falling over the page.
     * @returns {void}
     */
    const petals = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        canvas.className = 'petals';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);

        let width = 0;
        let height = 0;
        let last = 0;

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        };

        /**
         * @param {boolean} [anywhere=false]
         * @returns {object}
         */
        const create = (anywhere = false) => ({
            x: Math.random() * width,
            y: anywhere ? Math.random() * height : -20,
            size: 5 + Math.random() * 6,
            fall: 22 + Math.random() * 30,
            sway: 12 + Math.random() * 22,
            phase: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 1.6,
            color: colors[Math.floor(Math.random() * colors.length)],
        });

        resize();
        window.addEventListener('resize', resize);
        const list = Array.from({ length: width < 576 ? 14 : 26 }, () => create(true));

        /**
         * @param {number} now
         * @returns {void}
         */
        const draw = (now) => {
            // requestAnimationFrame pauses in hidden tabs, so cap the first step back.
            const delta = Math.min((now - last) / 1000, 0.05);
            last = now;
            ctx.clearRect(0, 0, width, height);

            list.forEach((p, i) => {
                p.y += p.fall * delta;
                p.phase += delta;

                if (p.y > height + 20) {
                    list[i] = create();
                    return;
                }

                ctx.save();
                ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
                ctx.rotate(p.phase * p.spin);
                ctx.scale(1, 0.55 + Math.abs(Math.sin(p.phase)) * 0.45);
                ctx.globalAlpha = 0.6;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.quadraticCurveTo(p.size, -p.size * 0.4, 0, p.size);
                ctx.quadraticCurveTo(-p.size, -p.size * 0.4, 0, -p.size);
                ctx.fill();
                ctx.restore();
            });

            requestAnimationFrame(draw);
        };

        requestAnimationFrame(draw);
    };

    /**
     * Give each countdown number a small pop when it changes.
     * @returns {void}
     */
    const countdown = () => {
        ['day', 'hour', 'minute', 'second'].forEach((id) => {
            const el = document.getElementById(id);
            if (!el || !el.animate) {
                return;
            }

            let before = el.textContent;
            new MutationObserver(() => {
                if (el.textContent === before) {
                    return;
                }

                before = el.textContent;
                el.animate([
                    { transform: 'translateY(-0.35rem)', opacity: 0.3 },
                    { transform: 'translateY(0)', opacity: 1 },
                ], { duration: 350, easing: 'ease-out' });
            }).observe(el, { childList: true });
        });
    };

    /**
     * @returns {void}
     */
    const init = () => {
        if (isReduced()) {
            return;
        }

        petals();
        countdown();
    };

    return {
        init,
        isReduced,
    };
})();
