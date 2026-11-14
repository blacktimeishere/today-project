/* ------------------------------------------------------------------
   今天我们要做什么？ — 桌面外壳
   单文件网页装进 Electron：档案 + 线索板 + AI 面板原样运行，
   localStorage 落在用户自己的 AppData 里，换机器用导出/导入搬家。
   ------------------------------------------------------------------ */
const { app, BrowserWindow, Menu, shell, screen } = require('electron');
const path = require('path');
const fs = require('fs');

/* 改了产品名，Electron 的 userData 默认会跟着 productName 走，
   那会把老用户的项目"变没"。这里把数据目录钉在原来的路径上：
   改名只改门牌，不动屋里。 */
/* 验收脚本会带 --user-data-dir 隔离环境，那种情况下不要覆盖它。
   光看 argv 不稳（Chromium 可能把开关从 argv 里吃掉），所以再核一遍
   Electron 自己算出来的目录名：只有当它就是产品名派生出来的那个，才钉回旧路径。 */
const LEGACY_DIR = path.join(app.getPath('appData'), '项目档案');
const hasCustomProfile = process.argv.some((a) => a.trim().startsWith('--user-data-dir'));
const derivedDir = path.resolve(app.getPath('userData'));
if (!hasCustomProfile && derivedDir !== path.resolve(LEGACY_DIR) && path.basename(derivedDir) === app.getName()) {
  app.setPath('userData', LEGACY_DIR);
}

const STATE_FILE = () => path.join(app.getPath('userData'), 'window-state.json');
const HOME = 'https://github.com/';

let win = null;

function readState() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE(), 'utf8'));
    if (typeof s.width === 'number' && typeof s.height === 'number') return s;
  } catch (_) { /* 第一次启动没有状态文件，用默认值 */ }
  return { width: 1440, height: 940 };
}

/* 上次关闭的位置可能已经不在任何一块屏上（拔了外接显示器），
   所以落位前先复核一遍，避免窗口开到看不见的地方 */
function visibleBounds(s) {
  if (typeof s.x !== 'number' || typeof s.y !== 'number') return null;
  const area = screen.getDisplayMatching({ x: s.x, y: s.y, width: s.width, height: s.height }).workArea;
  const inside = s.x + 80 < area.x + area.width && s.x + s.width - 80 > area.x
    && s.y + 40 < area.y + area.height && s.y + s.height - 40 > area.y;
  return inside ? { x: s.x, y: s.y, width: s.width, height: s.height } : null;
}

function saveState() {
  if (!win || win.isDestroyed() || win.isMinimized()) return;
  const b = win.getNormalBounds ? win.getNormalBounds() : win.getBounds();
  try {
    fs.writeFileSync(STATE_FILE(), JSON.stringify({
      x: b.x, y: b.y, width: b.width, height: b.height,
      maximized: win.isMaximized()
    }));
  } catch (_) { /* 写不进去就算了，下次用默认尺寸 */ }
}

function createWindow() {
  const s = readState();
  const placed = visibleBounds(s);

  win = new BrowserWindow({
    width: s.width,
    height: s.height,
    ...(placed ? { x: placed.x, y: placed.y } : {}),
    minWidth: 880,
    minHeight: 620,
    show: false,
    title: '今天我们要做什么？',
    backgroundColor: '#efeeea',          // 与 --paper 同色，白闪少一点
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  if (s.maximized) win.maximize();

  /* 首帧画完再亮窗，避免看到白底 */
  win.once('ready-to-show', () => win.show());

  win.loadFile(path.join(__dirname, 'index.html'));

  /* 站外链接一律交给系统浏览器，应用窗口只装自己的界面 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  let t = null;
  const touch = () => { clearTimeout(t); t = setTimeout(saveState, 400); };
  win.on('resize', touch);
  win.on('move', touch);
  win.on('maximize', touch);
  win.on('unmaximize', touch);
  win.on('close', saveState);
  win.on('closed', () => { win = null; });
}

/* 只留一个实例：第二次双击时把已有窗口叫到前面来 */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });

  Menu.setApplicationMenu(null);

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
