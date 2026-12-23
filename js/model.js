/**
 * "Who can reach a hospital in time?": map, controls and read-outs.
 * The computation lives in model-worker.js; this file only draws and listens.
 * Nothing is downloaded until the section is about to scroll into view.
 */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const box = $('modelMap'), canvas = $('modelCanvas'), status = $('modelStatus');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MAX_SITES = 6;
    const TOWNS = [['Mzuzu', 34.02, -11.46], ['Lilongwe', 33.79, -13.97], ['Blantyre', 35.0, -15.79], ['Karonga', 33.93, -9.93], ['Mangochi', 35.26, -14.48]];

    const state = { mode: 'motor', more: false, limit: 60, sites: [] };
    let grid, inside, dots, time, reach = 0, W = 0, H = 0, view, land, zone, frame = 0, ticket = 0;

    /* ---------- Worker calls ---------- */
    let worker, seq = 0;
    const waiting = new Map();
    function call(op, args) {
        if (!worker) {
            worker = new Worker('js/model-worker.js');
            worker.onmessage = ({ data }) => {
                const w = waiting.get(data.id); waiting.delete(data.id);
                data.error ? w.no(new Error(data.error)) : w.yes(data.out);
            };
            worker.onerror = (e) => { waiting.forEach((w) => w.no(e)); waiting.clear(); };
        }
        return new Promise((yes, no) => { waiting.set(++seq, { yes, no }); worker.postMessage({ id: seq, op, args }); });
    }

    /* ---------- Geometry ----------
       Malawi is about 2.4 times taller than it is wide. On wide screens the map is turned so
       north points left; on phones it stands upright. `view` maps grid cells to pixels. */
    const SIZE = { w: 389, h: 932 };                   // grid size, known before the data arrives
    function layout() {
        W = box.clientWidth;
        const turned = W > 720, squash = Math.cos(13.3 * Math.PI / 180);
        const pad = turned ? 26 : 14;
        const gw = SIZE.w * squash, gh = SIZE.h;
        const k = turned ? (W - pad * 2) / gh : Math.min((W - pad * 2) / gw, Math.max(400, Math.min(780, innerHeight * 0.6)) / gh);
        H = Math.round((turned ? gw : gh) * k + pad * 2);
        canvas.style.height = H + 'px';
        const dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = W * dpr; canvas.height = H * dpr;
        const ox = turned ? pad : (W - gw * k) / 2;
        view = {
            turned, k, dpr, squash,
            to: turned ? (x, y) => [ox + y * k, pad + (SIZE.w - x) * squash * k] : (x, y) => [ox + x * squash * k, pad + y * k],
            from: turned ? (px, py) => [SIZE.w - (py - pad) / (squash * k), (px - ox) / k] : (px, py) => [(px - ox) / (squash * k), (py - pad) / k]
        };
        // Matrix that draws a grid-sized image into the same frame.
        view.matrix = turned ? [0, -squash * k, k, 0, ox, pad + gw * k] : [squash * k, 0, 0, k, ox, pad];
    }
    const cell = (lon, lat) => [(lon - grid.west) / grid.res, (grid.north - lat) / grid.res];

    function paint(test, rgba) {
        const c = document.createElement('canvas'); c.width = grid.w; c.height = grid.h;
        const g = c.getContext('2d'), im = g.createImageData(grid.w, grid.h), px = new Uint32Array(im.data.buffer);
        for (let i = 0; i < px.length; i++) if (test(i)) px[i] = rgba;
        g.putImageData(im, 0, 0);
        return c;
    }

    function draw() {
        if (!grid) return;
        const { dpr, matrix: m, to } = view;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        ctx.save(); ctx.transform(...m);
        ctx.drawImage(land, 0, 0);
        if (zone) ctx.drawImage(zone, 0, 0);
        ctx.restore();

        // People. Two passes so each colour is a single path.
        const r = Math.max(0.8, Math.min(1.7, W / 820));
        for (const on of [false, true]) {
            ctx.beginPath();
            for (let i = 0; i < dots.length; i += 2) {
                const x = dots[i] / 64, y = dots[i + 1] / 64;
                const t = time ? time[(y | 0) * grid.w + (x | 0)] : Infinity;
                if ((t <= reach) !== on) continue;
                const p = to(x, y); ctx.moveTo(p[0] + r, p[1]); ctx.arc(p[0], p[1], r, 0, 7);
            }
            ctx.fillStyle = on ? '#4cc9a6' : '#f5f5f4'; ctx.fill();
        }

        const label = (text, p, dx, dy, align) => {
            ctx.textAlign = align; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(39,45,52,.85)'; ctx.lineJoin = 'round';
            ctx.strokeText(text, p[0] + dx, p[1] + dy); ctx.fillText(text, p[0] + dx, p[1] + dy);
        };
        // Existing hospitals: squares. Added hospitals: numbered discs.
        for (const f of state.more ? grid.facilities.concat(grid.more) : grid.facilities) {
            const p = to(...cell(f[1], f[2]));
            ctx.fillStyle = '#1b1f24'; ctx.fillRect(p[0] - 5, p[1] - 5, 10, 10);
            ctx.fillStyle = '#fff'; ctx.fillRect(p[0] - 3.5, p[1] - 3.5, 7, 7);
        }
        ctx.font = '500 14px Inter, sans-serif'; ctx.fillStyle = '#f5f5f4';
        for (const [n, lon, lat] of TOWNS) label(n, to(...cell(lon, lat)), 10, -9, 'left');
        ctx.fillStyle = '#9aa3ad';
        label('Lake Malawi', to(...cell(34.62, -12.35)), 0, 0, 'center');

        ctx.textBaseline = 'middle';
        state.sites.forEach((s, i) => {
            const p = to(...cell(s[0], s[1]));
            ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, 7); ctx.fillStyle = '#1b1f24'; ctx.fill();
            ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
            ctx.fillStyle = '#1b1f24'; ctx.textAlign = 'center'; ctx.font = '600 13px Inter, sans-serif';
            ctx.fillText(i + 1, p[0], p[1] + 0.5);
        });
        ctx.textBaseline = 'alphabetic';

        furniture();
    }

    // North arrow, scale bar and key: a map without them is only a picture.
    function furniture() {
        const y = view.turned ? 34 : H - 22;
        ctx.strokeStyle = ctx.fillStyle = '#c3c9cf'; ctx.lineWidth = 1.5; ctx.font = '500 13px Inter, sans-serif'; ctx.textAlign = 'left';
        const km = 100, len = km * 1000 / (111320 * grid.res) * view.k;
        const x = view.turned ? 84 : 8;
        ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y); ctx.lineTo(x + len, y); ctx.lineTo(x + len, y - 4); ctx.stroke();
        ctx.fillText(km + ' km', x, y + 17);
        const ax = view.turned ? 48 : W - 18, ay = view.turned ? y : 34;
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(view.turned ? -Math.PI / 2 : 0);
        ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -11); ctx.moveTo(-5, -5); ctx.lineTo(0, -11); ctx.lineTo(5, -5); ctx.stroke();
        ctx.restore();
        ctx.textAlign = 'center'; ctx.fillText('N', view.turned ? ax - 22 : ax, view.turned ? ay + 5 : ay - 17);
    }

    /* ---------- Update ---------- */
    const people = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : n < 1000 ? 'fewer than 1,000' : (Math.round(n / 1000) * 1000).toLocaleString('en');
    const limitText = () => ({ 30: '30 minutes', 60: '1 hour', 120: '2 hours' }[state.limit]);

    function sweep() {
        cancelAnimationFrame(frame);
        zone = null;
        const end = state.limit, t0 = performance.now(), D = still ? 0 : 1100;
        const step = (now) => {
            const u = D ? Math.min(1, (now - t0) / D) : 1;
            reach = u === 1 ? end : end * (1 - Math.pow(1 - u, 2));
            if (u === 1) zone = paint((i) => inside[i] && time[i] <= end, 0x2ea6c94c); // ABGR: teal, 18% opacity
            draw();
            if (u < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    }

    // `state` is what the visitor asked for, `good` the last state the map actually shows.
    let good = null, jobs = 0;
    const ask = () => ({ mode: state.mode, more: state.more, limit: state.limit, sites: state.sites.slice() });
    const stamp = () => JSON.stringify(state);
    const kind = () => state.more ? 'a government, mission or community hospital' : 'a central or district hospital';

    async function solve() {
        const mine = ++ticket, q = ask();
        let out;
        try { out = await call('solve', q); }
        catch (err) {
            if (mine !== ticket) return;
            if (good) { Object.assign(state, good, { sites: good.sites.slice() }); sync(); } // never show old numbers under new settings
            throw Object.assign(err, { retry: () => { Object.assign(state, q); sync(); run(solve); } });
        }
        if (mine !== ticket) return;                   // a newer request has overtaken this one
        good = q; time = out.time;
        const pct = out.covered / out.people * 100;
        $('outPct').textContent = pct.toFixed(pct > 99 ? 1 : 0) + '%';
        $('outPctLabel').textContent = `of people within ${limitText()} ${state.mode === 'walk' ? 'on foot ' : ''}of ${kind()}`;
        $('outOff').textContent = people(out.people - out.covered);
        $('siteEmpty').hidden = state.sites.length > 0;
        $('siteList').replaceChildren(...out.gains.map((g, i) => {
            const li = document.createElement('li'), b = document.createElement('button');
            li.textContent = `reaches ${people(g)} more people `;
            b.textContent = 'Remove'; b.setAttribute('aria-label', `Remove hospital ${i + 1}`);
            b.onclick = () => { if (jobs) return; state.sites.splice(i, 1); run(solve); };
            li.append(b); return li;
        }));
        sweep();
    }

    async function run(job, message) {
        jobs++; box.classList.add('is-busy'); buttons();
        say(message || '');
        try { await job(); if (jobs === 1) say(''); }
        catch (err) {
            console.error(err);
            if (typeof DecompressionStream === 'undefined') say('This browser is too old to run the model. The method and sources are described below.');
            else say('Some of the data did not load.', err.retry || (() => run(job, message)));
        }
        if (!--jobs) box.classList.remove('is-busy');
        buttons();
    }
    function say(text, retry) {
        status.textContent = text; status.hidden = !text;
        if (!retry) return;
        const b = document.createElement('button');
        b.textContent = 'Try again'; b.onclick = retry;
        status.append(' ', b);
    }
    function buttons() {
        $('suggestBtn').disabled = jobs > 0 || !grid || state.sites.length >= MAX_SITES;
        $('resetBtn').disabled = jobs > 0 || !state.sites.length;
    }
    function sync() { // make the controls match `state`
        for (const [name, v] of [['mode', state.mode], ['limit', state.limit], ['more', state.more ? 1 : 0]]) {
            document.querySelector(`input[name=${name}][value="${v}"]`).checked = true;
        }
    }

    /* ---------- Controls ---------- */
    $('modeCtl').onchange = (e) => { state.mode = e.target.value; if (grid) run(solve); };
    $('limitCtl').onchange = (e) => { state.limit = +e.target.value; if (grid) run(solve); };
    $('moreCtl').onchange = (e) => { state.more = e.target.value === '1'; if (grid) run(solve); };
    $('resetBtn').onclick = () => { state.sites = []; run(solve); };
    $('suggestBtn').onclick = () => run(async () => {
        const asked = stamp();
        const { site } = await call('suggest', ask());
        if (!site || stamp() !== asked) return;        // settings changed meanwhile: this answer is for another question
        state.sites.push(site); await solve();
    }, 'Testing locations…');
    canvas.onclick = (e) => {
        if (jobs || !grid) return;
        const b = canvas.getBoundingClientRect(), [x, y] = view.from(e.clientX - b.left, e.clientY - b.top);
        const i = Math.floor(y) * grid.w + Math.floor(x);
        if (x < 0 || y < 0 || x >= grid.w || y >= grid.h || !inside[i]) return;
        if (state.sites.length >= MAX_SITES) { say(`That is the limit of ${MAX_SITES} hospitals. Remove one to try another.`); setTimeout(() => say(''), 3000); return; }
        state.sites.push([grid.west + x * grid.res, grid.north - y * grid.res]);
        run(solve);
    };

    /* ---------- Start ---------- */
    async function start() {
        const dotData = fetch('data/mwi-dots.bin.gz').then((r) => { if (!r.ok) throw new Error('dots: HTTP ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); });
        dotData.catch(() => {});              // reported below, together with any worker error
        const init = await call('init');
        dots = new Uint16Array(await dotData);
        if (grid) return solve();
        inside = init.inside; grid = init.grid;
        land = paint((i) => inside[i], 0xff4b423b);
        layout(); draw();
        await solve();
        say('');
    }
    // Reserve the map's space now, so links to later sections land where they should.
    layout();
    let seen = box.clientWidth;
    new ResizeObserver(() => { if (box.clientWidth !== seen) { seen = box.clientWidth; layout(); draw(); } }).observe(box);
    new IntersectionObserver((en, io) => {
        if (!en[0].isIntersecting) return;
        io.disconnect(); run(start);
    }, { rootMargin: '500px' }).observe(box);
})();
