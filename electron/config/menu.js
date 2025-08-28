
const { app, Tray, Menu, nativeTheme, screen, nativeImage } = require('electron')
const path = require('path')

const renderWindowConfig = {
  main: {
    title: 'Electron多窗口管理系统',
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    show: false,
  },
  mini: {
    title: '小窗口',
    width: 300,
    height: 200,
    // x: width - 300,  // 左边界
    // y: height - 200, // 上边界
    right: 0, // 右边界
    bottom: 0, // 下边界
    alwaysOnTop: true,  // 关键设置
    webPreferences: {
      nodeIntegration: false, // 推荐禁用
      contextIsolation: true, // 启用上下文隔离
      experimentalFeatures: true,
      preload: path.join(__dirname, 'preload.js') // 预加载脚本
    },
    show: true,
    backgroundColor: 'rgba(255,255,255,0)', // 背景色
    titleBarStyle: 'hidden', // 去标题
    frame: false, // 去边框
    transparent: true, // 透明背景
    opacity: 1,
  },
  mini2: {
    title: '小窗口',
    width: 300,
    height: 200,
    // x: width - 300,  // 左边界
    // y: height - 200, // 上边界
    right: 0, // 右边界
    bottom: 0, // 下边界
    alwaysOnTop: true,  // 关键设置
    webPreferences: {
      nodeIntegration: false, // 推荐禁用
      contextIsolation: true, // 启用上下文隔离
      experimentalFeatures: true,
      preload: path.join(__dirname, 'preload.js') // 预加载脚本
    },
    show: true,
    backgroundColor: 'rgba(255,255,255,0)', // 背景色
    titleBarStyle: 'hidden', // 去标题
    frame: false, // 去边框
    transparent: true, // 透明背景
    opacity: 1,
    load: {
      type: 'url',
      url: 'https://dujinge.com',
    }
  },
  knowledge: {
    title: '知识库',
    width: 300,
    height: 200,
    y: 0,
    right: 0, // 右边界
    alwaysOnTop: true, 
    titleBarStyle: 'hidden', // 去标题
    frame: false, // 去边框
    transparent: true, // 透明背景
    load: {
      type: 'file',
      url: 'knowledge.html',
    }
  },
  todo: {
    title: '待办',
    width: 300,
    height: 500,
    y: 0,
    right: 0, // 右边界
    alwaysOnTop: true, 
    titleBarStyle: 'hidden', // 去标题
    frame: false, // 去边框
    transparent: true, // 透明背景
    load: {
      type: 'file',
      url: 'todo.html',
    }
  },
  app: {
    title: '我的应用',
    width: 300,
    height: 500,
    right: 0, // 右边界
    alwaysOnTop: true, 
    load: {
      type: 'url',
      url: 'http://localhost:5173/',
    }
  }
}

function renderWindow(key) {
  let option = renderWindowConfig[key]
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

const windowConfig = {
  mainWindow: () => {
    console.log(__dirname)
    return {
      id: 'main',
      title: 'Electron多窗口管理系统',
      width: 1000,
      height: 700,
      minWidth: 800,
      minHeight: 600,
      show: false,
      webPreferences: {
        experimentalFeatures: true,
        preload: path.join(__dirname, '..', 'preload.js'),
        // 安全设置
        nodeIntegration: false,
        contextIsolation: true,
      }
    }
  },
  miniWindow: (id = 'mini') => {
    
    return {
      id: id,
      title: '小窗口',
      width: 300,
      height: 200,
      x: width - 300,  // 右边界
      y: height - 200, // 下边界
      alwaysOnTop: true,  // 关键设置
      webPreferences: {
        nodeIntegration: false, // 推荐禁用
        contextIsolation: true, // 启用上下文隔离
        experimentalFeatures: true,
        preload: path.join(__dirname, 'preload.js') // 预加载脚本
      },
      show: true,
      backgroundColor: 'rgba(255,255,255,0)', // 背景色
      titleBarStyle: 'hidden', // 去标题
      frame: false, // 去边框
      transparent: true, // 透明背景
      opacity: 1,
    }
  } 
}
const trayMenuConfig = [
  {
    label: '我的应用',
    click: () => global.app.toggle()
  },
  { type: 'separator' },
  {
    label: '退出',
    click: () => {
      global.app.close()
      app.quit()
    }
  }
  // {
  //   label: '应用状态',
  //   submenu: [
  //     {
  //       label: `系统主题: ${state.isDarkMode ? '深色' : '浅色'}`,
  //       enabled: false
  //     },
  //     {
  //       label: `外部全屏: ${state.isExternalFullscreen ? '是' : '否'}`,
  //       enabled: false
  //     },
  //     { type: 'separator' },
  //     {
  //       label: '刷新状态',
  //       click: () => {
  //         state.detectAllStates();
  //         state.emitChange();
  //       }
  //     }
  //   ]
  // },
  // { type: 'separator' },
  // {
  //   label: '打开应用',
  //   click: () => {
  //     if (this.mainWindow) {
  //       this.mainWindow.show();
  //       this.mainWindow.focus();
  //     }
  //   }
  // },
  // {
  //   label: '打开小窗口',
  //   click: () => {
  //     if (this.mainWindow) {
  //       this.mainWindow.show();
  //       this.mainWindow.focus();
  //     }
  //   }
  // },
  // {
  //   label: '退出',
  //   click: () => app.quit()
  // }
]

module.exports = {
  renderWindow,
  windowConfig,
  trayMenuConfig
}