// 窗口管理器
const { BrowserWindow, app } = require('electron');
const path = require('path');
const { renderWindow } = require('../config/windowConfig')

class WindowManager {
  constructor() {
    this.windows = new Map(); // 存储窗口实例
    this.isQuitting = false // 是否退出清空窗口
    this.windowTypes = {
      dashboard: { title: '系统仪表盘', icon: '📊' },
      settings: { title: '应用设置', icon: '⚙️' },
      editor: { title: '文档编辑器', icon: '📝' }
    };
    // 监听所有窗口创建
    // app.on('browser-window-created', (event, window) => {
    //   this.handleWindowCreated(window)
    // })
  }
  /**
   * 创建新窗口
   * @param {Object} options 窗口选项
   * @returns {BrowserWindow} 创建的窗口实例
   */
  createWindow(options) {
    const { id, title, width, height } = options;
    
    // 创建窗口
    const win = new BrowserWindow({
      title,
      width,
      height,
      minWidth: options.minWidth || 400,
      minHeight: options.minHeight || 300,
      show: options.show || false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        preload: path.join(__dirname, '..', 'src', 'preload.js')
      },
      ...options,
      winId: id,
    });
    
    // 存储窗口引用
    this.windows.set(win, {
      id,
      title,
      type: options.type || 'default',
      createdAt: Date.now(),
    });
    
    // 处理窗口关闭事件
    win.on('closed', () => {
      if (this.windows[id]) {
        delete this.windows[id];
        this.updateWindowList();
      }
    });

    // MacOS特定设置
    if (process.platform === 'darwin') {
      win.setVisibleOnAllWorkspaces(true, {
        visibleOnFullScreen: true
      })
    }
    
    // 窗口准备就绪时显示
    if (options.show !== false) {
      win.on('ready-to-show', () => {
        win.show();
      });
    }
    // if (options.id === 'mini2') {
    //   // win.loadURL('https://www.pinyue666.com/6manhua/102476.html');
    //   win.loadURL('http://dujinge.com')
    //   win.setOpacity(0.2)
    // } else 
    if (options.load) {
      if(options.load.type === 'file') {
        win.loadFile(`./electron/pages/${options.load.url}`);
      } else if (options.load.type === 'url') {
        win.loadURL(options.load.url);
      }
    } else {
      win.loadFile('./electron/mini.html');
    }

    // 通知所有窗口更新列表
    this.updateWindowList();
    
