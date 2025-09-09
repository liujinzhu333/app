// vue应用管理
const {
  openView
} = require('../src/command')

class AppManager {
  constructor() {
    this.status = false
    this.devProcess = null
  }
  toggle = async () => {
    if (!this.status) {
      this.devProcess = await openView()
      this.status = true
      global.windowManager.openWindow('app')
    } else {
      global.windowManager.openWindow('app')
    }
  }
  close() {
    if (this.devProcess) {
      this.devProcess.kill('SIGTERM');
      // 等待进程优雅退出
      this.devProcess.on('exit', (code) => {
        console.log('进程已优雅退出');
      });

      // 强制关闭超时（10秒）
      setTimeout(() => {
        console.error('Force closing server...');
        this.devProcess.exit(1);
      }, 10000);
    }
  }
}

module.exports = AppManager