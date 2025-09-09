// 初始运行

const { app, BrowserWindow, globalShortcut, ipcMain, Menu, Tray, Notification } = require('electron')
const path = require('path')
const fs = require('fs')
const { renderWindow } = require('../config/windowConfig')
const { registerIpcHandlers } = require('./ipcHandlers')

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
    // mainWindow.show()
    // mainWindow.openDevTools({ mode: 'detach' })
  })

  mainWindow.on('close', (event) => {
    if (!global.windowManager.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      app.dock.hide(); // 隐藏 Dock 图标
      return false;
    }
    return true;
  });
}
function toggleDevTools() {
  const focusedWindow = BrowserWindow.getFocusedWindow();
  if (focusedWindow) {
    focusedWindow.webContents.toggleDevTools();
  }
}
function registerDevToolsShortcuts() {
  // 注册 F12 快捷键
  globalShortcut.register('F12', toggleDevTools);
  
  // 注册 Ctrl+Shift+I / Cmd+Shift+I 快捷键
  globalShortcut.register('CommandOrControl+Shift+I', toggleDevTools);
  
  // 在 macOS 上添加额外快捷键
  if (process.platform === 'darwin') {
    globalShortcut.register('Command+Option+I', toggleDevTools);
  }
  
  // devToolsShortcutEnabled = true;
}
// 每半小时提示
function timersInit() {
  global.timers.setTimer('worker', 30, () => {
    new Notification({
      title: '提醒时间到！',
      body: '喝水了吗？坐直了吗？',
      // sound: 'default' // Windows 和 macOS 上播放默认提示音
    }).show();
    timersInit()
  })
}
// 初始化
function init() {
  // 窗口初始
  // 创建主窗口
  createWindow()
  // 托盘启动
  global.tray.init()
  // 通知启动
  timersInit()
  registerIpcHandlers()
  registerDevToolsShortcuts()

  // 创建主窗口
  // createWindow()
  // 注册所有 IPC 处理程序
  // global.tray.init()
  // registerIpcHandlers()
  // 开发工具
  // if (process.env.NODE_ENV === 'development') {
  //   mainWindow.webContents.openDevTools()
  // }
  // 如果没有窗口打开则打开一个窗口 (macOS)
  // app.on('activate', () => {
  //   if (BrowserWindow.getAllWindows().length === 0) createWindow()
  // })
}

module.exports = {
  init,
}