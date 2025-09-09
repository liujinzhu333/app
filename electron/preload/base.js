const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  getTableList: (params) => ipcRenderer.invoke('db:tableList', params),
  getList: (params) => ipcRenderer.invoke('db:list', params),
  createItem: (params) => ipcRenderer.invoke('db:create', params),
  updateItem: (params) => ipcRenderer.invoke('db:update', params),
  deleteItem: (params) => ipcRenderer.invoke('db:delete', params),
})