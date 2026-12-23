/**
 * Turns the content in data.js into HTML.
 * Used twice: by main.js in the browser, and by tools/prerender.mjs, which writes the same HTML
 * into index.html so the page is complete for crawlers, CV readers and visitors without JavaScript.
 */
(function () {
    'use strict';
    const D = window.PORTFOLIO;
    const ROLES = ['spatial', 'engineer', 'analyst'];
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const thumb = (src, prefix = '') => 'images/thumbs/' + prefix + src.split('/').pop().replace(/\.\w+$/, '.webp');
    // Display type is uppercased by CSS; abbreviations with meaningful case opt out.
    const title = (t) => esc(t).replace(/\b(EmONC|MSc|MEng)\b/g, '<span class="keep-case">$&</span>');

    const live = D.projects.filter((p) => !p.hidden);
    const projects = [...D.lead.map((id) => live.find((p) => p.id === id)), ...live.filter((p) => !D.lead.includes(p.id))];

    function media(p) {
        if (p.image) return `<img${p.fill ? ' class="fill"' : ''} src="${esc(thumb(p.image))}" alt="" loading="lazy" decoding="async">`;
        return `<span class="cover">${p.flow
            ? `<span class="flow">${p.flow.map((s) => `<span>${esc(s)}</span>`).join('')}</span>`
            : `<span class="cover-title">${title(p.title)}</span>`}</span>`;
    }
    const map = (a) => `<li><button data-src="${esc(a.image)}" data-title="${esc(a.title)}" data-kind="${esc(a.kind)}">
                <img src="${esc(thumb(a.image, 'archive-'))}" alt="" loading="lazy" decoding="async"><span>${esc(a.title)}</span>
            </button></li>`;
    const maps = D.archive.filter((a) => a.image);

    // Keys are element ids in index.html.
    const parts = {
        roleFilters: () => ROLES.map((k) => {
            const r = D.roles[k];
            return `<button data-role="${k}" aria-pressed="false">
                <span class="role-title">${esc(r.label)}</span>
                <span class="role-text">${esc(r.summary)}</span>
                <span class="role-tools">${r.tools.map(esc).join(', ')}</span>
                <span class="role-cta">${projects.filter((p) => p.roles.includes(k)).length} projects</span>
            </button>`;
        }).join(''),
        projectGrid: () => projects.map((p) => `
            <a class="card" href="#work/${p.id}" data-id="${p.id}">
                <span class="card-media">${media(p)}</span>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.summary)}</p>
                <p class="card-meta">${esc([p.roles.map((r) => D.roles[r].label).join(', '), p.year].filter(Boolean).join(', '))}</p>
            </a>`).join(''),
        timeline: () => D.experience.map((j, i) => `
            <details class="job"${i === 0 ? ' open' : ''}>
                <summary>
                    ${j.logo ? `<img src="${esc(j.logo)}" alt="" width="48" height="48" loading="lazy">` : '<span class="job-dot" aria-hidden="true"></span>'}
                    <span class="job-title">${esc(j.role)}</span>
                    <span class="job-org">${esc(j.org)}</span>
                    <span class="job-period">${esc(j.period.replace(' — ', ' to '))}</span>
                </summary>
                <div>
                    ${j.place ? `<p class="job-place">${esc(j.place)}</p>` : ''}
                    ${j.summary ? `<p>${esc(j.summary)}</p>` : ''}
                    ${j.highlights ? `<ul>${j.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
                </div>
            </details>`).join(''),
        pubList: () => D.publications.map((p) => `
            <li><a href="${esc(p.url)}" target="_blank" rel="noopener">
                <b>${esc(p.title)}</b>${p.sub ? `<span>${esc(p.sub)}</span>` : ''}<span>${esc(p.venue)}, ${esc(p.year)}</span>
            </a></li>`).join(''),
        eduList: () => D.education.map((e) => `
            <li><b>${title(e.degree)}</b><time>${esc(e.year)}</time><span>${e.note ? esc(e.note) + '. ' : ''}${esc(e.school)}</span></li>`).join(''),
        certList: () => D.certifications.map((c) => `<li>${esc(c)}</li>`).join(''),
        awardList: () => D.awards.map((a) => `<li>${esc(a)}</li>`).join(''),
        archiveBest: () => maps.filter((a) => a.best).map(map).join(''),
        archiveMore: () => maps.filter((a) => !a.best).map(map).join(''),
        archiveLinks: () => D.archive.filter((a) => a.url).map((a) =>
            `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a> <span>${esc(a.kind)}</span></li>`).join(''),
        countryNames: () => Object.entries(D.countries).sort((a, b) => a[1][0].localeCompare(b[1][0], 'en'))
            .map(([id, c]) => `<li><button data-id="${id}" aria-pressed="false">${esc(c[0])}</button></li>`).join(''),
        countryCount: () => String(Object.keys(D.countries).length)
    };

    window.RENDER = { esc, title, media, projects, parts };
})();
