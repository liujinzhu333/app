const { dialog, ipcMain, app } = require('electron')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const archiver = require('archiver')
const extract = require('extract-zip')
const chokidar = require('../../node_modules/chokidar')
const { promisify } = require('util')

// 将回调函数转换为Promise
const readFileAsync = promisify(fs.readFile)
const writeFileAsync = promisify(fs.writeFile)
const statAsync = promisify(fs.stat)
const mkdirAsync = promisify(fs.mkdir)
const readdirAsync = promisify(fs.readdir)
const unlinkAsync = promisify(fs.unlink)
const rmdirAsync = promisify(fs.rmdir)

function diceCoefficient(a, b) {
  const bigramsA = new Set();
  for (let i = 0; i < a.length - 1; i++) {
      bigramsA.add(a.substring(i, i + 2));
  }
  
  const bigramsB = new Set();
  for (let i = 0; i < b.length - 1; i++) {
      bigramsB.add(b.substring(i, i + 2));
  }
  
  const intersection = new Set([...bigramsA].filter(x => bigramsB.has(x)));
  return (2 * intersection.size) / (bigramsA.size + bigramsB.size);
}
class FileSystem {
  constructor() {
    this.fileWatchers = new Map()
  }

  /**
   * 读取文件内容
   * @param {string} filePath 文件路径
   * @param {string} [encoding='utf8'] 编码格式
   * @returns {Promise<string|Buffer>} 文件内容
   */
  async readFile(filePath, encoding = 'utf8') {
    try {
      return await readFileAsync(filePath, encoding)
    } catch (error) {
      throw new Error(`读取文件失败: ${filePath} - ${error.message}`)
    }
  }


  async readKnown(keyword, encoding = 'utf8') {
    const filePath = path.join(__dirname, '..', './data/knowledge.json')
    try {
      const res = await readFileAsync(filePath, encoding)
      const data = JSON.parse(res).filter(item => (item.keyword === keyword[0]))[0]
      return {
        config: data.config,
        list: data.list.filter(item => 
          diceCoefficient(item.description, keyword[1]) > 0.5
          || item.description.includes(keyword[1])
          || keyword[1].includes(item.description)
          || diceCoefficient(item[data.config.value], keyword[1]) > 0.5
          || item[data.config.value].includes(keyword[1])
          || keyword[1].includes(item[data.config.value])
        )
      }
    } catch (error) {
      throw new Error(`读取文件失败: ${filePath} - ${error.message}`)
    }
  }

  /**
   * 写入文件内容
   * @param {string} filePath 文件路径
   * @param {string|Buffer} content 文件内容
   * @param {string} [encoding='utf8'] 编码格式
   * @returns {Promise<void>}
   */
  async writeFile(filePath, content, encoding = 'utf8') {
    try {
      // 确保目录存在
      const dir = path.dirname(filePath)
      if (!fs.existsSync(dir)) {
        await this.createDirectory(dir)
      }
      
      return await writeFileAsync(filePath, content, encoding)
    } catch (error) {
      throw new Error(`写入文件失败: ${filePath} - ${error.message}`)
    }
  }

  /**
   * 创建目录
   * @param {string} dirPath 目录路径
   * @param {boolean} [recursive=true] 是否递归创建
   * @returns {Promise<void>}
   */
  async createDirectory(dirPath, recursive = true) {
    try {
      await mkdirAsync(dirPath, { recursive })
    } catch (error) {
      throw new Error(`创建目录失败: ${dirPath} - ${error.message}`)
    }
  }

  /**
   * 删除文件或目录
   * @param {string} targetPath 目标路径
   * @param {boolean} [recursive=false] 是否递归删除目录
   * @returns {Promise<void>}
   */
  async delete(targetPath, recursive = false) {
    try {
      const stats = await statAsync(targetPath)
      
      if (stats.isDirectory()) {
        if (recursive) {
          await this.deleteDirectoryRecursive(targetPath)
        } else {
          await rmdirAsync(targetPath)
        }
      } else {
        await unlinkAsync(targetPath)
      }
    } catch (error) {
      throw new Error(`删除失败: ${targetPath} - ${error.message}`)
    }
  }

