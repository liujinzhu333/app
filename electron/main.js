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

const { app } = require('electron')
const { init } = require('./src/index')
// 全局变量设置
require('./src/global')

// 应用准备就绪创建窗口
app.whenReady().then(() => {
  init()
})

// 关闭所有窗口时退出应用 (Windows & Linux)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// 应用退出前的清理
app.on('before-quit', () => {
  global.windowManager.isQuitting = true
});