    return win;
  }
  /**
   * 处理新窗口创建
   * @param {BrowserWindow} window 新创建的窗口
   */
  handleWindowCreated(window) {
    // 确保窗口不在管理列表中（避免重复处理）
    // for (const [win, data] of this.windows) {
    //   if (data.id && !win.isDestroyed()) {
    //     return win
    //   }
    // }
    if (!window.winId) {
      const winId = `win_${Date.now()}`
      this.windows.set(window, {
        id: winId,
        title: '123',
        type: 'default',
        createdAt: Date.now(),
      });
      // this.windows.set(winId, window)
      // window.winId = winId
      
      // 应用自定义窗口属性
      this.applyWindowProperties(window)
      
      // 监听关闭事件
      window.on('closed', () => {
        this.windows.delete(winId)
      })
    }
  }
  /**
   * 应用自定义窗口属性
   * @param {BrowserWindow} window 窗口实例
   */
  applyWindowProperties(window) {
    // 1. 设置窗口透明度
    window.setOpacity(0.2)
    
    // 2. 设置窗口背景色
    window.setBackgroundColor('#1e3c7200')
    
    // 3. 设置窗口最小尺寸
    window.setMinimumSize(400, 300)
    
    // 4. 设置窗口标题
    window.setTitle(`${app.getName()} - ${window.winId}`)
    
    // 5. 设置窗口图标
    // window.setIcon(path.join(__dirname, 'assets', 'app-icon.png'))
    
    // 6. 设置窗口位置居中
    window.center()
    
    // 7. 添加自定义事件监听
    this.addWindowEventListeners(window)
    
    // 8. 开发工具（仅在开发环境）
    // if (process.env.NODE_ENV === 'development') {
    //   window.webContents.openDevTools({ mode: 'detach' })
    // }
    window.webContents.openDevTools({ mode: 'detach' })
  }
  /**
   * 添加窗口事件监听
   * @param {BrowserWindow} window 窗口实例
   */
  addWindowEventListeners(window) {
    // 窗口准备就绪时
    window.on('ready-to-show', () => {
      console.log(`窗口 ${window.winId} 准备就绪`)
      window.show()
    })
    
    // 窗口聚焦时
    window.on('focus', () => {
      console.log(`窗口 ${window.winId} 获得焦点`)
      window.webContents.send('window-focused')
    })
    
    // 窗口失去焦点时
    window.on('blur', () => {
      console.log(`窗口 ${window.winId} 失去焦点`)
      window.webContents.send('window-blurred')
    })
    
    // 窗口最大化时
    window.on('maximize', () => {
      console.log(`窗口 ${window.winId} 最大化`)
      window.webContents.send('window-maximized')
    })
    
    // 窗口取消最大化时
    window.on('unmaximize', () => {
      console.log(`窗口 ${window.winId} 取消最大化`)
      window.webContents.send('window-unmaximized')
    })
    
    // 窗口最小化时
    window.on('minimize', () => {
      console.log(`窗口 ${window.winId} 最小化`)
      window.webContents.send('window-minimized')
    })
    
    // 窗口恢复时
    window.on('restore', () => {
      console.log(`窗口 ${window.winId} 恢复`)
      window.webContents.send('window-restored')
    })
  }

  /**
   * 创建特定类型的窗口
   * @param {string} type 窗口类型 (dashboard, settings, editor)
   */
  createTypedWindow(type) {
    if (!this.windowTypes[type]) return;
    
    const windowId = `${type}_${Date.now()}`;
    const { title, icon } = this.windowTypes[type];

    this.createWindow({
      id: windowId,
      title: `${icon} ${title}`,
      type,
      width: 800,
      height: 600,
      show: true
    });
  }
  /**
   * 获取窗口ID
   * @param {BrowserWindow} win 窗口实例
   * @returns {string} 窗口ID
   */
  getWindowId(win) {
    const windowData = this.windows.get(win);
    return windowData ? windowData.id : 'unknown';
  }

  /**
   * 更新窗口列表
   */
  updateWindowList() {
    const windowList = this.getAllWindows();
    
    // 通知所有窗口更新列表
    for (const [win, data] of this.windows) {
      if (!win.isDestroyed()) {
        win.webContents.send('window-list-updated', windowList);
      }
    }
  }

  /**
   * 获取所有窗口信息
   * @returns {Array} 窗口信息数组
   */
  getAllWindows() {
    const windowList = [];
    
    for (const [win, data] of this.windows) {
      if (!win.isDestroyed()) {
        windowList.push({
          id: data.id,
          title: win.getTitle(),
          type: data.type,
          isMinimized: win.isMinimized(),
          isFocused: win.isFocused()
        });
      }
    }
    
    return windowList;
  }
  /** 打开指定窗口 */
  openWindow(id) {
    const win = this.getWindow(id)
    if (win) {
      win.show()
    } else {
      this.createWindow(renderWindow(id))
    }
  }
  /**
   * 获取指定窗口信息
   * @returns {Array} 窗口信息
   */
  getWindow(id) {
    for (const [win, data] of this.windows) {
      if (data.id === id && !win.isDestroyed()) {
        return win
      }
    }
  }
  /**
   * 聚焦指定窗口
   * @param {string} id 窗口ID
   */
  focusWindow(id) {
    for (const [win, data] of this.windows) {
      if (data.id === id && !win.isDestroyed()) {
        if (win.isMinimized()) win.restore();
        win.focus();
        return;
      }
    }
  }

  /**
   * 关闭指定窗口
   * @param {string} id 窗口ID
   */
  closeWindow(id) {
    for (const [win, data] of this.windows) {
      if (data.id === id && !win.isDestroyed()) {
        win.close();
        this.windows.delete(win);
        this.updateWindowList();
        return;
      }
    }
  }

  /**
   * 最小化指定窗口
   * @param {string} id 窗口ID
   */
  minimizeWindow(id) {
    for (const [win, data] of this.windows) {
      if (data.id === id && !win.isDestroyed()) {
        win.minimize();
        return;
      }
    }
  }

  /**
   * 恢复指定窗口
   * @param {string} id 窗口ID
   */
  restoreWindow(id) {
    for (const [win, data] of this.windows) {
      if (data.id === id && !win.isDestroyed()) {
        win.restore();
        win.focus();
        return;
      }
    }
  }

  /**
   * 广播消息到所有窗口（除了发送者）
   * @param {string} senderId 发送者ID
   * @param {Object} message 消息内容
   */
  broadcastMessage(senderId, message) {
    for (const [win, data] of this.windows) {
      if (data.id !== senderId && !win.isDestroyed()) {
        win.webContents.send('broadcast-message', {
          from: senderId,
          message
        });
      }
    }
  }
}

module.exports = WindowManager