  /**
   * 递归删除目录
   * @param {string} dirPath 目录路径
   * @returns {Promise<void>}
   */
  async deleteDirectoryRecursive(dirPath) {
    try {
      const files = await readdirAsync(dirPath)
      
      for (const file of files) {
        const curPath = path.join(dirPath, file)
        const stats = await statAsync(curPath)
        
        if (stats.isDirectory()) {
          await this.deleteDirectoryRecursive(curPath)
        } else {
          await unlinkAsync(curPath)
        }
      }
      
      await rmdirAsync(dirPath)
    } catch (error) {
      throw new Error(`递归删除目录失败: ${dirPath} - ${error.message}`)
    }
  }

  /**
   * 获取文件信息
   * @param {string} filePath 文件路径
   * @returns {Promise<fs.Stats>} 文件信息
   */
  async getFileStats(filePath) {
    try {
      return await statAsync(filePath)
    } catch (error) {
      throw new Error(`获取文件信息失败: ${filePath} - ${error.message}`)
    }
  }

  /**
   * 检查文件或目录是否存在
   * @param {string} path 路径
   * @returns {Promise<boolean>} 是否存在
   */
  async exists(path) {
    try {
      await statAsync(path)
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * 列出目录内容
   * @param {string} dirPath 目录路径
   * @returns {Promise<Array<{name: string, isDirectory: boolean, size: number, modified: Date}>>} 目录内容
   */
  async listDirectory(dirPath) {
    try {
      const files = await readdirAsync(dirPath, { withFileTypes: true })
      
      return Promise.all(files.map(async (file) => {
        const filePath = path.join(dirPath, file.name)
        const stats = await statAsync(filePath)
        
        return {
          name: file.name,
          path: filePath,
          isDirectory: file.isDirectory(),
          size: stats.size,
          modified: stats.mtime,
          created: stats.birthtime
        }
      }))
    } catch (error) {
      throw new Error(`列出目录内容失败: ${dirPath} - ${error.message}`)
    }
  }

  /**
   * 重命名文件或目录
   * @param {string} oldPath 原路径
   * @param {string} newPath 新路径
   * @returns {Promise<void>}
   */
  async rename(oldPath, newPath) {
    try {
      await promisify(fs.rename)(oldPath, newPath)
    } catch (error) {
      throw new Error(`重命名失败: ${oldPath} -> ${newPath} - ${error.message}`)
    }
  }

  /**
   * 复制文件或目录
   * @param {string} source 源路径
   * @param {string} destination 目标路径
   * @returns {Promise<void>}
   */
  async copy(source, destination) {
    try {
      const stats = await statAsync(source)
      
      if (stats.isDirectory()) {
        await this.copyDirectory(source, destination)
      } else {
        await this.copyFile(source, destination)
      }
    } catch (error) {
      throw new Error(`复制失败: ${source} -> ${destination} - ${error.message}`)
    }
  }

  /**
   * 复制文件
   * @param {string} source 源文件
   * @param {string} destination 目标文件
   * @returns {Promise<void>}
   */
  async copyFile(source, destination) {
    return new Promise((resolve, reject) => {
      const readStream = fs.createReadStream(source)
      const writeStream = fs.createWriteStream(destination)
      
      readStream.on('error', reject)
      writeStream.on('error', reject)
      writeStream.on('finish', resolve)
      
      readStream.pipe(writeStream)
    })
  }

  /**
   * 复制目录
   * @param {string} sourceDir 源目录
   * @param {string} destinationDir 目标目录
   * @returns {Promise<void>}
   */
  async copyDirectory(sourceDir, destinationDir) {
    try {
      await this.createDirectory(destinationDir)
      
      const files = await readdirAsync(sourceDir, { withFileTypes: true })
      
      for (const file of files) {
        const srcPath = path.join(sourceDir, file.name)
        const destPath = path.join(destinationDir, file.name)
        
        if (file.isDirectory()) {
          await this.copyDirectory(srcPath, destPath)
        } else {
          await this.copyFile(srcPath, destPath)
        }
      }
    } catch (error) {
      throw new Error(`复制目录失败: ${sourceDir} -> ${destinationDir} - ${error.message}`)
    }
  }

  /**
   * 计算文件哈希
   * @param {string} filePath 文件路径
   * @param {string} [algorithm='sha256'] 哈希算法
   * @returns {Promise<string>} 文件哈希
   */
  async getFileHash(filePath, algorithm = 'sha256') {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash(algorithm)
      const stream = fs.createReadStream(filePath)
      
      stream.on('data', (data) => hash.update(data))
      stream.on('end', () => resolve(hash.digest('hex')))
      stream.on('error', reject)
    })
  }

