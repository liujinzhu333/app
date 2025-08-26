const { spawn } = require('child_process');
const path = require('path');

// 项目根目录
const projectDir = path.resolve(__dirname, '..');

function openView() {
  // 执行 npm run dev
  const devProcess = spawn('npm', ['run', 'dev'], {
    cwd: path.join(projectDir, '..', 'view'),
    stdio: 'inherit', // 继承父进程的输入输出
    shell: true // 使用系统 shell
  });
  // 处理进程事件
  devProcess.on('close', (code) => {
    console.log(`开发服务器已退出，退出码: ${code}`);
  });

  devProcess.on('error', (err) => {
    console.error('启动开发服务器失败:', err);
  });
}

module.exports = {
  openView,
}