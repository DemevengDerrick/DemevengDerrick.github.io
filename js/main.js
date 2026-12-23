/**
 * Derrick Demeveng: portfolio.
 * Renders the content in js/data.js and wires up navigation, filters and dialogs.
 * No framework and no third-party requests. globe.js and model.js are independent of this file.
 */
(function () {
    'use strict';

    const D = window.PORTFOLIO;
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const { esc, title, media, projects, parts } = window.RENDER;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ext = (url) => url[0] === '#' ? '' : ' target="_blank" rel="noopener"';

    const phone = matchMedia('(max-width: 600px)').matches;
    const PAGE = phone ? 6 : 12;

    /* ---------- Rendering ---------- */
    function render() {
        // index.html already holds this content (tools/prerender.mjs). Only replace what has changed since.
        const norm = document.createElement('div');
        for (const id of ['roleFilters', 'projectGrid', 'timeline', 'pubList', 'eduList', 'certList', 'awardList', 'countryNames']) {
            const el = document.getElementById(id);
            norm.innerHTML = parts[id]();
            if (el.innerHTML.replace(/<!--.*?-->/g, '') !== norm.innerHTML) el.innerHTML = parts[id]();
        }
        $('#topicFilters').innerHTML = [['all', 'All topics'], ...Object.entries(D.topics)]
            .map(([k, v]) => `<button data-topic="${k}" aria-pressed="${k === 'all'}">${esc(v)}</button>`).join('');
        $('#year').textContent = new Date().getFullYear();
        if (matchMedia('(max-width: 900px)').matches) $('#countryList').open = false;
    }

    /* ---------- Navigation ---------- */
    function initNav() {
        const nav = $('#nav'), toggle = $('.nav-toggle');
        const setMenu = (open) => { nav.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open));
            $('#main').inert = open;
            document.documentElement.classList.toggle('is-locked', open);
        };
        matchMedia('(min-width: 901px)').addEventListener('change', () => setMenu(false));
        toggle.onclick = () => setMenu(!nav.classList.contains('is-open'));
        $('#menu').onclick = (e) => { if (e.target.closest('a')) setMenu(false); };
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
        });

        const links = $$('#menu a');
        const io = new IntersectionObserver((entries) => entries.forEach((en) => {
            if (!en.isIntersecting) return;
            links.forEach((l) => l.getAttribute('href') === '#' + en.target.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
        }), { rootMargin: '-45% 0px -50% 0px' });
        $$('main > section').forEach((s) => io.observe(s));
    }

    /* ---------- Filters ---------- */
    const filter = { role: null, topic: 'all', q: '', all: false };
    const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const haystack = new Map(projects.map((p) => [p.id, fold([p.title, p.summary, p.description, p.year, D.topics[p.topic],
        ...p.tools, ...p.roles.map((r) => D.roles[r].label)].join(' '))]));
    let shown = projects;

    function apply() {
        const words = fold(filter.q).split(/\s+/).filter(Boolean);
        shown = projects.filter((p) => (!filter.role || p.roles.includes(filter.role)) &&
            (filter.topic === 'all' || p.topic === filter.topic) &&
            words.every((w) => haystack.get(p.id).includes(w)));
        const visible = new Set((filter.all ? shown : shown.slice(0, PAGE)).map((p) => p.id));
        $$('#projectGrid .card').forEach((c) => { c.hidden = !visible.has(c.dataset.id); });
        $$('#roleFilters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === filter.role)));
        $$('#topicFilters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === filter.topic)));
        $('#filterStatus').textContent = shown.length ? `Showing ${visible.size} of ${shown.length} projects` : '';
        $('#gridEmpty').hidden = shown.length > 0;
        const more = $('#showAll');
        more.hidden = visible.size === shown.length;
        more.textContent = `Show all ${shown.length} projects`;
    }
    const change = (patch) => {
        Object.assign(filter, { all: false }, patch);
        if (document.startViewTransition && !still && !('q' in patch)) document.startViewTransition(apply); else apply();
    };

    function initFilters() {
        $('#roleFilters').onclick = (e) => {
            const b = e.target.closest('button'); if (!b) return;
            change({ role: filter.role === b.dataset.role ? null : b.dataset.role });
        };
        $('#topicFilters').onclick = (e) => { const b = e.target.closest('button'); if (b) change({ topic: b.dataset.topic }); };
        $('#search').oninput = (e) => change({ q: e.target.value });
        $('#clearFilters').onclick = () => { $('#search').value = ''; change({ role: null, topic: 'all', q: '' }); $('#search').focus(); };
        $('#showAll').onclick = () => {
            filter.all = true; apply();
            const next = $$('#projectGrid .card:not([hidden])')[PAGE]; if (next) next.focus({ preventScroll: true });
        };
        apply();
    }

    /* ---------- Project dialog. Each project has its own link: #work/<id> ---------- */
    function flash(button, text) {
        const old = button.dataset.label || (button.dataset.label = button.textContent);
        button.textContent = text;
        clearTimeout(button._t); button._t = setTimeout(() => { button.textContent = old; }, 1800);
    }
    const copy = (button, text) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
        .then(() => flash(button, 'Copied'), () => flash(button, text));

    function initDialogs() {
        const dlg = $('#projectDialog'), box = $('#lightbox');
        let current = null;

        function fill(p) {
            current = p;
            $('#pTitle').innerHTML = title(p.title);
            $('#pMeta').textContent = [p.roles.map((r) => D.roles[r].label).join(', '), D.topics[p.topic], p.year].filter(Boolean).join(' / ');
            const img = p.image && `<figure><a href="${esc(p.image)}" target="_blank" rel="noopener"><img src="${esc(p.image)}" alt="${esc(p.title)}"></a>${p.credit ? `<figcaption>${esc(p.credit)}</figcaption>` : ''}</figure>`;
            $('#pMedia').innerHTML = p.video
                ? `<iframe src="${esc(p.video.replace('www.youtube.com', 'www.youtube-nocookie.com'))}" title="Video: ${esc(p.title)}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`
                : img || (p.flow ? media(p) : '');
            $('#pDesc').textContent = p.brief ? '' : p.description;
            $('#pBrief').innerHTML = (p.brief || []).map(([h, t]) => `<div><dt>${esc(h)}</dt><dd>${esc(t)}</dd></div>`).join('');
            $('#pLinks').innerHTML = (p.links || []).map((l) => `<a class="btn" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}</a>`).join('');
            $('#pTools').textContent = p.tools.join(', ');
            $('#pMore').innerHTML = (p.gallery || []).filter((s) => s !== p.image)
                .map((s, i) => `<img src="${esc(s)}" alt="${esc(p.title)}, figure ${i + 2}" loading="lazy">`).join('');
            dlg.scrollTop = 0;
        }
        const siblings = () => shown.includes(current) ? shown : projects;
        const go = (d) => { const s = siblings(); location.replace('#work/' + s[(s.indexOf(current) + d + s.length) % s.length].id); };

        function route() {
            const m = location.hash.match(/^#work\/([\w-]+)$/), p = m && projects.find((x) => x.id === m[1]);
            if (p) { fill(p); if (!dlg.open) dlg.showModal(); $('#pTitle').focus(); }
            else if (dlg.open) dlg.close();
        }
        // Opening pushes a history entry, so the browser's Back button closes the project.
        dlg.addEventListener('close', () => {
            $('#pMedia').innerHTML = '';                // stops any video
            if (location.hash.startsWith('#work/')) history.replaceState(null, '', location.pathname + location.search);
            const card = current && $(`.card[data-id="${current.id}"]`);
            if (card && !card.hidden && !location.hash) card.focus({ preventScroll: false });
        });
        window.addEventListener('hashchange', route);
        $('#pPrev').onclick = () => go(-1);
        $('#pNext').onclick = () => go(1);
        $('#pClose').onclick = () => dlg.close();
        $('#pCopy').onclick = (e) => copy(e.currentTarget, location.href);
        dlg.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
        });
        [dlg, box].forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

        $('#archive').onclick = (e) => {
            const b = e.target.closest('button[data-src]'); if (!b) return;
            $('img', box).src = b.dataset.src; $('img', box).alt = b.dataset.title;
            $('figcaption', box).textContent = `${b.dataset.title} (${b.dataset.kind})`;
            box.showModal();
        };
        $('#lClose').onclick = () => box.close();
        $('#copyEmail').onclick = (e) => copy(e.currentTarget, 'demeveng@gmail.com');
        route();
    }

    render();
    initNav();
    initFilters();
    initDialogs();
})();
