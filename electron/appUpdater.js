const { autoUpdater, dialog, app } = require('electron')
const log = require('electron-log')
const { ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')
const https = require('https')

// 配置日志
autoUpdater.logger = log
autoUpdater.logger.transports.file.level = 'info'
autoUpdater.logger.transports.file.format = '{h}:{i}:{s} {level} › {text}'

class AppUpdater {
  constructor(mainWindow) {
    this.mainWindow = mainWindow
    this.updateAvailable = false
    this.updateDownloaded = false
    this.updateInfo = null
    this.manualCheck = false
    this.init()
  }

  init() {
    // 配置自动更新
    autoUpdater.setFeedURL({
      provider: 'github',
      owner: 'your-github-username',
      repo: 'your-repo-name',
      private: false,
      token: process.env.GITHUB_TOKEN // 用于私有仓库
    })

    // 设置自动下载更新为false，让用户选择
    autoUpdater.autoDownload = false

    // 事件监听
    autoUpdater.on('checking-for-update', () => {
      this.sendStatusToWindow('正在检查更新...')
    })

    autoUpdater.on('update-available', (info) => {
      this.updateAvailable = true
      this.updateInfo = info
      this.sendStatusToWindow(`发现新版本: ${info.version}`)
      
      // 提示用户是否下载更新
      dialog.showMessageBox(this.mainWindow, {
        type: 'info',
        title: '发现更新',
        message: `发现新版本 ${info.version}，是否现在下载更新？`,
        buttons: ['下载', '稍后'],
        defaultId: 0,
        cancelId: 1
      }).then(({ response }) => {
        if (response === 0) {
          this.downloadUpdate()
        }
      })
    })

    autoUpdater.on('update-not-available', (info) => {
      this.sendStatusToWindow('当前已是最新版本')
      if (this.manualCheck) {
        dialog.showMessageBox(this.mainWindow, {
          type: 'info',
          title: '没有更新',
          message: '当前已是最新版本',
          buttons: ['确定']
        })
        this.manualCheck = false
      }
    })

    autoUpdater.on('download-progress', (progress) => {
      this.sendStatusToWindow(`下载进度: ${Math.floor(progress.percent)}%`)
      this.sendProgressToWindow(progress.percent)
    })

    autoUpdater.on('update-downloaded', (info) => {
      this.updateDownloaded = true
      this.sendStatusToWindow('更新下载完成，准备安装')
      
      // 提示用户安装更新
      dialog.showMessageBox(this.mainWindow, {
        type: 'info',
        title: '更新下载完成',
        message: '更新已下载完成，是否现在退出并安装？',
        buttons: ['安装并重启', '稍后'],
        defaultId: 0,
        cancelId: 1
      }).then(({ response }) => {
        if (response === 0) {
          this.installUpdate()
        }
      })
    })

    autoUpdater.on('error', (error) => {
      this.sendStatusToWindow(`更新错误: ${error.message}`)
      log.error('更新错误:', error)
      
      if (this.manualCheck) {
        dialog.showMessageBox(this.mainWindow, {
          type: 'error',
          title: '更新错误',
          message: `更新检查失败: ${error.message}`,
          buttons: ['确定']
        })
        this.manualCheck = false
      }
    })
  }

  /**
   * 检查更新
   * @param {boolean} [manual=false] 是否手动检查
   */
  checkForUpdates(manual = false) {
    this.manualCheck = manual
    autoUpdater.checkForUpdates()
  }

  /**
   * 下载更新
   */
  downloadUpdate() {
    if (this.updateAvailable) {
      autoUpdater.downloadUpdate()
    }
  }

  /**
   * 安装更新
   */
  installUpdate() {
    if (this.updateDownloaded) {
      autoUpdater.quitAndInstall()
    }
  }

  /**
   * 发送状态到渲染进程
   * @param {string} message 状态消息
   */
  sendStatusToWindow(message) {
    if (this.mainWindow && this.mainWindow.webContents) {
      this.mainWindow.webContents.send('update-status', message)
    }
  }

  /**
   * 发送进度到渲染进程
   * @param {number} percent 进度百分比
   */
  sendProgressToWindow(percent) {
    if (this.mainWindow && this.mainWindow.webContents) {
      this.mainWindow.webContents.send('update-progress', percent)
    }
  }

  /**
   * 获取当前版本信息
   * @returns {Object} 版本信息
   */
  getCurrentVersionInfo() {
    return {
      version: app.getVersion(),
      name: app.getName(),
      buildDate: this.getBuildDate()
    }
  }

  /**
   * 获取构建日期
   * @returns {Date} 构建日期
   */
  getBuildDate() {
    try {
      const buildPath = path.join(process.resourcesPath, 'build-date.json')
      if (fs.existsSync(buildPath)) {
        const buildInfo = JSON.parse(fs.readFileSync(buildPath, 'utf8'))
        return new Date(buildInfo.buildDate)
      }
    } catch (error) {
      log.error('获取构建日期失败:', error)
    }
    
    // 回退到文件修改时间
    const appPath = app.getAppPath()
    const stats = fs.statSync(appPath)
    return stats.mtime
  }

  /**
   * 获取最新版本信息（从GitHub API）
   * @returns {Promise<Object>} 最新版本信息
   */
  async getLatestVersionInfo() {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'api.github.com',
        path: '/repos/your-github-username/your-repo-name/releases/latest',
        headers: {
          'User-Agent': 'Electron-App-Updater'
        }
      }
      
      if (process.env.GITHUB_TOKEN) {
        options.headers.Authorization = `token ${process.env.GITHUB_TOKEN}`
      }
      
      https.get(options, (response) => {
        let data = ''
        
        response.on('data', (chunk) => {
          data += chunk
        })
        
        response.on('end', () => {
          try {
            const release = JSON.parse(data)
            resolve({
              version: release.tag_name,
              releaseDate: new Date(release.published_at),
              releaseNotes: release.body,
              downloadUrl: release.assets[0]?.browser_download_url || ''
            })
          } catch (error) {
            reject(new Error('解析版本信息失败'))
          }
        })
      }).on('error', (error) => {
        reject(error)
      })
    })
  }
}

module.exports = AppUpdater