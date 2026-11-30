const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("createApi", {
  get: mode => ipcRenderer.invoke("create:get", mode),
  preview: spec => ipcRenderer.invoke("create:preview", spec),
  save: (mode, spec, name) => ipcRenderer.invoke("create:save", { mode, spec, name }),
  close: () => ipcRenderer.send("create:close")
});
