/**
 * Hero globe: countries worked in (teal) and the world's larger cities (points of light).
 * Drag to turn it, hover a country for its name, or pick a name from the list below it.
 */
(function () {
    'use strict';
    const canvas = document.getElementById('globe');
    if (!canvas || !window.d3 || !window.topojson) return;

    const visited = window.PORTFOLIO.countries;
    const tip = document.getElementById('globeTip');
    const list = document.getElementById('countryNames');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const proj = d3.geoOrthographic().clipAngle(90).precision(0.4);
    const path = d3.geoPath(proj, ctx);
    const HOME = [-14, -4];

    let size = 0, others, hits = [], cities = [], active = null;
    let rot = HOME.slice(), target = null, drag = null, held = 0, phase = 0, onScreen = true, dirty = true;

    function resize() {
        size = canvas.clientWidth;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = canvas.height = Math.round(size * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        proj.scale(size / 2 - 2).translate([size / 2, size / 2]);
        dirty = true;
    }

    function draw() {
        proj.rotate([rot[0], rot[1]]);
        ctx.clearRect(0, 0, size, size);
        ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#272d34'; ctx.fill();
        if (!others) return;
        ctx.beginPath(); path(others); ctx.fillStyle = '#48515b'; ctx.fill();
        ctx.lineWidth = 0.7; ctx.strokeStyle = '#2e343b'; ctx.stroke();
        for (const f of hits) {
            ctx.beginPath(); path(f);
            ctx.fillStyle = f === active ? '#c9f3e5' : '#4cc9a6'; ctx.fill();
            ctx.strokeStyle = '#2e343b'; ctx.stroke();
        }
        // Cities: area proportional to population. Points on the far side are skipped.
        const c = proj.invert([size / 2, size / 2]), k = size / 760;
        ctx.fillStyle = 'rgba(245,245,244,.8)';
        ctx.beginPath();
        for (const [lon, lat, pop] of cities) {
            if (d3.geoDistance(c, [lon, lat]) > 1.5) continue;
            const p = proj([lon, lat]), r = Math.max(0.6, 0.72 * Math.sqrt(pop)) * k;
            ctx.moveTo(p[0] + r, p[1]); ctx.arc(p[0], p[1], r, 0, 7);
        }
        ctx.fill();
        if (active && !tip.hidden) placeTip();
    }

    function placeTip() {
        const c = d3.geoCentroid(active.geometry), at = visited[active.id][1];
        const ll = at ? [at[1], at[0]] : c;
        const front = d3.geoDistance(proj.invert([size / 2, size / 2]), ll) < 1.5;
        tip.style.opacity = front ? 1 : 0;
        const p = proj(ll);
        tip.style.transform = `translate(${p[0]}px, ${p[1]}px) translate(-50%, -140%)`;
    }

    function setActive(f) {
        if (f === active) return;
        active = f; dirty = true;
        tip.hidden = !f;
        if (f) tip.textContent = visited[f.id][0];
        list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(!!f && b.dataset.id === f.id)));
    }

    const near = (a, b) => ((b - a + 540) % 360) - 180; // shortest way round

    function flyTo(id) {
        const f = hits.find((h) => h.id === id);
        if (!f) return;
        setActive(f);
        const [lat, lon] = visited[id][1];
        target = [rot[0] + near(rot[0], -lon), Math.max(-50, Math.min(50, -lat))];
        held = Infinity;                              // stay on the chosen country
        if (still) { rot = target; target = null; dirty = true; }
    }

    let last = 0;
    function tick(now) {
        requestAnimationFrame(tick);
        if (!onScreen || document.hidden) { last = now; return; }
        if (!drag && !target && now - last < 30) return;       // the idle sway does not need 60 fps
        const dt = Math.min(now - last, 60); last = now;
        if (target) {
            const e = 1 - Math.exp(-dt / 220);
            rot[0] += (target[0] - rot[0]) * e; rot[1] += (target[1] - rot[1]) * e;
            dirty = true;
            if (Math.abs(target[0] - rot[0]) + Math.abs(target[1] - rot[1]) < 0.05) target = null;
        } else if (!still && !drag && now > held) {
            // Idle: sway around Africa, where most of the work is.
            phase += dt / 9000;
            const goal = HOME[0] + 34 * Math.sin(phase);
            rot[0] += near(rot[0], goal) * Math.min(1, dt / 900);
            rot[1] += (HOME[1] - rot[1]) * Math.min(1, dt / 900);
            dirty = true;
        }
        if (dirty) { dirty = false; draw(); }
    }

    canvas.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, y: e.clientY, r: rot.slice() }; target = null;
        canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (drag) {
            const k = 57.3 / (size / 2);
            rot = [drag.r[0] + (e.clientX - drag.x) * k, Math.max(-60, Math.min(60, drag.r[1] - (e.clientY - drag.y) * k))];
            dirty = true;
        } else if (e.pointerType === 'mouse') {
            const b = canvas.getBoundingClientRect(), p = [e.clientX - b.left, e.clientY - b.top];
            const inDisc = Math.hypot(p[0] - size / 2, p[1] - size / 2) < size / 2 - 2;
            const ll = inDisc && proj.invert(p);
            const f = ll ? hits.find((h) => d3.geoContains(h, ll)) : null;
            if (f) { setActive(f); held = performance.now() + 2500; } else if (held !== Infinity) setActive(null);
        }
    });
    const drop = () => { if (drag) { drag = null; held = performance.now() + 4000; } };
    canvas.addEventListener('pointerup', drop);
    canvas.addEventListener('pointercancel', drop);

    list.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        flyTo(b.dataset.id);
        const r = canvas.getBoundingClientRect();
        if (r.bottom < 200 || r.top > innerHeight - 200) canvas.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    });

    new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
    new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }).observe(canvas);

    Promise.all(['data/world-110m.json', 'data/cities.json'].map((u) => fetch(u).then((r) => r.json())))
        .then(([world, c]) => {
            const all = topojson.feature(world, world.objects.countries).features;
            hits = all.filter((f) => visited[f.id]);
            others = { type: 'FeatureCollection', features: all.filter((f) => !visited[f.id]) };
            cities = c;
            dirty = true;
        })
        .catch(() => { /* the list of countries still tells the story */ });
    requestAnimationFrame(tick);
})();
