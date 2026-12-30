// AGORA orbital artwork, shared with the MIT-licensed workspace.
;(() => {
const canvas = document.querySelector('[data-agora-globe]');
if (!canvas || !canvas.getContext('2d') || !window.ResizeObserver || !window.IntersectionObserver) return;
const stop = document.querySelector('[data-agora-motion]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let cleanup;
function display() {
  if (cleanup) cleanup();
  cleanup = orbit(canvas,playing,true);
  stop.hidden = reduced.matches;
  stop.textContent = playing ? 'Pause motion' : 'Resume motion';
}
reduced.addEventListener('change', () => {playing = !reduced.matches; display()});
stop.addEventListener('click', () => {playing = !playing; display()});
display();
// Project a woven sphere from latitude curves. Only visible canvases schedule frames.
function orbit(canvas, motion, light) {
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return () => { };
    const c = ctx;
    let dx = 0, dy = 0, tx = 0, ty = 0, raf = 0, last = 0, visible = false, turn = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const weak = (navigator.hardwareConcurrency || 4) <= 2;
    const { sin, cos, PI } = Math;
    const tau = PI * 2;
    const bands = weak ? 32 : 56, steps = weak ? 52 : 96;
    const lines = Array.from({ length: bands + 1 }, (_, k) => {
        const lat = (k / bands - 0.5) * 3.06;
        return Array.from({ length: steps + 1 }, (_, i) => {
            const a = (tau * i) / steps;
            const alt = lat + cos(lat) * (0.24 * sin(a * 2 + lat * 4) + 0.075 * sin(a * 5 - lat * 3));
            return [cos(a) * cos(alt), sin(alt), sin(a) * cos(alt)];
        });
    });
    function draw() {
        const w = canvas.width, h = canvas.height;
        if (!w || !h)
            return;
        const r = Math.min(w / 3.95, h / 2.41);
        c.clearRect(0, 0, w, h);
        c.save();
        c.translate(w * 0.5, h * 0.51);
        c.scale(r, r);
        const angle = 0.66 + dx + turn, ca = cos(angle), sa = sin(angle), tilt = 0.2 + dy;
        const ct = cos(tilt), st = sin(tilt);
        const glow = (x, y, radius, col) => {
            const g = c.createRadialGradient(x, y, 0, x, y, radius);
            g.addColorStop(0, col);
            g.addColorStop(1, 'transparent');
            c.fillStyle = g;
            c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
        };
        glow(-0.15, 0, 1.57, 'rgba(117,76,255,.48)');
        glow(0.52, -0.41, 1.11, 'rgba(63,232,204,.23)');
        c.save();
        c.rotate(-0.24 + dy * 0.28);
        function ring(a, start, color) {
            c.beginPath();
            c.ellipse(0, 0, a, 0.25 * a, 0, start, start + PI);
            c.strokeStyle = color;
            c.lineWidth = 0.006;
            c.stroke();
        }
        for (let i = 0; i < 3; i++)
            ring(1.54 + i * 0.19, PI, ['#9984f777', '#f3d18a99', '#8889ff55'][i]);
        const body = c.createRadialGradient(0.53, -0.68, 0.035, 0, 0, 1.02);
        ['#37998e', '#333b75', '#141333', '#342956'].forEach((color, i) => body.addColorStop([0, 0.48, 0.87, 1][i], color));
        c.beginPath();
        c.arc(0, 0, 1, 0, tau);
        c.fillStyle = body;
        c.fill();
        c.strokeStyle = '#d0cdffaa';
        c.lineWidth = 0.009;
        c.stroke();
        const silk = c.createLinearGradient(-0.7, 0.8, 0.6, -0.84);
        ['#e1acff', '#ad93ff', '#7267ed', '#a9d3ff', '#7ffade'].forEach((col, i) => silk.addColorStop(i / 4, col));
        c.globalCompositeOperation = 'lighter';
        for (const [i, band] of lines.entries()) {
            c.lineWidth = i % 7 === 0 ? 0.009 : 0.0055;
            c.strokeStyle = i % 14 === 0 ? '#f4c877' : silk;
            c.beginPath();
            let linked = false;
            for (const [x, y, z] of band) {
                const az = sa * x + ca * z, depth = az * ct + st * y;
                if (depth < -0.01) {
                    linked = false;
                    continue;
                }
                const px = ca * x - sa * z, py = ct * y - st * az;
                if (linked)
                    c.lineTo(px, py);
                else
                    c.moveTo(px, py);
                linked = true;
            }
            c.globalAlpha = i % 7 === 0 ? 0.86 : 0.58;
            c.stroke();
        }
        c.globalAlpha = 1;
        for (let i = 0; i < 3; i++) {
            const a = 1.54 + i * 0.19;
            ring(a, 0, ['#beaffe88', '#e4c992bb', '#cdd5ff55'][i]);
            const t = [0.23, 2.66, 1.84][i] + turn * (i === 1 ? -0.47 : 0.42);
            const x = cos(t) * a, y = sin(t) * 0.25 * a;
            if (y < 0 && x * x + y * y < 1)
                continue;
            const color = ['#62eeca', '#f6c569', '#be9cff'][i];
            glow(x, y, 0.17, color);
            c.beginPath();
            c.arc(x, y, 0.034, 0, tau);
            c.fillStyle = color;
            c.fill();
        }
        glow(0.67, -0.71, 0.15, '#78f3dc');
        glow(-0.83, 0.54, 0.17, '#c6a1ff');
        c.restore();
        c.restore();
    }
    function animate(t) {
        if (!visible || document.hidden || reduce.matches || !motion || weak)
            return;
        if (t - last >= 40) {
            turn += Math.min(t - last, 80) * 0.000105;
            last = t;
            dx += (tx - dx) * 0.12;
            dy += (ty - dy) * 0.12;
            draw();
        }
        raf = requestAnimationFrame(animate);
    }
    function start() {
        cancelAnimationFrame(raf);
        draw();
        animate(performance.now());
    }
    function pointer(e) {
        if (!light)
            return;
        const rect = canvas.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.5;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 0.92;
    }
    function reset() {
        tx = 0;
        ty = 0;
    }
    const size = new ResizeObserver(() => {
        const ratio = Math.min(devicePixelRatio, 1.8);
        canvas.width = Math.floor(canvas.clientWidth * ratio);
        canvas.height = Math.floor(canvas.clientHeight * ratio);
        draw();
    });
    const watch = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        start();
    });
    size.observe(canvas);
    watch.observe(canvas);
    canvas.addEventListener('pointermove', pointer);
    canvas.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', start);
    return () => {
        size.disconnect();
        watch.disconnect();
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', start);
        reduce.removeEventListener('change', start);
        canvas.removeEventListener('pointermove', pointer);
        canvas.removeEventListener('pointerleave', reset);
    };
}
})();
