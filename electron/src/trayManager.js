// src/trayManager.js
// 托盘管理器
const { app, Tray, Menu, nativeTheme, screen, nativeImage } = require('electron');
const path = require('path');
const os = require('os');
const { windowConfig } = require('../config/menu')
const {
  openView
} = require('./command')

class SystemState {
  constructor() {
    this.isExternalFullscreen = false;
    this.isDarkMode = false;
    this.debugMode = false;
    this.lastState = {};
    
    // 初始检测
    this.detectAllStates();
    
    // 设置监听器
    this.setupEventListeners();
    
    if (this.debugMode) {
      this.startDebugLogging();
    }
  }
  
  detectAllStates() {
    this.isExternalFullscreen = this.detectExternalFullscreen();
    this.isDarkMode = this.detectThemeState();
    
    // 保存状态用于变更检测
    this.lastState = {
      isExternalFullscreen: this.isExternalFullscreen,
      isDarkMode: this.isDarkMode
    };
  }
  
  detectExternalFullscreen() {
    try {
      return screen.getAllDisplays().some(display => {
        
        // macOS 菜单栏高度 (有些版本为25px)
        const menuBarHeight = parseFloat(os.release()) >= 20 ? 25 : 22;
        const workAreaHeight = display.workArea.height;
        const displayHeight = display.size.height;
        // 当工作区高度小于屏幕高度时，可能是全屏或菜单栏可见
        const isMenuBarVisible = workAreaHeight + menuBarHeight > displayHeight;
        
        // Dock高度：屏幕高度减去工作区高度
        const dockHeight = displayHeight - workAreaHeight;
        
        // 如果dock高度为0且菜单栏不可见，表示全屏
        return dockHeight === 0 && !isMenuBarVisible;
      });
    } catch (error) {
      console.error('检测外部全屏失败:', error);
      return false;
    }
  }
  
  detectThemeState() {
    // 当外部应用全屏时，强制深色模式
    if (this.isExternalFullscreen) return true;
    
    // 否则使用系统主题
    return nativeTheme.shouldUseDarkColors;
  }
  
  setupEventListeners() {
    // 监听显示器变化
    screen.on('display-metrics-changed', this.handleDisplayChange.bind(this));
    
    // 监听系统主题变化
    nativeTheme.on('updated', () => {
      const wasDarkMode = this.isDarkMode;
      this.isDarkMode = this.detectThemeState();
      
      if (wasDarkMode !== this.isDarkMode) {
        this.emitChange();
      }
    });
    
    // macOS 专属监听
    if (process.platform === 'darwin') {
      // 监听应用激活状态
      app.on('activate', this.handleDisplayChange.bind(this));
      
      // 监听屏幕配置变化
      screen.on('display-added', this.handleDisplayChange.bind(this));
      screen.on('display-removed', this.handleDisplayChange.bind(this));
    }
  }
  
  handleDisplayChange() {
    const prevFullscreen = this.isExternalFullscreen;
    const prevDarkMode = this.isDarkMode;
    
    this.detectAllStates();
    
    if (prevFullscreen !== this.isExternalFullscreen || prevDarkMode !== this.isDarkMode) {
      this.emitChange();
    }
  }
  
  onStateChange(callback) {
    this.stateChangeCallback = callback;
  }
  
  emitChange() {
    if (this.stateChangeCallback) {
      this.stateChangeCallback({
        isDarkMode: this.isDarkMode,
        isExternalFullscreen: this.isExternalFullscreen
      });
    }
    
    if (this.debugMode) {
      console.log(`[系统状态] 深色模式: ${this.isDarkMode}, 外部全屏: ${this.isExternalFullscreen}`);
    }
  }
  
  startDebugLogging(interval = 5000) {
    this.debugInterval = setInterval(() => {
      console.log(`[系统状态] ${new Date().toISOString()} 
  - 深色模式: ${this.isDarkMode}
  - 外部全屏: ${this.isExternalFullscreen}
  - 系统主题: ${nativeTheme.shouldUseDarkColors ? '深色' : '浅色'}`);
    }, interval);
  }
  
  stopDebugging() {
    if (this.debugInterval) {
      clearInterval(this.debugInterval);
    }
  }
}

