/** 校验图标是否符合 */
const { nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

async function validateTemplateIcon(iconPath) {
  try {
    // 1. 基本文件存在性检查
    if (!fs.existsSync(iconPath)) {
      throw new Error('图标文件不存在');
    }

    const img = nativeImage.createFromPath(iconPath);
    if (img.isEmpty()) {
      throw new Error('无法加载图标文件');
    }

    // 2. 获取图像属性
    const size = img.getSize();
    console.log(`图像尺寸: ${size.width}x${size.height}`);
    
    // 3. 转换为位图数据
    const bitmap = img.toBitmap();
    const pixels = new Uint8ClampedArray(bitmap);
    const totalPixels = size.width * size.height;

    // 4. 初始化计数器
    let transparentCount = 0;
    let colorPixelCount = 0;
    let semiTransparentEdges = 0;

    // 5. 像素级分析
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const a = pixels[i + 3];

      // 透明度统计
      if (a < 10) transparentCount++;

      // 非黑白颜色检测
      if (!(r === g && g === b) && a > 10) {
        colorPixelCount++;
      }

      // 边缘抗锯齿检测
      const x = Math.floor((i / 4) % size.width);
      const y = Math.floor((i / 4) / size.width);
      const isEdge = x === 0 || x === size.width - 1 || y === 0 || y === size.height - 1;
      
      if (isEdge && a > 10 && a < 245) {
        semiTransparentEdges++;
      }
    }

    // 6. 计算比例
    const transparencyRatio = transparentCount / totalPixels;
    const colorRatio = colorPixelCount / totalPixels;
    const edgeQuality = semiTransparentEdges / (2 * (size.width + size.height));

    // 7. 报告结果
    console.log('--- 图标技术分析报告 ---');
    console.log(`1. 透明度覆盖率: ${(transparencyRatio * 100).toFixed(1)}%`);
    console.log(`2. 非黑白像素占比: ${(colorRatio * 100).toFixed(2)}%`);
    console.log(`3. 边缘半透明像素: ${semiTransparentEdges} (${(edgeQuality * 100).toFixed(1)}%边缘)`);
    console.log('------------------------');
    
    // 8. 评估结果
    const passColor = colorRatio === 0;
    const passTransparency = transparencyRatio > 0.3 && transparencyRatio < 0.7;
    const passEdges = edgeQuality < 0.05;
    
    if (passColor && passTransparency && passEdges) {
      console.log('✅ 图标完全符合macOS模板规范');
      return true;
    } else {
      if (!passColor) console.warn('❌ 存在问题: 检测到非黑白像素');
      if (!passTransparency) console.warn(`❌ 存在问题: 透明度比例${transparencyRatio*100}%不理想 (理想值40-60%)`);
      if (!passEdges) console.warn('❌ 存在问题: 边缘存在过多半透明像素');
      return false;
    }
  } catch (error) {
    console.error('验证失败:', error.message);
    return false;
  }
}

// 用法示例
(async () => {
  const iconPath = path.join(__dirname, 'assets', 'icon-template.png');
  await validateTemplateIcon(iconPath);
})();