// iconUtils.js
const { nativeImage } = require('electron')
const fs = require('fs')
const path = require('path')

class IconUtils {
  constructor(appPath) {
    this.iconsPath = path.join(appPath, 'assets', 'icons')
    this.cache = {}
    
    // 确保图标目录存在
    if (!fs.existsSync(this.iconsPath)) {
      fs.mkdirSync(this.iconsPath, { recursive: true })
    }
  }

  /**
   * 创建纯色图标
   * @param {number} width - 图标宽度
   * @param {number} height - 图标高度
   * @param {string} color - 十六进制颜色代码，如 '#FF0000'
   * @param {number} [alpha=255] - 透明度 (0-255)
   * @returns {nativeImage}
   */
  createSolidIcon(width, height, color, alpha = 255) {
    const cacheKey = `solid-${width}x${height}-${color}-${alpha}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    // 解析颜色
    const rgb = this.hexToRgb(color)
    if (!rgb) throw new Error(`无效的颜色值: ${color}`)
    
    // 创建缓冲区
    const buffer = Buffer.alloc(width * height * 4) // RGBA
    
    // 填充颜色
    for (let i = 0; i < buffer.length; i += 4) {
      buffer[i] = rgb.r       // R
      buffer[i + 1] = rgb.g   // G
      buffer[i + 2] = rgb.b   // B
      buffer[i + 3] = alpha   // A
    }
    
    const icon = nativeImage.createFromBuffer(buffer, { width, height })
    this.cache[cacheKey] = icon
    return icon
  }

  /**
   * 创建带文本的图标
   * @param {number} width - 图标宽度
   * @param {number} height - 图标高度
   * @param {string} text - 显示的文本
   * @param {string} bgColor - 背景颜色
   * @param {string} textColor - 文本颜色
   * @param {number} [fontSize=12] - 字体大小
   * @returns {nativeImage}
   */
  createTextIcon(width, height, text, bgColor, textColor, fontSize = 12) {
    const cacheKey = `text-${width}x${height}-${text}-${bgColor}-${textColor}-${fontSize}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    // 创建基础图标
    const icon = this.createSolidIcon(width, height, bgColor)
    
    // 使用 canvas 绘制文本
    const { createCanvas } = require('canvas')
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')
    
    // 绘制背景
    ctx.drawImage(icon.toBitmap(), 0, 0)
    
    // 设置文本样式
    ctx.fillStyle = textColor
    ctx.font = `bold ${fontSize}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    // 绘制文本
    ctx.fillText(text, width / 2, height / 2)
    
    // 转换为 nativeImage
    const dataUrl = canvas.toDataURL()
    const result = nativeImage.createFromDataURL(dataUrl)
    this.cache[cacheKey] = result
    return result
  }

  /**
   * 创建带徽章的图标
   * @param {number} width - 图标宽度
   * @param {number} height - 图标高度
   * @param {number} count - 徽章数字
   * @param {string} [bgColor='#FF0000'] - 徽章背景色
   * @param {string} [textColor='#FFFFFF'] - 徽章文字颜色
   * @returns {nativeImage}
   */
  createBadgeIcon(width, height, count, bgColor = '#FF0000', textColor = '#FFFFFF') {
    const cacheKey = `badge-${width}x${height}-${count}-${bgColor}-${textColor}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    // 创建基础图标
    const baseIcon = this.createSolidIcon(width, height, '#00000000') // 透明背景
    
    // 使用 canvas 绘制徽章
    const { createCanvas } = require('canvas')
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')
    
    // 绘制基础图标
    ctx.drawImage(baseIcon.toBitmap(), 0, 0)
    
    // 计算徽章位置和大小
    const badgeSize = Math.min(width, height) * 0.5
    const badgeX = width - badgeSize * 0.7
    const badgeY = height - badgeSize * 0.7
    
    // 绘制徽章背景
    ctx.fillStyle = bgColor
    ctx.beginPath()
    ctx.arc(badgeX, badgeY, badgeSize / 2, 0, Math.PI * 2)
    ctx.fill()
    
    // 绘制徽章文本
    const text = count > 99 ? '99+' : count.toString()
    const fontSize = badgeSize * 0.6
    
    ctx.fillStyle = textColor
    ctx.font = `bold ${fontSize}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, badgeX, badgeY)
    
    // 转换为 nativeImage
    const dataUrl = canvas.toDataURL()
    const result = nativeImage.createFromDataURL(dataUrl)
    this.cache[cacheKey] = result
    return result
  }

  /**
   * 创建渐变图标
   * @param {number} width - 图标宽度
   * @param {number} height - 图标高度
   * @param {string} startColor - 渐变起始颜色
   * @param {string} endColor - 渐变结束颜色
   * @param {string} [direction='horizontal'] - 渐变方向 (horizontal/vertical)
   * @returns {nativeImage}
   */
  createGradientIcon(width, height, startColor, endColor, direction = 'horizontal') {
    const cacheKey = `gradient-${width}x${height}-${startColor}-${endColor}-${direction}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    // 使用 canvas 创建渐变
    const { createCanvas } = require('canvas')
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')
    
    // 创建渐变
    let gradient
    if (direction === 'horizontal') {
      gradient = ctx.createLinearGradient(0, 0, width, 0)
    } else {
      gradient = ctx.createLinearGradient(0, 0, 0, height)
    }
    
    gradient.addColorStop(0, startColor)
    gradient.addColorStop(1, endColor)
    
    // 填充渐变
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
    
    // 转换为 nativeImage
    const dataUrl = canvas.toDataURL()
    const result = nativeImage.createFromDataURL(dataUrl)
    this.cache[cacheKey] = result
    return result
  }