class TrayManager {
  constructor(windowManager) {
    this.windowManager = windowManager
    this.mainWindow = windowManager.getWindow('main');
    this.tray = null;
    this.systemState = new SystemState();
    this.debugMode = false;
    
    app.whenReady().then(() => {
      this.init();
      this.setupEventListeners();
    });
  }
  
  init() {
    // 创建托盘实例
    this.tray = new Tray(this.getPlaceholderIcon());
    
    // 设置默认图标
    this.updateTrayIcon();
    
    // 创建右键菜单
    this.updateContextMenu();
    
    // 设置点击事件
    // this.tray.on('click', this.handleTrayClick.bind(this));
    
    // 设置提示文本
    this.tray.setToolTip(app.name || 'Electron 应用');
  }
  
  setupEventListeners() {
    // 监听系统状态变化
    this.systemState.onStateChange(this.handleSystemStateChange.bind(this));
    
    // 监听主窗口状态变化
    if (this.mainWindow) {
      this.mainWindow.on('enter-full-screen', () => {
        if (this.debugMode) console.log('[Tray] 主窗口进入全屏');
      });
      
      this.mainWindow.on('leave-full-screen', () => {
        if (this.debugMode) console.log('[Tray] 主窗口退出全屏');
      });
    }
  }
  
  getPlaceholderIcon() {
    // 创建 16x16 透明图标作为占位符
    const emptyImage = nativeImage.createEmpty();
    return emptyImage;
  }
  
  getAssetsPath() {
    return app.isPackaged ? 
      path.join(path.dirname(app.getPath('exe')), 'assets') :
      path.join(__dirname, '..', 'assets');
  }
  
  getIconForCurrentState() {
    // 优先使用模板图标
    const templateIcon = this.getTemplateIcon();
    if (templateIcon && process.platform === 'darwin') {
      return templateIcon;
    }
    
    // 非macOS或没有模板图标时使用主题图标
    return this.getThemedIcon();
  }
  
  getTemplateIcon() {
    try {
      const assetsPath = this.getAssetsPath();
      const scaleFactor = screen.getPrimaryDisplay().scaleFactor;
      const suffix = scaleFactor > 1 ? '@2x' : '';
      const iconName = `icon-template${suffix}.png`;
      const iconPath = path.join(assetsPath, iconName);
      
      const fs = require('fs');
      if (fs.existsSync(iconPath)) {
        const img = nativeImage.createFromPath(iconPath);
        
        // 关键修复：在 macOS 上设置模板属性
        if (process.platform === 'darwin') {
          img.setTemplateImage(true); // 在这里设置模板属性
          if (this.debugMode) console.log('[Tray] 设置图标为模板图像');
        }
        
        if (!img.isEmpty()) {
          if (this.debugMode) console.log(`[Tray] 使用模板图标: ${iconPath}`);
          return img;
        }
      }
    } catch (error) {
      if (this.debugMode) console.error('加载模板图标失败:', error);
    }
    return null;
  }
  
  getThemedIcon() {
    const assetsPath = this.getAssetsPath();
    const iconName = this.systemState.isDarkMode ? 
      'icon-light.png' : 
      'icon-dark.png';
    
    const iconPath = path.join(assetsPath, iconName);
    
    try {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) {
        if (this.debugMode) console.log(`[Tray] 使用主题图标: ${iconPath}`);
        return img;
      }
    } catch (error) {
      console.error('加载主题图标失败:', error);
    }
    
