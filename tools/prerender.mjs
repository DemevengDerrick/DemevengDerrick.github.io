/**
 * Write the content of js/data.js into index.html, between the matching <!-- id --> markers' elements.
 * Run after editing js/data.js:   node tools/prerender.mjs
 * The browser renders the same HTML again from data.js, so visitors never see stale content if this is
 * forgotten; only crawlers and visitors without JavaScript would.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const context = { window: {} };
vm.createContext(context);
for (const f of ['js/data.js', 'js/render.js']) vm.runInContext(read(f), context, { filename: f });

let html = read('index.html');
for (const [id, build] of Object.entries(context.window.RENDER.parts)) {
    const open = `<!-- ${id} -->`, close = `<!-- /${id} -->`;
    const a = html.indexOf(open), b = html.indexOf(close);
    if (a < 0 || b < a) throw new Error(`index.html has no ${open} … ${close} markers`);
    html = html.slice(0, a + open.length) + build().replace(/\r/g, '') + html.slice(b);
}
fs.writeFileSync(new URL('index.html', root), html);
console.log('index.html updated');
