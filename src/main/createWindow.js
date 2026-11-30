// 우리 아이 만들기 창. mode: "new"(새로 만들기) 또는 "restyle"(지금 펫 다시 꾸미기)
const path = require("path");
const { BrowserWindow } = require("electron");

let win = null;
function openCreate(mode = "new") {
  if (win && !win.isDestroyed()) win.close();
  win = new BrowserWindow({
    width: 900, height: 780, minWidth: 760, minHeight: 660, show: false, minimizable: false, maximizable: false,
    autoHideMenuBar: true, backgroundColor: "#f4f6fb",
    webPreferences: { preload: path.join(__dirname, "..", "preload", "create.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, "..", "renderer", "create.html"), { query: { mode } });
  win.once("ready-to-show", () => win.show());
  // 사진 파일을 창에 떨어뜨려도 페이지가 그 파일로 넘어가지 않게 한다.
  win.webContents.on("will-navigate", e => e.preventDefault());
  return win;
}

module.exports = { openCreate };