  /**
   * 打开文件选择对话框
   * @param {Object} [options={}] 对话框选项
   * @returns {Promise<string[]>} 选择的文件路径
   */
  async selectFile(options = {}) {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      ...options
    })
    
    if (result.canceled) return []
    return result.filePaths
  }

  /**
   * 打开目录选择对话框
   * @param {Object} [options={}] 对话框选项
   * @returns {Promise<string[]>} 选择的目录路径
   */
  async selectDirectory(options = {}) {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      ...options
    })
    
    if (result.canceled) return []
    return result.filePaths
  }

  /**
   * 打开保存文件对话框
   * @param {Object} [options={}] 对话框选项
   * @returns {Promise<string|undefined>} 保存的文件路径
   */
  async saveFileDialog(options = {}) {
    const result = await dialog.showSaveDialog(options)
    return result.canceled ? undefined : result.filePath
  }

  /**
   * 压缩文件或目录
   * @param {string} source 源路径
   * @param {string} destination 压缩文件路径
   * @returns {Promise<void>}
   */
  async zip(source, destination) {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(destination)
      const archive = archiver('zip', {
        zlib: { level: 9 } // 最高压缩级别
      })
      
      output.on('close', resolve)
      archive.on('warning', reject)
      archive.on('error', reject)
      
      archive.pipe(output)
      
      const stats = fs.statSync(source)
      if (stats.isDirectory()) {
        archive.directory(source, false)
      } else {
        archive.file(source, { name: path.basename(source) })
      }
      
      archive.finalize()
    })
  }

  /**
   * 解压缩文件
   * @param {string} zipPath ZIP文件路径
   * @param {string} destination 解压目录
   * @returns {Promise<void>}
   */
  async unzip(zipPath, destination) {
    return new Promise((resolve, reject) => {
      extract(zipPath, { dir: destination }, (err) => {
        if (err) reject(err)
        else resolve()
      })
    })
  }

  /**
   * 监视文件变化
   * @param {string} path 监视路径
   * @param {Function} callback 变化回调
   * @param {Object} [options={}] 监视选项
   */
  watchFile(path, callback, options = {}) {
    if (this.fileWatchers.has(path)) {
      this.unwatchFile(path)
    }
    
    const watcher = chokidar.watch(path, {
      ignored: /(^|[\/\\])\../, // 忽略点文件
      persistent: true,
      ...options
    })
    
    watcher
      .on('add', (path) => callback('add', path))
      .on('change', (path) => callback('change', path))
      .on('unlink', (path) => callback('unlink', path))
      .on('addDir', (path) => callback('addDir', path))
      .on('unlinkDir', (path) => callback('unlinkDir', path))
    
    this.fileWatchers.set(path, watcher)
  }

  /**
   * 停止监视文件
   * @param {string} path 监视路径
   */
  unwatchFile(path) {
    const watcher = this.fileWatchers.get(path)
    if (watcher) {
      watcher.close()
      this.fileWatchers.delete(path)
    }
  }

  /**
   * 获取应用数据目录
   * @returns {string} 应用数据目录路径
   */
  getAppDataPath() {
    return app.getPath('userData')
  }

  /**
   * 获取临时目录
   * @returns {string} 临时目录路径
   */
  getTempPath() {
    return app.getPath('temp')
  }

  /**
   * 获取文档目录
   * @returns {string} 文档目录路径
   */
  getDocumentsPath() {
    return app.getPath('documents')
  }

  /**
   * 获取下载目录
   * @returns {string} 下载目录路径
   */
  getDownloadsPath() {
    return app.getPath('downloads')
  }
}

// 导出单例
module.exports = new FileSystem()