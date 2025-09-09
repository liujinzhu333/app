<template>
  <div class="code-editor-container" :class="{'preview-hidden': !showPreview}">
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="language-selector">
          <label for="language-select"><i class="fas fa-code"></i> 语言:</label>
          <select id="language-select" v-model="selectedLanguage">
            <option v-for="lang in languages" :key="lang.value" :value="lang.value">
              {{ lang.name }}
            </option>
          </select>
        </div>
        
        <button class="btn toggle-preview" @click="togglePreview">
          <i class="fas" :class="showPreview ? 'fa-eye-slash' : 'fa-eye'"></i>
          {{ showPreview ? '隐藏预览' : '显示预览' }}
        </button>
      </div>
      
      <div class="toolbar-right">
        <button class="btn copy" @click="copyCode">
          <i class="fas fa-copy"></i> 复制代码
        </button>
        <button class="btn reset" @click="resetCode">
          <i class="fas fa-redo"></i> 重置
        </button>
      </div>
    </div>
    
    <div class="editor-wrapper">
      <div class="split-view">
        <div class="editor-container" :style="{ width: showPreview ? editorWidth + '%' : '100%' }">
          <div class="line-numbers">
            <div v-for="n in lineCount" :key="n">{{ n }}</div>
          </div>
          <div class="editor-content">
            <textarea 
              class="editor" 
              v-model="code" 
              spellcheck="false"
              placeholder="在此输入代码..."
              ref="editor"
            ></textarea>
          </div>
        </div>
        
        <div class="splitter" @mousedown="startResize" v-if="showPreview">
          <i class="fas fa-grip-lines-vertical"></i>
        </div>
        
        <div class="preview-container" :style="{ width: showPreview ? (100 - editorWidth) + '%' : '0' }" v-if="showPreview">
          <pre class="preview"><code :class="'language-' + selectedLanguage" v-html="highlightedCode"></code></pre>
        </div>
      </div>
    </div>
    
    <div class="notification" :class="{ show: showNotification }">
      <i class="fas fa-check-circle"></i>
      <span>代码已复制到剪贴板！</span>
    </div>
    
    <div class="footer">
      <p>多语言代码编辑器组件 | 支持编辑、复制和语法高亮 | 预览窗口: {{ showPreview ? '显示' : '隐藏' }} | {{ currentLanguageName }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import Prism from 'prismjs';
import { languages, defaultCode } from './languages';

// 导入Prism语言支持
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-php';
import 'prismjs/components/prism-ruby';
import 'prismjs/components/prism-swift';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';

// 响应式状态
const selectedLanguage = ref<string>('javascript');
const code = ref<string>('');
const showNotification = ref<boolean>(false);
const showPreview = ref<boolean>(true);
const editorWidth = ref<number>(50);
const editor = ref<HTMLTextAreaElement | null>(null);

// 计算属性
const lineCount = computed<number>(() => {
  return code.value ? code.value.split('\n').length : 1;
});

const highlightedCode = computed<string>(() => {
  if (!code.value) return '';
  
  try {
    return Prism.highlight(
      code.value, 
      Prism.languages[selectedLanguage.value], 
      selectedLanguage.value
    );
  } catch (e) {
    console.error('语法高亮错误:', e);
    return code.value;
  }
});

const currentLanguageName = computed<string>(() => {
  const lang = languages.find(l => l.value === selectedLanguage.value);
  return lang ? lang.name : '未知语言';
});

// 初始化代码
code.value = defaultCode[selectedLanguage.value];

// 监听语言变化
watch(selectedLanguage, (newLang: string) => {
  code.value = defaultCode[newLang] || '';
});

// 复制代码到剪贴板
const copyCode = (): void => {
  navigator.clipboard.writeText(code.value)
    .then(() => {
      showNotification.value = true;
      setTimeout(() => {
        showNotification.value = false;
      }, 2000);
    })
    .catch(err => {
      console.error('复制失败:', err);
    });
};

// 重置代码
const resetCode = (): void => {
  code.value = defaultCode[selectedLanguage.value] || '';
};

// 切换预览显示
const togglePreview = (): void => {
  showPreview.value = !showPreview.value;
  if (showPreview.value) {
    editorWidth.value = 50;
  }
};

// 分割视图调整
const startResize = (e: MouseEvent): void => {
  e.preventDefault();
  const startX = e.clientX;
  const startWidth = editorWidth.value;
  
  const doResize = (moveEvent: MouseEvent): void => {
    const dx = moveEvent.clientX - startX;
    const container = document.querySelector('.editor-wrapper');
    const containerWidth = container ? container.clientWidth : 0;
    const newWidth = Math.max(20, Math.min(80, startWidth + (dx / containerWidth) * 100));
    editorWidth.value = newWidth;
  };
  
  const stopResize = (): void => {
    document.removeEventListener('mousemove', doResize);
    document.removeEventListener('mouseup', stopResize);
  };
  
  document.addEventListener('mousemove', doResize);
  document.addEventListener('mouseup', stopResize);
};

// 初始化时设置编辑器高度
onMounted(() => {
  if (editor.value) {
    editor.value.style.height = '100%';
  }
});
</script>

<style lang="css" scoped>
.code-editor-container {
  display: flex;
  flex-direction: column;
  height: 600px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #2c3e50;
  color: white;
  border-bottom: 1px solid #34495e;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.toolbar-right {
  display: flex;
  gap: 12px;
}

.language-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.language-selector label {
  font-weight: 600;
}

.language-selector select {
  background: #34495e;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  outline: none;
  transition: all 0.3s;
  
  &:hover {
    background: #3d566e;
  }
}

.btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  }
  
  &.copy {
    background: #2ecc71;
  }
  
  &.reset {
    background: #e74c3c;
  }
  
  &.toggle-preview {
    background: #9b59b6;
  }
}

