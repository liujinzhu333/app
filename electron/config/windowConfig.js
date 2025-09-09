// 默认窗口配置
const { screen } = require('electron')
const path = require('path')

const windowConfig = {
  main: {
    title: '窗口',
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    show: false,
  },
  notification: {
    title: '定时任务管理',
    width: 500,
    height: 300,
    alwaysOnTop: true,
    load: {
      type: 'file',
      url: 'notification.html',
    }
  },
  todo: {
    title: '我的todo',
    width: 300,
    height: 530,
    alwaysOnTop: true,
    load: {
      type: 'file',
      url: 'todo.html',
    }, 
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, '..', 'preload', 'todo.js')
    }
  },
  app: {
    title: '我的应用',
    width: 500,
    height: 500,
    right: 0, // 右边界
    alwaysOnTop: true, 
    load: {
      type: 'url',
      url: 'http://localhost:5173/',
    },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, '..', 'preload', 'base.js')
    }
  },
  sprite: {
    width: 200,
    height: 250,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    alwaysOnTop: true,        // 始终置顶
    frame: false,             // 无边框窗口
    transparent: true,        // 透明背景
    resizable: false,         // 不可调整大小
    skipTaskbar: true,        // 不在任务栏显示
    hasShadow: false,          // 无阴影
    load: {
      type: 'file',
      url: 'sprite.html',
    }
  },
  config: {
    title: '应用详情',
    width: 500,
    height: 300,
    alwaysOnTop: true,
    load: {
      type: 'file',
      url: 'config.html',
    }
  }
}

function renderWindow(key) {
  let option = windowConfig[key]
  if (!option) return false
  // 按右下定位
  if (option.right !== undefined || option.bottom !== undefined) {
    // 获取主显示器信息
    const primaryDisplay = screen.getPrimaryDisplay()
    // const { width, height } = primaryDisplay.workArea
    const { width, height } = primaryDisplay.bounds; // 使用整个显示器宽度，而不是 workArea
    if (option.right !== undefined) option.x = width - option.width - option.right
    if (option.bottom !== undefined ) option.y = height - option.height - option.bottom
  }
  option.id = key
  return option
}

module.exports = {
  renderWindow,
  windowConfig,
}