/** 热更新 */
try {
  require('electron-reloader')(module, {
    debug: false,
    watchRenderer: true
  });
} catch (_) { console.log('热更新已启用'); }

/** 异常捕获 */
process.on('uncaughtException', (error) => {
  console.error('主进程未捕获异常:', error)
  // 可以将错误写入文件
  require('fs').writeFileSync(
    'main-process-error.log', 
    `${new Date().toISOString()} - ${error.stack || error.message}\n`,
    { flag: 'a' }
  )
})

const { app, BrowserWindow, ipcMain, Menu, Tray } = require('electron')

const path = require('path')
const fs = require('fs')
const { renderWindow } = require('./config/menu')
const { registerIpcHandlers } = require('./src/ipcHandlers')
require('./src/global')

// 窗口管理器实例
let isQuitting = false;

// 创建窗口
const createWindow = () => {
  // 假设你尝试加载的文件路径
  const filePath = path.join(__dirname, 'preload.js')
  if (!fs.existsSync(filePath)) {
    console.error(`文件不存在: ${filePath}`)
    console.log('当前工作目录:', process.cwd())
    console.log('__dirname:', __dirname)
  }

  // 创建主窗口
  const mainWindow = global.windowManager.createWindow(renderWindow('main'))

  // 加载主窗口内容
  mainWindow.loadFile('./electron/index.html');
  
  // 窗口准备就绪后显示
  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    // mainWindow.openDevTools({ mode: 'detach' })
  })

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      app.dock.hide(); // 隐藏 Dock 图标
      return false;
    }
    return true;
  });
}
// 应用准备就绪创建窗口
app.whenReady().then(() => {
  ipcMain.handle('ping', () => 'pong')
  // 创建主窗口
  createWindow()
  // 注册所有 IPC 处理程序
  global.tray.init()
  registerIpcHandlers()
  // 开发工具
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }
  // 如果没有窗口打开则打开一个窗口 (macOS)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// 关闭所有窗口时退出应用 (Windows & Linux)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// 应用退出前的清理
app.on('before-quit', () => {
  isQuitting = true;
});
