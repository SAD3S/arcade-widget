// Gives the page what the Mac shell draws natively: the 10pt resize margins, the dark-mode tint, the drag strip and its quit menu.
const { ipcRenderer } = require('electron');
const glass = process.platform !== 'win32' || +process.getSystemVersion().split('.')[2] >= 22621; // acrylic needs Windows 11 22H2+, otherwise a plain backdrop
window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('win');
  const css = document.createElement('style');
  css.textContent = `html.win body{border-radius:12px}
@media (prefers-color-scheme:dark){html.win body{background:rgba(0,0,0,.32)}}
${glass?'':'html.win body{background:rgba(246,246,248,.97)}@media (prefers-color-scheme:dark){html.win body{background:rgba(30,30,32,.97)}}'}
html.win .screen{inset:14px 10px 10px}
html.win #party{inset:0 10px 10px}
html.win .grip{-webkit-app-region:drag}
.rz{position:fixed;z-index:99;-webkit-app-region:no-drag}`;
  document.head.appendChild(css);
  const T = 10, C = 18, K = 14;
  for (const [dx, dy, st, cur] of [[-1, 0, `left:0;top:${C}px;bottom:${C}px;width:${T}px`, 'ew-resize'], [1, 0, `right:0;top:${C}px;bottom:${C}px;width:${T}px`, 'ew-resize'],
    [0, 1, `left:${C}px;right:${C}px;bottom:0;height:${T}px`, 'ns-resize'], [-1, 1, `left:0;bottom:0;width:${C}px;height:${C}px`, 'nesw-resize'],
    [1, 1, `right:0;bottom:0;width:${C}px;height:${C}px`, 'nwse-resize'], [-1, -1, `left:0;top:0;width:${K}px;height:${K}px`, 'nwse-resize'],
    [1, -1, `right:0;top:0;width:${K}px;height:${K}px`, 'nesw-resize']]) {
    const d = document.createElement('div'); d.className = 'rz'; d.style.cssText = st + ';cursor:' + cur;
    // dx/dy: which edge moves (-1 left/top, 1 right/bottom — screen y grows downward on Windows)
    d.onpointerdown = e => { d.setPointerCapture(e.pointerId); ipcRenderer.send('rz-start', dx, dy); e.preventDefault(); };
    d.onpointermove = e => { if (d.hasPointerCapture(e.pointerId)) ipcRenderer.send('rz-move'); };
    d.onpointerup = e => { d.releasePointerCapture(e.pointerId); ipcRenderer.send('rz-end'); };
    document.body.appendChild(d);
  }
  const g = document.querySelector('.grip'); if (g) g.addEventListener('contextmenu', e => { e.preventDefault(); ipcRenderer.send('menu'); });
});
