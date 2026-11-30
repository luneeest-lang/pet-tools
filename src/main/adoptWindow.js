// 새 친구 입양하기 창
const path = require("path");
const { BrowserWindow } = require("electron");

let win = null;
function openAdopt() {
  if (win && !win.isDestroyed()) { win.show(); win.focus(); return win; }
  win = new BrowserWindow({
    width: 800, height: 720, minWidth: 600, minHeight: 600, show: false, minimizable: false, maximizable: false,
    autoHideMenuBar: true, backgroundColor: "#f4f6fb",
    webPreferences: { preload: path.join(__dirname, "..", "preload", "adopt.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, "..", "renderer", "adopt.html"));
  win.once("ready-to-show", () => win.show());
  return win;
}

module.exports = { openAdopt };