.editor-wrapper {
  flex: 1;
  display: flex;
  position: relative;
  overflow: hidden;
  background: #011627;
}

.editor-container {
  height: 100%;
  width: 100%;
  display: flex;
}

.line-numbers {
  width: 40px;
  padding: 20px 5px;
  text-align: right;
  background: #0d1b2a;
  color: #4a5568;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 16px;
  line-height: 1.5;
  overflow: hidden;
  user-select: none;
}

.editor-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.editor {
  flex: 1;
  padding: 20px;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 16px;
  line-height: 1.5;
  tab-size: 4;
  border: none;
  outline: none;
  resize: none;
  background: #011627;
  color: #d6deeb;
  overflow: auto;
  
  &:focus {
    outline: none;
  }
}

.preview {
  height: 100%;
  padding: 20px;
  overflow: auto;
  background: #011627;
  color: #d6deeb;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 16px;
  line-height: 1.5;
  white-space: pre-wrap;
  
  code {
    display: block;
  }
}

.split-view {
  display: flex;
  height: 100%;
  width: 100%;
}

.preview-container {
  height: 100%;
}

.split-view .editor-container {
  border-right: 2px solid #34495e;
}

.splitter {
  width: 10px;
  background: #34495e;
  cursor: col-resize;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  position: relative;
  z-index: 10;
  
  &:hover {
    background: #3d566e;
  }
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #2ecc71;
  color: white;
  padding: 15px 25px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  gap: 10px;
  transform: translateX(120%);
  transition: transform 0.4s ease;
  z-index: 1000;
  
  &.show {
    transform: translateX(0);
  }
}

.footer {
  text-align: center;
  padding: 20px;
  background: #2c3e50;
  color: #ecf0f1;
  font-size: 0.9rem;
}

.preview-hidden {
  .preview-container {
    display: none;
  }
  
  .splitter {
    display: none;
  }
  
  .editor-container {
    width: 100% !important;
    border-right: none;
  }
}

@media (max-width: 768px) {
  .code-editor-container {
    height: auto;
    min-height: 500px;
  }
  
  .split-view {
    flex-direction: column;
  }
  
  .split-view .editor-container {
    border-right: none;
    border-bottom: 2px solid #34495e;
    height: 50%;
  }
  
  .splitter {
    width: 100%;
    height: 10px;
    cursor: row-resize;
  }
  
  .preview-container {
    height: 50%;
  }
  
  .toolbar {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .toolbar-left, .toolbar-right {
    width: 100%;
    justify-content: center;
  }
  
  .line-numbers {
    padding: 20px 3px;
    width: 30px;
  }
}
</style>