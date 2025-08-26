const fs = require('fs');
const path = require('path');

// 配置：要忽略的目录/文件
const IGNORED_PATHS = new Set([
  'node_modules',
  '.git',
  '.DS_Store',
  '.vscode',
  '.idea',
  'package-lock.json',
  'yarn.lock',
  'README.md'  // 避免包含自身
]);

// 生成目录树
function generateDirectoryTree(dirPath, prefix = '') {
  let tree = '';
  const items = fs.readdirSync(dirPath, { withFileTypes: true })
    .filter(dirent => !IGNORED_PATHS.has(dirent.name))
    .sort((a, b) => {
      // 目录在前，文件在后
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  items.forEach((dirent, index) => {
    const isLast = index === items.length - 1;
    const fullPath = path.join(dirPath, dirent.name);
    
    // 添加当前项目
    tree += prefix + (isLast ? '└── ' : '├── ') + dirent.name + '\n';
    
    // 如果是目录则递归
    if (dirent.isDirectory()) {
      const newPrefix = prefix + (isLast ? '    ' : '│   ');
      tree += generateDirectoryTree(fullPath, newPrefix);
    }
  });

  return tree;
}

// 主函数
function updateReadme() {
  try {
    const rootDir = process.cwd();
    const readmePath = path.join(rootDir, 'README.md');
    
    // 生成目录树
    const tree = generateDirectoryTree(rootDir);
    const treeSection = `## 项目结构\n\n\`\`\`\n${tree}\`\`\``;
    
    let readmeContent = '';
    
    // 检查README.md是否存在
    if (fs.existsSync(readmePath)) {
      readmeContent = fs.readFileSync(readmePath, 'utf8');
      
      // 替换现有的‘项目结构’部分
      const projectStructureRegex = /(## 项目结构)[\s\S]*?(\n## |\n# |$)/;
      if (projectStructureRegex.test(readmeContent)) {
        // 使用捕获组保留下一个章节的标识符和前面的换行符
        readmeContent = readmeContent.replace(
          projectStructureRegex, 
          (match, p1, p2) => {
            // p1是"## 项目结构"，p2是下一个章节标识符（包括前面的换行符）
            return `${p1}\n\n\`\`\`\n${tree}\`\`\`${p2}`;
          }
        );
      } else {
        // 如果不存在‘项目结构’部分，添加到文件末尾
        readmeContent += `\n\n${treeSection}`;
      }
    } else {
      // 如果README不存在，创建新文件
      const projectName = path.basename(rootDir);
      readmeContent = `# ${projectName}\n\n${treeSection}`;
    }
    
    // 写入文件
    fs.writeFileSync(readmePath, readmeContent);
    console.log('✅ README.md updated successfully!');
  } catch (error) {
    console.error('❌ Error updating README:', error.message);
  }
}

// 执行
updateReadme();