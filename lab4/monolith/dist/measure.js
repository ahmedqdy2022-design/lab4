/* measure.js: measurement panel. Same file is used by the shell and the monolith.
   It, the manifest and the icons are excluded from the request and size counts so both variants are compared fairly. */
(function () {
  const variant = document.documentElement.dataset.variant || 'app';
  const KEY = 'mfe-runs-' + variant;
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const put = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} };

  const box = document.createElement('section');
  box.style.cssText = 'font:14px "Segoe UI",system-ui,sans-serif;background:#fff;border-top:3px solid #1d1b2e;padding:20px 28px 36px;color:#1d1b2e';
  box.innerHTML =
    '<h3 style="margin:0 0 4px;font-size:18px">Measurements: ' + variant + '</h3>' +
    '<p id="m-files" style="margin:0 0 14px;color:#6b6880"></p>' +
    '<div id="m-cards" style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px"></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
    '<button id="m-auto" style="padding:8px 14px;border:1.5px solid #1d1b2e;background:#1d1b2e;color:#fff;border-radius:8px;font:inherit;cursor:pointer">Auto-run (6 times)</button>' +
    '<button id="m-csv" style="padding:8px 14px;border:1.5px solid #1d1b2e;background:#fff;border-radius:8px;font:inherit;cursor:pointer">Export CSV</button>' +
    '<button id="m-clear" style="padding:8px 14px;border:1.5px solid #1d1b2e;background:#fff;border-radius:8px;font:inherit;cursor:pointer">Clear log</button></div>' +
    '<div style="overflow-x:auto"><table id="m-tbl" style="border-collapse:collapse;min-width:560px;font-variant-numeric:tabular-nums"></table></div>';
  document.body.append(box);
  const $ = id => box.querySelector('#' + id);
  const card = (label, val) => '<div style="border:1px solid #e3ded3;border-radius:8px;padding:10px 16px;min-width:150px"><div style="color:#6b6880;font-size:13px">' + label + '</div><div style="font-size:24px;font-weight:600">' + val + '</div></div>';
  const th = 'padding:6px 12px;border-bottom:1px solid #e3ded3;text-align:right';

  function render() {
    const runs = get();
    const avg = k => runs.slice(1).length ? (runs.slice(1).reduce((s, r) => s + r[k], 0) / runs.slice(1).length).toFixed(1) : '-';
    let h = '<tr>' + ['#', 'DOMContentLoaded (ms)', 'Load (ms)', 'Requests', 'Transferred (KB)', 'JS (KB)'].map((t, i) => '<th style="' + th + (i === 0 ? ';text-align:left' : '') + ';border-bottom:2px solid #1d1b2e">' + t + '</th>').join('') + '</tr>';
    runs.forEach((r, i) => {
      h += '<tr>' + [i + 1 + (i === 0 ? ' (cold)' : ''), r.dcl, r.load, r.reqs, r.kb, r.js].map((v, j) => '<td style="' + th + (j === 0 ? ';text-align:left' : '') + '">' + v + '</td>').join('') + '</tr>';
    });
    h += '<tr style="font-weight:600;background:#f0f3ff">' + ['Average (without run 1)', avg('dcl'), avg('load'), avg('reqs'), avg('kb'), avg('js')].map((v, j) => '<td style="' + th + (j === 0 ? ';text-align:left' : '') + '">' + v + '</td>').join('') + '</tr>';
    $('m-tbl').innerHTML = h;
  }

  $('m-clear').onclick = () => { put([]); render(); };
  $('m-auto').onclick = () => { put([]); sessionStorage.setItem('mfe-auto', '6'); location.reload(); };
  $('m-csv').onclick = () => {
    const csv = 'run,dcl_ms,load_ms,requests,transferred_kb,js_kb\n' + get().map((r, i) => [i + 1, r.dcl, r.load, r.reqs, r.kb, r.js].join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'runs-' + variant + '.csv'; a.click();
  };

  window.addEventListener('load', () => setTimeout(() => {
    const n = performance.getEntriesByType('navigation')[0];
    // PWA files (manifest, icons) exist only in the shell, so they are excluded to keep the comparison fair
    const SKIP = /\/(measure\.js|manifest\.json|icon-\d+\.png)(\?.*)?$/;
    const res = performance.getEntriesByType('resource').filter(r => !SKIP.test(r.name));
    const scripts = res.filter(r => r.initiatorType === 'script');
    const kb = v => +(v / 1024).toFixed(1);
    const run = {
      dcl: +(n.domContentLoadedEventEnd - n.startTime).toFixed(1),
      load: +(n.loadEventEnd - n.startTime).toFixed(1),
      reqs: res.length + 1,
      kb: kb(res.reduce((s, r) => s + r.transferSize, n.transferSize)),
      js: kb(scripts.reduce((s, r) => s + r.transferSize, 0)),
    };
    $('m-files').textContent = 'Scripts: ' + (scripts.map(s => s.name.split('/').pop() + ' ' + kb(s.transferSize) + ' KB').join(', ') || 'none');
    $('m-cards').innerHTML = card('Load time', run.load + ' ms') + card('Requests', run.reqs) + card('Transferred', run.kb + ' KB') + card('JavaScript', run.js + ' KB');
    const runs = get(); runs.push(run); put(runs); render();
    const left = +(sessionStorage.getItem('mfe-auto') || 0);
    if (left > 0) { sessionStorage.setItem('mfe-auto', String(left - 1)); setTimeout(() => location.reload(), 600); }
  }, 150));
  render();
})();
