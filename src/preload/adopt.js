const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("adoptApi", {
  get: () => ipcRenderer.invoke("adopt:get"),
  choose: (presetId, name) => ipcRenderer.invoke("adopt:choose", { presetId, name }),
  close: () => ipcRenderer.send("adopt:close"),
  toCreate: () => ipcRenderer.send("adopt:toCreate")
});
