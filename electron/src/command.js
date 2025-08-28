const { spawn } = require('child_process');
const path = require('path');

// 项目根目录
const projectDir = path.resolve(__dirname, '..');

async function openView() {
  return new Promise((resolve, reject) => {
    // 执行 npm run dev
    const devProcess = spawn('npm', ['run', 'dev'], {
      cwd: path.join(projectDir, '..', 'view'),
      // stdio: 'inherit', // 继承父进程的输入输出
      stdio: 'pipe',     // 管道标准输入输出
      shell: true // 使用系统 shell
    })
    // 处理进程事件
    devProcess.on('close', (code) => {
      console.log(`开发服务器已退出，退出码: ${code}`);
    });
    devProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(output.trim());
      // 检查 Vue 项目启动成功的标志
      if (output.includes('Compiled successfully') || 
          output.includes('App running at') ||
          output.includes('ready in')) {
        isStarted = true;
        console.log('🎉 Vue 项目已成功启动');
        resolve(devProcess); // 返回子进程对象以便后续控制
      }
    });
    // 命令执行成功
    devProcess.on('spawn', () => {
      // resolve(true)
      console.log('命令执行成功');
    });

    devProcess.on('error', (err) => {
      console.error('启动开发服务器失败:', err);
    });
  })
}

module.exports = {
  openView,
}