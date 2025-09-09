# app
获取数据表
- 根据数据表生成ts、默认list管理页面，service页面
  - 在electron支持一键生成文件

### 功能
- 一键功能
  - 一键部署
  - 一键启动/重启
- 待办功能
  - 待办列表
  - 信息提示
- 桌面精灵
- app基础信息
- 打包功能
  - 按功能模块组合打包
- 


## 项目结构

```
├── data
│   └── account.md
├── electron
│   ├── assets
│   │   ├── icon-dark.png
│   │   ├── icon-light.png
│   │   ├── icon-template.png
│   │   ├── icon-template@2x.png
│   │   └── styles.css
│   ├── config
│   │   └── menu.js
│   ├── data
│   │   ├── knowledge.json
│   │   └── text
│   ├── renderer
│   │   └── renderer.js
│   ├── src
│   │   ├── dbService.js
│   │   ├── fileSystem.js
│   │   ├── ipcHandlers.js
│   │   ├── preload.js
│   │   ├── trayManager.js
│   │   └── windowManager.js
│   ├── utils
│   │   ├── iconUtils.js
│   │   └── validateIcon.js
│   ├── appUpdater.js
│   ├── db.js
│   ├── index.html
│   ├── knowledge.html
│   ├── main.js
│   ├── menu.js
│   ├── mini.html
│   └── todo.html
├── server
├── utils
│   └── readme.js
├── view
│   ├── public
│   │   └── vite.svg
│   ├── src
│   │   ├── assets
│   │   │   └── vue.svg
│   │   ├── components
│   │   │   └── HelloWorld.vue
│   │   ├── services
│   │   ├── App.vue
│   │   ├── main.ts
│   │   ├── style.css
│   │   └── vite-env.d.ts
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── cc.html
├── main-process-error.log
├── package.json
└── todo.html
```
## 其他