// build.js: builds each micro-frontend separately and the monolith bundle. No dependencies.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const write = (f, s) => {
  fs.mkdirSync(path.dirname(path.join(__dirname, f)), { recursive: true });
  fs.writeFileSync(path.join(__dirname, f), s);
};
const wrap = (...parts) => '(function () {\n"use strict";\n' + parts.join('\n') + '\n})();\n';

const kit = read('common/kit.js');
const comps = {
  header: read('mfe-header/src/header.js'),
  gallery: read('mfe-gallery/src/gallery.js'),
  footer: read('mfe-footer/src/footer.js'),
};

const rows = [];
for (const name of Object.keys(comps)) {
  const code = wrap(kit, comps[name]);          // each micro-frontend carries its own copy of the kit
  write(`mfe-${name}/dist/${name}.js`, code);
  rows.push([`mfe-${name} (${name}.js)`, code]);
}
const mono = wrap(kit, comps.header, comps.gallery, comps.footer);   // the kit appears once
write('monolith/dist/app.js', mono);
write('monolith/dist/index.html', read('monolith/src/index.html'));
write('monolith/dist/measure.js', read('common/measure.js'));
write('shell/measure.js', read('common/measure.js'));

const size = s => ({ raw: Buffer.byteLength(s), gz: zlib.gzipSync(s, { level: 9 }).length });
let csv = 'bundle,raw_bytes,gzip_bytes\n';
let sumRaw = 0, sumGz = 0;
console.log('\nBundle sizes (no minification):');
rows.forEach(([n, code]) => {
  const s = size(code); sumRaw += s.raw; sumGz += s.gz;
  console.log(`  ${n.padEnd(28)} raw ${String(s.raw).padStart(6)} B   gzip ${String(s.gz).padStart(6)} B`);
  csv += `${n},${s.raw},${s.gz}\n`;
});
const m = size(mono);
console.log(`  ${'sum of 3 micro-frontends'.padEnd(28)} raw ${String(sumRaw).padStart(6)} B   gzip ${String(sumGz).padStart(6)} B`);
console.log(`  ${'monolith (app.js)'.padEnd(28)} raw ${String(m.raw).padStart(6)} B   gzip ${String(m.gz).padStart(6)} B`);
console.log(`  difference (micro-frontends minus monolith): raw ${sumRaw - m.raw} B, gzip ${sumGz - m.gz} B\n`);
csv += `sum of 3 micro-frontends,${sumRaw},${sumGz}\nmonolith (app.js),${m.raw},${m.gz}\n`;
write('bundle-sizes.csv', csv);
