const pet = document.getElementById('pet')
let isDragging = false
let offsetX, offsetY

// 拖拽功能
pet.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return // 只响应左键
  isDragging = true
  offsetX = e.clientX - pet.getBoundingClientRect().left
  offsetY = e.clientY - pet.getBoundingClientRect().top
})

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return
  
  const x = e.clientX - offsetX
  const y = e.clientY - offsetY
  
  pet.style.position = 'fixed'
  pet.style.left = `${x}px`
  pet.style.top = `${y}px`
})

window.addEventListener('mouseup', () => {
  isDragging = false
})

// 精灵动画逻辑
let state = 'idle'
let lastActionTime = Date.now()

function updatePetState() {
  const now = Date.now()
  const elapsed = now - lastActionTime
  
  if (state === 'idle' && elapsed > 5000) {
    // 每5秒随机切换状态
    const actions = ['walk', 'sleep', 'eat', 'dance']
    state = actions[Math.floor(Math.random() * actions.length)]
    pet.src = `./assets/images/pet-${state}.gif`
    lastActionTime = now
  } else if (state !== 'idle' && elapsed > 3000) {
    // 动作持续3秒后返回空闲状态
    state = 'idle'
    pet.src = `./assets/images/pet-${state}.gif`
    lastActionTime = now
  }
  
  // 移动逻辑
  if (state === 'walk') {
    const rect = pet.getBoundingClientRect()
    const direction = Math.random() > 0.5 ? 1 : -1
    const newX = rect.left + direction * 5
    
    if (newX > 0 && newX < window.innerWidth - rect.width) {
      pet.style.left = `${newX}px`
    }
  }
  
  requestAnimationFrame(updatePetState)
}

updatePetState()

// 点击交互
pet.addEventListener('click', () => {
  state = 'happy'
  pet.src = './assets/images/pet-happy.gif'
  setTimeout(() => {
    state = 'idle'
    pet.src = './assets/images/pet-idle.gif'
  }, 2000)
})