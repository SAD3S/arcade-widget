// Arcade for Windows: same index.html as the Mac app, in a borderless acrylic window that behaves like the Mac widget
// (widget sizes 164/344/524…, snap to a 180pt grid after a move/resize, drag strip on top, right-click to quit,
// Alt+Shift+A brings it to the front, starts with Windows).
const { app, BrowserWindow, ipcMain, Menu, globalShortcut, screen, powerMonitor } = require('electron');
const path = require('path'), fs = require('fs');

const snap = v => { const n = Math.max(1, Math.min(5, Math.round((v + 16) / 180))); return n * 164 + (n - 1) * 16; };
const stateFile = () => path.join(app.getPath('userData'), 'window.json');
let win, rz = null;

function snapToGrid(b) { // same grid as the Mac version: columns from the left or right edge, rows from the top of the work area
  const wa = screen.getDisplayMatching(b).workArea, xs = [], ys = [];
  for (let k = 0; k <= 12; k++) { xs.push(16 + k * 180, wa.width - 16 - b.width - k * 180); ys.push(11 + k * 180); }
  const cx = b.x - wa.x, cy = b.y - wa.y, near = (a, v) => a.filter(t => t >= 0).reduce((p, q) => Math.abs(q - v) < Math.abs(p - v) ? q : p);
  return { x: wa.x + near(xs.filter(t => t + b.width <= wa.width), cx), y: wa.y + near(ys.filter(t => t + b.height <= wa.height), cy), width: b.width, height: b.height };
}
function save() { try { fs.writeFileSync(stateFile(), JSON.stringify(win.getBounds())); } catch (_) {} }

app.whenReady().then(() => {
  let b = { width: 164, height: 164 };
  try { b = JSON.parse(fs.readFileSync(stateFile(), 'utf8')); b.width = snap(b.width); b.height = snap(b.height); } catch (_) {
    const wa = screen.getPrimaryDisplay().workArea; b.x = wa.x + wa.width - 180; b.y = wa.y + 11; }
  win = new BrowserWindow({
    ...b, frame: false, resizable: true, maximizable: false, fullscreenable: false, skipTaskbar: true, show: false,
    backgroundColor: '#00000000', backgroundMaterial: 'acrylic', roundedCorners: true, hasShadow: true,
    icon: path.join(__dirname, 'icon.png'), title: 'Arcade',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: true }
  });
  win.setBounds(snapToGrid(win.getBounds()));
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => win.showInactive());
  win.on('moved', () => { win.setBounds(snapToGrid(win.getBounds())); save(); });
  win.on('blur', () => win.setAlwaysOnTop(false));
  win.on('will-resize', e => e.preventDefault()); // resizable only for Windows 11's rounded corners; sizing goes through the margins
  win.on('system-context-menu', e => { e.preventDefault(); Menu.buildFromTemplate([{ label: 'Quitter Arcade', click: () => app.quit() }]).popup({ window: win }); }); // right-click on the drag strip

  // custom resize from the page's 10pt margins (sizes jump between widget sizes, like on the Mac)
  ipcMain.on('rz-start', (_, dx, dy) => { rz = { dx, dy, b: win.getBounds(), p: screen.getCursorScreenPoint() }; });
  ipcMain.on('rz-move', () => { if (!rz) return; const p = screen.getCursorScreenPoint(), o = rz.b;
    const w = rz.dx ? snap(o.width + rz.dx * (p.x - rz.p.x)) : o.width, h = rz.dy ? snap(o.height + rz.dy * (p.y - rz.p.y)) : o.height;
    win.setBounds({ x: rz.dx < 0 ? o.x + o.width - w : o.x, y: rz.dy < 0 ? o.y + o.height - h : o.y, width: w, height: h }); });
  ipcMain.on('rz-end', () => { rz = null; win.setBounds(snapToGrid(win.getBounds())); save(); });
  ipcMain.on('menu', () => Menu.buildFromTemplate([{ label: 'Quitter Arcade', click: () => app.quit() }]).popup({ window: win }));

  globalShortcut.register('Alt+Shift+A', () => { if (win.isAlwaysOnTop() && win.isFocused()) { win.setAlwaysOnTop(false); win.blur(); } else { win.setAlwaysOnTop(true); win.show(); win.focus(); } });
  // battery: pause the game when the PC sleeps, locks or the widget is minimized/hidden (a covered window is caught by the page's visibility)
  const hidden = () => win.webContents.executeJavaScript('window.arcadeHidden&&arcadeHidden()').catch(() => {});
  for (const ev of ['suspend', 'lock-screen']) powerMonitor.on(ev, hidden);
  win.on('minimize', hidden); win.on('hide', hidden);
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: true });
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => globalShortcut.unregisterAll());
