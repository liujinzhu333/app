/** 全局变量 */
const WindowManager = require('./windowManager')
const AppManager = require('./appManager')
const TrayManager = require('./trayManager')

global.windowManager = new WindowManager()
global.app = new AppManager()
global.tray = new TrayManager()
