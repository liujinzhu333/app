
const { ipcMain, BrowserWindow } = require('electron')
function init() {
  ipcMain.handle('db:list', async (params) => {
    return [
      {
        id: 1,
        tag: 'work',
        status: 'pending',
        title: '整理项目结构',
        content: '分类整理App项目',
        time: '2023-08-15 14:30'
      },
      {
        id: 2,
        tag: 'study',
        status: 'in-progress',
        title: '启动前端项目',
        content: '本地启动页面',
        time: '2023-08-16 10:00'
      },
      {
        id: 3,
        tag: 'health',
        status: 'pending',
        title: '喝水、坐姿',
        content: '喝充足的水，健康坐姿',
        time: '2023-08-17 18:00'
      },
      {
        id: 4,
        tag: 'personal',
        status: 'completed',
        title: '生活计划',
        content: '指定计划📅',
        time: '2023-08-14 16:45'
      }
    ]
  })
}
module.exports = {
  init
}