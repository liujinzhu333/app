// const information = document.getElementById('info')
// information.innerText = `本应用正在使用 Chrome (v${versions.chrome()}), Node.js (v${versions.node()}), 和 Electron (v${versions.electron()})`

// const func = async () => {
//   const response = await window.versions.ping()
//   console.log(response) // 打印 'pong'
// }

// func()

// 当前窗口ID
let currentWindowId;

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', () => {
  // 获取当前窗口ID
  currentWindowId = window.electronAPI.getCurrentWindowId();
  document.getElementById('currentWindowId').textContent = currentWindowId;
  
  // 初始化窗口管理UI
  initWindowManagement();
  
  // 初始化事件监听器
  setupEventListeners();
});

function initWindowManagement() {
  // 获取窗口列表
  window.electronAPI.getWindowList().then(updateWindowList);
  
  // 监听窗口列表更新
  window.electronAPI.onWindowListUpdate(updateWindowList);
  
  // 监听广播消息
  window.electronAPI.onBroadcastMessage((message) => {
    showNotification(`收到来自 ${message.from} 的广播: ${message.message}`);
  });
}

function setupEventListeners() {
  // 窗口类型创建按钮
  document.querySelectorAll('[data-window-type]').forEach(button => {
    button.addEventListener('click', () => {
      const type = button.dataset.windowType;
      createNewWindow(type);
    });
  });
  
  // 窗口控制按钮
  document.getElementById('minimizeAllWindows').addEventListener('click', minimizeAllWindows);
  document.getElementById('restoreAllWindows').addEventListener('click', restoreAllWindows);
  document.getElementById('closeAllWindows').addEventListener('click', closeAllWindows);
  document.getElementById('broadcastBtn').addEventListener('click', sendBroadcastMessage);
  document.getElementById('adduser').addEventListener('click', registerUser);
  document.getElementById('userList').addEventListener('click', getUserList);
}

function createNewWindow(type) {
  // 通过主进程创建新窗口
  // 这里实际会通过主进程创建窗口
  const typeNames = {
    dashboard: '仪表盘',
    settings: '设置面板',
    editor: '编辑窗口'
  };
  showNotification(`正在创建 ${typeNames[type]}...`);
  window.electronAPI.createNewWindow(type).then(() => {
    window.electronAPI.getWindowList().then(updateWindowList);
  })
  // window.electronAPI.getWindowList().then(windows => {
  //   // 这里实际会通过主进程创建窗口
  //   const typeNames = {
  //     dashboard: '仪表盘',
  //     settings: '设置面板',
  //     editor: '编辑窗口'
  //   };
    
  //   showNotification(`正在创建 ${typeNames[type]}...`);
  // });
}

function updateWindowList(windowList) {
  const windowListElement = document.getElementById('windowList');
  
  if (windowList.length === 0) {
    windowListElement.innerHTML = '<p class="no-windows">没有活动的窗口</p>';
    return;
  }
  
  // 创建窗口列表
  windowListElement.innerHTML = windowList.map(window => {
    const isCurrent = window.id === currentWindowId;
    
    return `
      <div class="window-item ${isCurrent ? 'current-window' : ''}">
        <div class="window-header">
          <span class="window-title">${window.title}</span>
          <span class="window-id">ID: ${window.id}</span>
        </div>
        <div class="window-status">
          <span>${window.isMinimized ? '最小化' : window.isFocused ? '已聚焦' : '后台运行'}</span>
        </div>
        <div class="window-actions">
          ${!isCurrent ? `<button class="btn action-btn" onclick="focusWindow('${window.id}')">聚焦</button>` : ''}
          <button class="btn action-btn" onclick="minimizeWindow('${window.id}')">最小化</button>
          ${!isCurrent ? `<button class="btn action-btn danger" onclick="closeWindow('${window.id}')">关闭</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// 窗口控制函数
function focusWindow(id) {
  window.electronAPI.activateWindow(id);
}

function minimizeWindow(id) {
  window.electronAPI.minimizeWindow(id);
}

function restoreWindow(id) {
  window.electronAPI.restoreWindow(id);
}

function closeWindow(id) {
  window.electronAPI.closeWindow(id);
}

function minimizeAllWindows() {
  window.electronAPI.getWindowList().then(windows => {
    windows.forEach(win => {
      if (win.id !== currentWindowId) {
        minimizeWindow(win.id);
      }
    });
  });
}

function restoreAllWindows() {
  window.electronAPI.getWindowList().then(windows => {
    windows.forEach(win => {
      restoreWindow(win.id);
    });
  });
}

function closeAllWindows() {
  window.electronAPI.getWindowList().then(windows => {
    windows.forEach(win => {
      if (win.id !== currentWindowId) {
        closeWindow(win.id);
      }
    });
  });
}

function sendBroadcastMessage() {
  const messageInput = document.getElementById('broadcastMessage');
  const message = messageInput.value.trim();
  
  if (message) {
    window.electronAPI.broadcastMessage(currentWindowId, message);
    messageInput.value = '';
    showNotification(`广播已发送: ${message}`);
  }
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('fade-out');
    setTimeout(() => notification.remove(), 500);
  }, 3000);
}

// 暴露函数给全局作用域
window.focusWindow = focusWindow;
window.minimizeWindow = minimizeWindow;
window.restoreWindow = restoreWindow;
window.closeWindow = closeWindow;

// 注册新用户
async function registerUser(username = 'user', email="123@ee.cc", password="123") {
  try {
    const params = {
      username: 'user', email: '123@ee.cc', password: '123456',
    }
    const userId = await window.electronAPI.db.createUser(params)
    console.log('用户创建成功，ID:', userId)
    return userId
  } catch (error) {
    console.error('用户创建失败:', error)
    throw error
  }
}
async function getUserList() {
  try {
    const userList = await window.electronAPI.db.getUserList()
    console.log('用户获取成功:', userList)
    return userList
  } catch (error) {
    console.error('用户获取失败:', error)
    throw error
  }
}


// 用户登录
async function loginUser(username, password) {
  try {
    const user = await window.electronAPI.db.getUserByUsername(username)
    if (!user) {
      throw new Error('用户不存在')
    }
    
    const isValid = await window.electronAPI.db.verifyPassword(password, user.password_hash)
    if (!isValid) {
      throw new Error('密码错误')
    }
    
    return user
  } catch (error) {
    console.error('登录失败:', error)
    throw error
  }
}

// 创建新文档
async function createDocument(title, content, userId) {
  try {
    const docId = await window.electronAPI.db.createDocument(title, content, userId)
    console.log('文档创建成功，ID:', docId)
    return docId
  } catch (error) {
    console.error('文档创建失败:', error)
    throw error
  }
}