  /**
   * 将十六进制颜色转换为RGB对象
   * @param {string} hex - 十六进制颜色代码
   * @returns {{r: number, g: number, b: number} | null}
   */
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null
  }

  /**
   * 从文件加载图标
   * @param {string} filename - 图标文件名
   * @param {number} [size] - 调整大小（可选）
   * @returns {nativeImage}
   */
  loadIcon(filename, size) {
    const cacheKey = size ? `file-${filename}-${size}` : `file-${filename}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    const iconPath = path.join(this.iconsPath, filename)
    if (!fs.existsSync(iconPath)) {
      throw new Error(`图标文件不存在: ${iconPath}`)
    }
    
    const icon = nativeImage.createFromPath(iconPath)
    if (size) {
      const resized = icon.resize({ width: size, height: size })
      this.cache[cacheKey] = resized
      return resized
    }
    
    this.cache[cacheKey] = icon
    return icon
  }

  /**
   * 创建复合图标（主图标 + 小图标）
   * @param {nativeImage} baseIcon - 基础图标
   * @param {nativeImage} overlayIcon - 覆盖图标
   * @param {string} [position='bottom-right'] - 覆盖位置
   * @param {number} [sizeRatio=0.3] - 覆盖图标大小比例
   * @returns {nativeImage}
   */
  createCompositeIcon(baseIcon, overlayIcon, position = 'bottom-right', sizeRatio = 0.3) {
    const cacheKey = `composite-${baseIcon.getSize().width}x${baseIcon.getSize().height}-${overlayIcon.getSize().width}x${overlayIcon.getSize().height}-${position}-${sizeRatio}`
    if (this.cache[cacheKey]) return this.cache[cacheKey]
    
    const baseSize = baseIcon.getSize()
    const overlaySize = {
      width: Math.round(baseSize.width * sizeRatio),
      height: Math.round(baseSize.height * sizeRatio)
    }
    
    // 调整覆盖图标大小
    const resizedOverlay = overlayIcon.resize(overlaySize)
    
    // 计算位置
    let x, y
    switch (position) {
      case 'top-left':
        x = 0
        y = 0
        break
      case 'top-right':
        x = baseSize.width - overlaySize.width
        y = 0
        break
      case 'bottom-left':
        x = 0
        y = baseSize.height - overlaySize.height
        break
      case 'bottom-right':
      default:
        x = baseSize.width - overlaySize.width
        y = baseSize.height - overlaySize.height
        break
      case 'center':
        x = (baseSize.width - overlaySize.width) / 2
        y = (baseSize.height - overlaySize.height) / 2
        break
    }
    
    // 使用 canvas 合成图标
    const { createCanvas } = require('canvas')
    const canvas = createCanvas(baseSize.width, baseSize.height)
    const ctx = canvas.getContext('2d')
    
    // 绘制基础图标
    ctx.drawImage(baseIcon.toBitmap(), 0, 0)
    
    // 绘制覆盖图标
    ctx.drawImage(resizedOverlay.toBitmap(), x, y)
    
    // 转换为 nativeImage
    const dataUrl = canvas.toDataURL()
    const result = nativeImage.createFromDataURL(dataUrl)
    this.cache[cacheKey] = result
    return result
  }
}

module.exports = IconUtils