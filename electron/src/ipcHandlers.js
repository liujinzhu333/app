// IPC 集中处理
const { ipcMain, BrowserWindow } = require('electron')
const dbService = require('../db/dbService') // 数据库服务
// const trayManager = require('./trayManager') // 托盘管理
// const WindowManager = require('./windowManager')
const TrayManager = require('../managers/trayManager')
const fileSystem = require('./fileSystem') // 文件系统操作
const appUpdater = require('../appUpdater') // 应用更新
const {init} = require('../ipcHandler/base')

function safeStringify(obj, indent = 2) {
  const cache = new Set();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (cache.has(value)) {
        // 遇到循环引用，返回占位符
        return '[Circular]';
      }
      cache.add(value);
    }
    // 过滤掉不希望序列化的属性
    if (key === 'd') {
      return undefined;
    }
    return value;
  }, indent);
}
// 注册所有 IPC 处理程序
function registerIpcHandlers() {
  init()
  
  // ======================
  // 全局变量
  // ======================
  ipcMain.handle('ping', async (event) => {
    return 'pong'
  })
  ipcMain.handle('global:timers', async (event) => {
    return JSON.parse(JSON.stringify(global.timers.timers, (key, value) => (key === 'timer' ? undefined : value)))
  })

  const windowManager = global.windowManager
  const trayManager = global.tray
  // 初始化管理器
  // ======================
  // 数据库相关处理程序
  // ======================
  ipcMain.handle('db:createUser', async (event, userData) => {
    console.log(event, userData)
    return dbService.createUser(userData.username, userData.email, userData.password)
  })
  
  ipcMain.handle('db:getUser', async (event, userId) => {
    return dbService.getUserById(userId)
  })

  ipcMain.handle('db:getUserList', async (event, userId) => {
    return dbService.getUserList(userId)
  })
  
  ipcMain.handle('db:updateUser', async (event, userId, updates) => {
    return dbService.updateUser(userId, updates)
  })
  
  ipcMain.handle('db:deleteUser', async (event, userId) => {
    return dbService.deleteUser(userId)
  })
  
  // ======================
  // 窗口管理相关处理程序
  // ======================
  ipcMain.handle('window:create', async (event, options) => {
    return windowManager.createWindow(options)
  })
  
  ipcMain.handle('window:close', async (event, windowId) => {
    return windowManager.closeWindow(windowId)
  })
  
  ipcMain.handle('window:minimize', async (event, windowId) => {
    return windowManager.minimizeWindow(windowId)
  })
  
  ipcMain.handle('window:maximize', async (event, windowId) => {
    return windowManager.maximizeWindow(windowId)
  })
  // 设置 IPC 监听器
  ipcMain.handle('get-window-list', () => windowManager.getAllWindows()); // 处理窗口列表请求
  ipcMain.on('activate-window', (_, id) => windowManager.focusWindow(id)); // 处理激活窗口请求
  ipcMain.on('close-window', (_, id) => windowManager.closeWindow(id)); // 处理关闭窗口请求
  ipcMain.on('minimize-window', (_, id) => windowManager.minimizeWindow(id)); // 处理最小化窗口请求
  ipcMain.on('restore-window', (_, id) => windowManager.restoreWindow(id)); // 处理恢复窗口请求
  ipcMain.on('broadcast-message', (_, {id, message}) => windowManager.broadcastMessage(id, message)); // 处理广播消息请求
  
  // 添加获取当前窗口 ID 的监听器
  ipcMain.on('get-current-window-id', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    event.returnValue = win ? windowManager.getWindowId(win) : 'main';
  });
  // 添加创建新窗口的监听器create-new-window
  ipcMain.on('create-new-window', (event, type) => {
    windowManager.createTypedWindow(type);
  });
  
  // ======================
  // 托盘管理相关处理程序
  // ======================
  ipcMain.handle('tray:updateIcon', async (event, state) => {
    return trayManager.updateIcon(state)
  })
  
  ipcMain.handle('tray:updateMenu', async (event) => {
    return trayManager.updateMenu()
  })
  
  ipcMain.handle('tray:setNotificationCount', async (event, count) => {
    return trayManager.setNotificationCount(count)
  })
  
  // ======================
  // 文件系统相关处理程序
  // ======================
  ipcMain.handle('fs:readFile', async (event, filePath) => {
    return fileSystem.readFile(filePath)
  })
  
  ipcMain.handle('fs:writeFile', async (event, filePath, content) => {
    return fileSystem.writeFile(filePath, content)
  })
  
  ipcMain.handle('fs:selectFile', async (event, options) => {
    return fileSystem.selectFile(options)
  })
  
  ipcMain.handle('fs:selectDirectory', async (event) => {
    return fileSystem.selectDirectory()
  })

  ipcMain.handle('known:keyword', async (event, keyword) => {
    return fileSystem.readKnown(keyword)
  })
  
  // ======================
  // 应用相关处理程序
  // ======================
  ipcMain.handle('app:getVersion', async (event) => {
    return app.getVersion()
  })
  
  ipcMain.handle('app:checkForUpdates', async (event) => {
    return appUpdater.checkForUpdates()
  })
  
  ipcMain.handle('app:restart', async (event) => {
    app.relaunch()
    app.exit(0)
  })
  
  // ======================
  // 系统相关处理程序
  // ======================
  ipcMain.handle('system:getPlatform', async (event) => {
    return process.platform
  })
  
  ipcMain.handle('system:getMemoryUsage', async (event) => {
    return process.getSystemMemoryInfo()
  })
  
  // ======================
  // 高级功能：批量注册
  // ======================
  const userHandlers = {
    'user:login': (event, credentials) => dbService.authenticateUser(credentials),
    'user:logout': (event, userId) => dbService.logoutUser(userId),
    'user:resetPassword': (event, email) => dbService.resetPassword(email)
  }
  
  const documentHandlers = {
    'document:create': (event, docData) => dbService.createDocument(docData),
    'document:update': (event, docId, updates) => dbService.updateDocument(docId, updates),
    'document:delete': (event, docId) => dbService.deleteDocument(docId),
    'document:list': (event, userId) => dbService.getUserDocuments(userId)
  }
  
  // 批量注册处理器
  registerBatchHandlers(userHandlers)
  registerBatchHandlers(documentHandlers)
}

// 批量注册处理器的辅助函数
function registerBatchHandlers(handlers) {
  for (const [channel, handler] of Object.entries(handlers)) {
    ipcMain.handle(channel, handler)
  }
}

// 导出注册函数
module.exports = {
  registerIpcHandlers
}