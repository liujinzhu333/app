
const { ipcMain } = require('electron')
const dbService = require('../db/dbService') // 数据库服务

function init() {
  ipcMain.handle('db:tableList', async () => {
    return dbService.getTableList()
  })
  ipcMain.handle('db:list', async (event, params) => {
    return dbService.getList(params)
  })
  ipcMain.handle('db:create', async (event, params) => {
    return dbService.createItem(params)
  })
  ipcMain.handle('db:update', async (event, params) => {
    return dbService.updateItem(params)
  })
  ipcMain.handle('db:delete', async (event, params) => {
    return dbService.deleteItem(params)
  })
}

module.exports = {
  init
}