    // 最后手段：创建默认图标
    return this.createFallbackIcon();
  }
  
  createFallbackIcon() {
    try {
      // 使用原生方法创建图标
      const size = 16
      const buffer = Buffer.alloc(size * size * 4) // RGBA
      
      // 创建红色图标作为回退
      for (let i = 0; i < buffer.length; i += 4) {
        buffer[i] = 255     // R
        buffer[i + 1] = 0   // G
        buffer[i + 2] = 0   // B
        buffer[i + 3] = 255 // A
      }
      return nativeImage.createFromBuffer(buffer, {
        width: size,
        height: size
      }) 
    } catch(error) {
      console.error('创建回退图标失败:', error)
      
      // 使用默认图标
      return nativeImage.createFromPath(
        path.join(__dirname, 'assets', 'default-tray-icon.png')
      )
    }
  }
  
  handleSystemStateChange() {
    if (this.debugMode) {
      console.log(`[Tray] 系统状态变化 - 深色模式: ${this.systemState.isDarkMode}, 外部全屏: ${this.systemState.isExternalFullscreen}`);
    }
    
    this.updateTrayIcon();
    this.forceRefreshTray();
    this.updateContextMenu();
  }
  
   updateTrayIcon() {
    if (!this.tray || this.tray.isDestroyed()) return;
    
    try {
      const iconImage = this.getIconForCurrentState();
      
      // 直接设置图像，不再调用 setTemplateImage()
      this.tray.setImage(iconImage);
      
    } catch (error) {
      console.error('更新托盘图标失败:', error);
    }
  }
  
  forceRefreshTray() {
    if (!this.tray || this.tray.isDestroyed()) return;
    
    try {
      // 临时切换到空图标强制刷新
      const emptyImage = nativeImage.createEmpty();
      this.tray.setImage(emptyImage);
      
      // 稍后恢复
      setTimeout(() => {
        if (this.tray && !this.tray.isDestroyed()) {
          this.updateTrayIcon();
        }
      }, 50);
    } catch (error) {
      console.error('强制刷新托盘失败:', error);
    }
  }
  
  updateContextMenu() {
    if (!this.tray || this.tray.isDestroyed()) return;
    
    const state = this.systemState;
    
    const menuTemplate = [
      {
        label: '应用状态',
        submenu: [
          {
            label: `系统主题: ${state.isDarkMode ? '深色' : '浅色'}`,
            enabled: false
          },
          {
            label: `外部全屏: ${state.isExternalFullscreen ? '是' : '否'}`,
            enabled: false
          },
          { type: 'separator' },
          {
            label: '刷新状态',
            click: () => {
              state.detectAllStates();
              state.emitChange();
            }
          }
        ]
      },
      {
        label: '我的应用',
        click: () => {
          openView()
          // 启动页面
          this.windowManager.openWindow('app')
        }
      },
      { type: 'separator' },
      {
        label: '知识库',
        click: () => {
          this.windowManager.openWindow('knowledge')
        }
      },
      { type: 'separator' },
      {
        label: '待办',
        click: () => {
          this.windowManager.openWindow('todo')
        }
      },
      { type: 'separator' },
      {
        label: '打开应用',
        click: () => {
          if (this.mainWindow) {
            this.mainWindow.show();
            this.mainWindow.focus();
          }
        }
      },
      {
        label: '新建窗口',
        click: () => {
          if (this.mainWindow) {
            this.mainWindow.show();
            this.mainWindow.focus();
          }
        }
      },
      {
        label: '打开小窗口1',
        click: () => {
          this.windowManager.openWindow('mini')
          // if(this.windowManager.getWindow('mini')) {
          //   const miniWin = this.windowManager.getWindow('mini')
          //   if (miniWin.isVisible()) {
          //     miniWin.hide()
          //   } else {
          //     miniWin.show();
          //     miniWin.focus();
          //   }
          // } else {
          //   this.windowManager.createWindow(windowConfig.miniWindow())
          //   const miniWin = this.windowManager.getWindow('mini')
          //   miniWin.show();
          //   miniWin.focus();
          // }
        }
      },
      {
        label: '打开小窗口2',
        click: () => {
          this.windowManager.openWindow('mini2')
        }
      },
      {
        label: '退出',
        click: () => app.quit()
      }
    ];
    
    try {
      const contextMenu = Menu.buildFromTemplate(menuTemplate);
      this.tray.setContextMenu(contextMenu);
    } catch (error) {
      console.error('创建托盘菜单失败:', error);
    }
  }
  
  handleTrayClick() {
    if (!this.mainWindow) return;
    
    if (this.mainWindow.isVisible() && this.mainWindow.isFocused()) {
      this.mainWindow.hide();
    } else {
      this.mainWindow.show();
      this.mainWindow.focus();
    }
  }
  
  enableDebugMode() {
    this.debugMode = true;
    this.systemState.debugMode = true;
    this.systemState.startDebugLogging();
    
    console.log('[Tray] 调试模式已启用');
  }
  
  destroy() {
    if (this.tray && !this.tray.isDestroyed()) {
      this.tray.destroy();
      this.tray = null;
    }
    
    if (this.systemState) {
      this.systemState.stopDebugging();
      this.systemState = null;
    }
  }
}

module.exports = TrayManager