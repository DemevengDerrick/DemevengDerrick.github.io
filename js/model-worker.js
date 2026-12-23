/**
 * Travel-time model for Malawi. Runs in a Web Worker so the page never stutters.
 *
 * Method: least-cost path (Dijkstra, 8 neighbours) over a 30 arc-second friction surface,
 * accumulated outward from every facility, then overlaid on gridded population.
 * This is the same family of method as AccessMod / the Malaria Atlas travel-time maps.
 *
 * Inputs are built by tools/build-model-data.py. See data/README.md for sources.
 */
'use strict';

const BASE = new URL('../data/', self.location.href);
let G = null;                 // grid description (mwi.json)
let N = 0;                    // number of cells
let pop, inside;              // people per cell; 1 where the cell is in Malawi
const friction = {};          // minutes per metre, by mode
const baseline = {};          // travel time from existing hospitals, by mode and hospital set
let stepX, stepY, stepD;      // metres between neighbouring cells, by row

async function gunzip(name) {
    const res = await fetch(new URL(name, BASE));
    if (!res.ok) throw new Error(name + ': HTTP ' + res.status);
    return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function loadFriction(mode) {
    if (friction[mode]) return;
    const q = new Uint8Array(await gunzip(mode === 'walk' ? 'mwi-walk.bin.gz' : 'mwi-motor.bin.gz'));
    const lut = Float32Array.from({ length: 256 }, (_, i) => 0.0005 * Math.pow(500, i / 255)); // log-scaled bytes
    friction[mode] = Float32Array.from(q, (v) => lut[v]);
}

async function load() {
    const [meta, popBuf] = await Promise.all([
        fetch(new URL('mwi.json', BASE)).then((r) => { if (!r.ok) throw new Error('mwi.json: HTTP ' + r.status); return r.json(); }),
        gunzip('mwi-pop.bin.gz'),
        loadFriction('motor')
    ]);
    G = meta; N = G.w * G.h;
    const raw = new Uint16Array(popBuf);
    pop = new Float32Array(N); inside = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (raw[i] !== 65535) { pop[i] = raw[i]; inside[i] = 1; }
    stepX = new Float32Array(G.h); stepD = new Float32Array(G.h);
    stepY = 111320 * G.res;
    for (let y = 0; y < G.h; y++) {
        stepX[y] = stepY * Math.cos((G.north - (y + 0.5) * G.res) * Math.PI / 180);
        stepD[y] = Math.hypot(stepX[y], stepY);
    }
}

const cellOf = (lon, lat) => {
    const x = Math.floor((lon - G.west) / G.res), y = Math.floor((G.north - lat) / G.res);
    return x >= 0 && y >= 0 && x < G.w && y < G.h ? y * G.w + x : -1;
};

/* Binary heap on flat arrays: entries are never decreased, stale ones are skipped on pop. */
let hk = new Float32Array(1 << 16), hv = new Int32Array(1 << 16), hn = 0;
function push(k, v) {
    if (hn === hk.length) {
        const k2 = new Float32Array(hn * 2), v2 = new Int32Array(hn * 2);
        k2.set(hk); v2.set(hv); hk = k2; hv = v2;
    }
    let i = hn++;
    while (i > 0) {
        const p = (i - 1) >> 1;
        if (hk[p] <= k) break;
        hk[i] = hk[p]; hv[i] = hv[p]; i = p;
    }
    hk[i] = k; hv[i] = v;
}
let topK = 0;
function popMin() {
    const v = hv[0]; topK = hk[0];
    const k = hk[--hn], w = hv[hn];
    let i = 0;
    for (;;) {
        let c = 2 * i + 1;
        if (c >= hn) break;
        if (c + 1 < hn && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= k) break;
        hk[i] = hk[c]; hv[i] = hv[c]; i = c;
    }
    hk[i] = k; hv[i] = w;
    return v;
}

/**
 * Spread travel time outward from `sources` into `time` (minutes), up to `limit`.
 * `time` may already hold a solution: only cells the new sources improve are touched,
 * which makes adding a facility much cheaper than solving from scratch.
 */
function spread(time, F, sources, limit, onSettle) {
    const { w, h } = G;
    hn = 0;
    for (const s of sources) if (s >= 0 && time[s] > 0) { time[s] = 0; push(0, s); }
    while (hn) {
        const i = popMin(), t = topK;
        if (t > time[i]) continue;
        if (onSettle) onSettle(i);
        const y = (i / w) | 0, x = i - y * w, f = F[i];
        const dx = stepX[y] / 2, dy = stepY / 2, dd = stepD[y] / 2;
        for (let oy = -1; oy <= 1; oy++) {
            const ny = y + oy; if (ny < 0 || ny >= h) continue;
            for (let ox = -1; ox <= 1; ox++) {
                if (!ox && !oy) continue;
                const nx = x + ox; if (nx < 0 || nx >= w) continue;
                const j = ny * w + nx;
                const nt = t + (f + F[j]) * (oy === 0 ? dx : ox === 0 ? dy : dd);
                if (nt < time[j] && nt <= limit) { time[j] = nt; push(nt, j); }
            }
        }
    }
}

async function base(mode, more) {
    const key = mode + (more ? '+' : '');
    await loadFriction(mode);
    if (!baseline[key]) {
        const t = new Float32Array(N).fill(Infinity);
        spread(t, friction[mode], G.facilities.concat(more ? G.more : []).map((f) => cellOf(f[1], f[2])), Infinity);
        baseline[key] = t;
    }
    return baseline[key];
}

function covered(time, limit) {
    let s = 0;
    for (let i = 0; i < N; i++) if (time[i] <= limit) s += pop[i];
    return s;
}

async function solve({ mode, more, limit, sites }) {
    const time = (await base(mode, more)).slice();
    const gains = [];
    let last = covered(time, limit);
    const start = last;
    for (const s of sites) {
        spread(time, friction[mode], [cellOf(s[0], s[1])], Infinity);
        const now = covered(time, limit);
        gains.push(now - last); last = now;
    }
    return { time, covered: last, baseline: start, gains, people: G.people };
}

/**
 * Greedy siting: among candidate cells, find the one that would bring the most
 * currently-unreached people within `limit` minutes.
 */
async function suggest({ mode, more, limit, sites }) {
    const { time } = await solve({ mode, more, limit, sites });
    const F = friction[mode];
    const B = 6;                                       // screen on ~5.5 km blocks first
    const bw = Math.ceil(G.w / B), bh = Math.ceil(G.h / B);
    const unmet = new Float32Array(bw * bh), best = new Int32Array(bw * bh).fill(-1);
    for (let i = 0; i < N; i++) {
        if (!inside[i] || time[i] <= limit) continue;
        const y = (i / G.w) | 0, x = i - y * G.w, b = ((y / B) | 0) * bw + ((x / B) | 0);
        unmet[b] += pop[i];
        if (best[b] < 0 || pop[i] > pop[best[b]]) best[b] = i;  // candidate = busiest unreached cell
    }
    // Rank blocks by unmet need in their neighbourhood, then test the top ones exactly.
    const score = [];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const b = y * bw + x; if (best[b] < 0) continue;
        let s = 0;
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            const nx = x + ox, ny = y + oy;
            if (nx >= 0 && ny >= 0 && nx < bw && ny < bh) s += unmet[ny * bw + nx];
        }
        score.push([s, best[b]]);
    }
    score.sort((a, b) => b[0] - a[0]);
    const candidates = score.slice(0, limit > 60 ? 80 : 150);
    const scratch = new Float32Array(N).fill(Infinity);
    let top = null;
    let tested = 0;
    const test = (c) => {
        let gain = 0; tested++;
        // Friction is averaged between cells, so time from the site equals time to the site.
        spread(scratch, F, [c], limit, (i) => { if (time[i] > limit) gain += pop[i]; });
        // Reset only the area this candidate touched.
        resetAround(scratch, c, []);
        if (top && gain <= top.gain) return false;
        top = { gain, cell: c };
        return true;
    };
    for (const [, c] of candidates) test(c);
    // Refine: walk from the winner to better neighbours, with ever smaller steps.
    for (const step of [6, 3, 1]) {
        for (let moved = true, turns = 0; moved && top && turns < 8; turns++) {
            moved = false;
            const y = (top.cell / G.w) | 0, x = top.cell - y * G.w;
            for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
                const nx = x + ox * step, ny = y + oy * step, j = ny * G.w + nx;
                if ((ox || oy) && nx >= 0 && ny >= 0 && nx < G.w && ny < G.h && inside[j] && test(j)) moved = true;
            }
        }
    }
    if (!top || top.gain < 1) return { site: null, tested };
    const y = (top.cell / G.w) | 0, x = top.cell - y * G.w;
    return { site: [G.west + (x + 0.5) * G.res, G.north - (y + 0.5) * G.res], tested };
}

function resetAround(a, start, stack) {
    const { w, h } = G;
    a[start] = Infinity; stack.push(start);
    while (stack.length) {
        const i = stack.pop(), y = (i / w) | 0, x = i - y * w;
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox, ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const j = ny * w + nx;
            if (a[j] !== Infinity) { a[j] = Infinity; stack.push(j); }
        }
    }
}

let ready = null;
self.onmessage = async ({ data: { id, op, args } }) => {
    try {
        await (ready = ready || load().catch((e) => { ready = null; throw e; })); // a failed load can be retried
        const t0 = performance.now();
        const out = op === 'init' ? { grid: G, inside: inside.slice() } : op === 'suggest' ? await suggest(args) : await solve(args);
        out.ms = performance.now() - t0;
        self.postMessage({ id, out }, [out.time, out.inside].filter(Boolean).map((a) => a.buffer));
    } catch (err) {
        self.postMessage({ id, error: String(err && err.message || err) });
    }
};
