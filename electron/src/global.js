/** 全局变量 */
const WindowManager = require('../managers/windowManager')
const AppManager = require('../managers/appManager')
const TrayManager = require('../managers/trayManager')
const timerManager = require('../managers/timerManager')

global.windowManager = new WindowManager()
global.app = new AppManager()
global.tray = new TrayManager()
global.timers = new timerManager()

