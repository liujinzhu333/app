
// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron')

// 安全暴露 global
contextBridge.exposeInMainWorld('global', {
  getTimers: () => ipcRenderer.invoke('global:timers'),
  global: () => global,
  ping: () => ipcRenderer.invoke('ping')
})
contextBridge.exposeInMainWorld('api', {
  getTodo: () => ipcRenderer.invoke('todoList'),
  ping: () => ipcRenderer.invoke('ping')
})
// contextBridge.exposeInMainWorld('versions', {
//   node: () => process.versions.node,
//   chrome: () => process.versions.chrome,
//   electron: () => process.versions.electron,
//   ping: () => ipcRenderer.invoke('ping')
//   // 除函数之外，我们也可以暴露变量
// })

window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector)
    if (element) element.innerText = text
  }

  for (const type of ['chrome', 'node', 'electron']) {
    replaceText(`${type}-version`, process.versions[type])
  }
})

// 在渲染进程和主进程之间安全地暴露API



// 安全暴露 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 窗口管理API
  getWindowList: () => ipcRenderer.invoke('get-window-list'),
  createNewWindow: (type) => ipcRenderer.send('create-new-window', type),
  activateWindow: (id) => ipcRenderer.send('activate-window', id),
  closeWindow: (id) => ipcRenderer.send('close-window', id),
  minimizeWindow: (id) => ipcRenderer.send('minimize-window', id),
  restoreWindow: (id) => ipcRenderer.send('restore-window', id),
  broadcastMessage: (id, message) => ipcRenderer.send('broadcast-message', { id, message }),

  // 窗口更新监听
  onWindowListUpdate: (callback) => ipcRenderer.on('window-list-updated', (event, list) => callback(list)),
  
  // 广播消息监听
  onBroadcastMessage: (callback) => ipcRenderer.on('broadcast-message', (event, message) => callback(message)),
  
  // 获取当前窗口ID
  getCurrentWindowId: () => ipcRenderer.sendSync('get-current-window-id'),
  // 数据库操作
  db: {
    createUser: (userData) => ipcRenderer.invoke('db:createUser', userData),
    getUserList: () => ipcRenderer.invoke('db:getUserList'),
    getUser: (userId) => ipcRenderer.invoke('db:getUser', userId),
    updateUser: (userId, updates) => ipcRenderer.invoke('db:updateUser', userId, updates),
    deleteUser: (userId) => ipcRenderer.invoke('db:deleteUser', userId)
  },
  
  // 窗口管理
  window: {
    create: (options) => ipcRenderer.invoke('window:create', options),
    close: (windowId) => ipcRenderer.invoke('window:close', windowId),
    minimize: (windowId) => ipcRenderer.invoke('window:minimize', windowId),
    maximize: (windowId) => ipcRenderer.invoke('window:maximize', windowId)
  },
  
  // 文件系统
  fs: {
    readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),
    writeFile: (filePath, content) => ipcRenderer.invoke('fs:writeFile', filePath, content),
    selectFile: (options) => ipcRenderer.invoke('fs:selectFile', options),
    selectDirectory: () => ipcRenderer.invoke('fs:selectDirectory'),
    knownList: (keyword) => ipcRenderer.invoke('known:keyword', keyword)
  },
  
  // 应用相关
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    checkForUpdates: () => ipcRenderer.invoke('app:checkForUpdates'),
    restart: () => ipcRenderer.invoke('app:restart')
  },
  
  // 系统信息
  system: {
    getPlatform: () => ipcRenderer.invoke('system:getPlatform'),
    getMemoryUsage: () => ipcRenderer.invoke('system:getMemoryUsage')
  },
  
  // 用户相关
  user: {
    login: (credentials) => ipcRenderer.invoke('user:login', credentials),
    logout: (userId) => ipcRenderer.invoke('user:logout', userId),
    resetPassword: (email) => ipcRenderer.invoke('user:resetPassword', email)
  },
  
  // 文档相关
  document: {
    create: (docData) => ipcRenderer.invoke('document:create', docData),
    update: (docId, updates) => ipcRenderer.invoke('document:update', docId, updates),
    delete: (docId) => ipcRenderer.invoke('document:delete', docId),
    list: (userId) => ipcRenderer.invoke('document:list', userId)
  }
})