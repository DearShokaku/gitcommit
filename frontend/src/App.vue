<template>
  <div class="container">
    <div class="tabs">
      <div class="tab" :class="{ active: activeTab === 'generator' }" @click="activeTab = 'generator'">
        提交生成器
      </div>
      <div class="tab" :class="{ active: activeTab === 'templates' }" @click="activeTab = 'templates'">
        模板管理
      </div>
    </div>

    <div v-show="activeTab === 'generator'">
      <div class="card">
        <div class="card-header">
          <span>📝 提交信息</span>
          <template v-if="selectedTemplate">
            <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">
              (模板: {{ selectedTemplate.name }})
            </span>
            <button class="btn btn-secondary btn-small" @click="clearForm">清除</button>
          </template>
        </div>

        <div class="form-group">
          <label class="form-label">提交类型</label>
          <div class="type-grid">
            <button
              v-for="type in commitTypes"
              :key="type.value"
              class="type-button"
              :class="{ active: formData.type === type.value }"
              @click="formData.type = type.value"
            >
              <span class="type-button-label">{{ type.value }}</span>
              <span class="type-button-desc">{{ type.description }}</span>
            </button>
          </div>
        </div>

        <div class="row">
          <div class="form-group">
            <label class="form-label">影响范围 (Scope)</label>
            <input
              type="text"
              class="form-input"
              v-model="formData.scope"
              placeholder="例如: auth, dashboard, api"
            />
            <p class="hint">标识提交影响的模块或组件</p>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">简短描述 (Subject)</label>
          <input
            type="text"
            class="form-input"
            v-model="formData.subject"
            placeholder="例如: 添加用户登录功能"
          />
          <p class="hint">一句话概括本次提交的内容（必填）</p>
        </div>

        <div class="form-group">
          <label class="form-label">详细说明 (Body)</label>
          <textarea
            class="form-input form-textarea"
            v-model="formData.body"
            placeholder="详细描述本次修改的内容、原因和方法..."
            rows="4"
          ></textarea>
          <p class="hint">可以省略，用于详细说明</p>
        </div>

        <div class="form-group">
          <label class="form-label">页脚备注 (Footer)</label>
          <textarea
            class="form-input form-textarea"
            v-model="formData.footer"
            placeholder="关闭的问题、破坏性变更说明等..."
            rows="2"
          ></textarea>
          <p class="hint">例如: Closes #123</p>
        </div>

        <div class="breaking-section">
          <label class="checkbox">
            <input type="checkbox" v-model="formData.isBreaking" />
            <span class="checkbox-label">破坏性变更 (Breaking Change)</span>
          </label>
          <span style="font-size: 12px; color: var(--text-muted);">
            ⚠️ 表示这次提交包含不兼容的API变更
          </span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span>👁️ 预览</span>
        </div>

        <div class="form-group">
          <label class="form-label">提交信息</label>
          <div class="preview-box">{{ previewMessage }}</div>
        </div>

        <div class="form-group">
          <label class="form-label">Git 命令</label>
          <div class="preview-box preview-command">{{ gitCommand }}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span>⚡ 操作</span>
        </div>

        <div class="btn-group">
          <button
            class="btn btn-primary"
            :disabled="!canGenerate"
            @click="copyToClipboard"
          >
            复制 Git 命令
          </button>
          <button
            class="btn btn-success"
            :disabled="!canGenerate"
            @click="copyMessageToClipboard"
          >
            复制提交信息
          </button>
          <button
            class="btn btn-secondary"
            :disabled="!canGenerate"
            @click="showSaveTemplate = true"
          >
            保存为模板
          </button>
        </div>
      </div>

      <div v-if="showSaveTemplate" class="card">
        <div class="card-header">
          <span>💾 保存模板</span>
        </div>

        <div class="form-group">
          <label class="form-label">模板名称</label>
          <input
            type="text"
            class="form-input"
            v-model="newTemplate.name"
            placeholder="例如: 功能开发模板"
          />
        </div>

        <div class="form-group">
          <label class="form-label">模板描述</label>
          <input
            type="text"
            class="form-input"
            v-model="newTemplate.description"
            placeholder="例如: 用于常规功能开发的提交模板"
          />
        </div>

        <div class="btn-group">
          <button
            class="btn btn-primary"
            :disabled="!newTemplate.name"
            @click="saveTemplate"
          >
            保存
          </button>
          <button class="btn btn-secondary" @click="showSaveTemplate = false">
            取消
          </button>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'templates'">
      <div class="card">
        <div class="flex-between">
          <div class="card-header" style="margin-bottom: 0;">
            <span>📋 已保存的模板</span>
          </div>
          <button class="btn btn-secondary btn-small" @click="loadTemplates">
            刷新
          </button>
        </div>

        <div v-if="templates.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <h3 style="margin-bottom: 8px;">暂无模板</h3>
          <p>在生成器中创建提交信息后，可以保存为模板</p>
        </div>

        <div v-else>
          <div
            v-for="template in templates"
            :key="template.id"
            class="template-card"
          >
            <div class="template-header">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span class="template-name">{{ template.name }}</span>
                <span class="template-badge">{{ template.type }}</span>
                <template v-if="template.scope">
                  <span style="font-size: 12px; color: var(--text-muted);">
                    ({{ template.scope }})
                  </span>
                </template>
              </div>
            </div>

            <div v-if="template.description" class="template-desc">
              {{ template.description }}
            </div>

            <div class="template-desc" style="color: var(--text-color);">
              <strong>描述:</strong> {{ template.subject || '(无)' }}
            </div>

            <div class="template-actions">
              <button class="btn btn-primary btn-small" @click="useTemplate(template)">
                使用
              </button>
              <button
                class="btn btn-danger btn-small"
                @click="deleteTemplate(template.id)"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const activeTab = ref('generator')
const showSaveTemplate = ref(false)

const commitTypes = ref([
  { value: 'feat', label: 'feat', description: '新功能' },
  { value: 'fix', label: 'fix', description: '修复Bug' },
  { value: 'docs', label: 'docs', description: '文档更新' },
  { value: 'style', label: 'style', description: '代码格式' },
  { value: 'refactor', label: 'refactor', description: '代码重构' },
  { value: 'perf', label: 'perf', description: '性能优化' },
  { value: 'test', label: 'test', description: '测试相关' },
  { value: 'chore', label: 'chore', description: '构建/工具' },
  { value: 'revert', label: 'revert', description: '回滚代码' },
  { value: 'build', label: 'build', description: '构建系统' },
  { value: 'ci', label: 'ci', description: 'CI配置' },
])

const formData = ref({
  type: 'feat',
  scope: '',
  subject: '',
  body: '',
  footer: '',
  isBreaking: false,
})

const selectedTemplate = ref(null)
const templates = ref([])

const newTemplate = ref({
  name: '',
  description: '',
})

const canGenerate = computed(() => {
  return formData.value.subject.trim() !== ''
})

const previewMessage = computed(() => {
  if (!formData.value.subject) {
    return '填写简短描述后，这里将显示预览...'
  }

  let result = formData.value.type

  if (formData.value.isBreaking) {
    result += `(!${formData.value.scope || ''})`
  } else if (formData.value.scope) {
    result += `(${formData.value.scope})`
  }

  result += `: ${formData.value.subject}`

  if (formData.value.body) {
    result += `\n\n${formData.value.body}`
  }

  if (formData.value.footer) {
    result += `\n\n${formData.value.footer}`
  }

  if (formData.value.isBreaking) {
    if (!result.includes('BREAKING CHANGE:')) {
      if (formData.value.footer) {
        result += `\n\nBREAKING CHANGE: ${formData.value.footer}`
      } else {
        result += `\n\nBREAKING CHANGE: ${formData.value.subject}`
      }
    }
  }

  return result
})

const gitCommand = computed(() => {
  if (!formData.value.subject) {
    return 'git commit -m "..."'
  }

  const escapedMessage = previewMessage.value
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')

  return `git commit -m "${escapedMessage}"`
})

const loadCommitTypes = async () => {
  try {
    if (window.go && window.go.main && window.go.main.App) {
      const types = await window.go.main.App.GetCommitTypes()
      if (types && types.length > 0) {
        commitTypes.value = types
      }
    }
  } catch (e) {
    console.log('Using fallback commit types')
  }
}

const loadTemplates = async () => {
  try {
    if (window.go && window.go.main && window.go.main.App) {
      const result = await window.go.main.App.GetTemplates()
      templates.value = result || []
    }
  } catch (e) {
    console.log('Error loading templates:', e)
  }
}

const copyToClipboard = async () => {
  try {
    if (window.go && window.go.main && window.go.main.App) {
      await window.go.main.App.CopyToClipboard(gitCommand.value)
      showNotification('Git 命令已复制到剪贴板!')
    } else {
      await navigator.clipboard.writeText(gitCommand.value)
      showNotification('Git 命令已复制到剪贴板!')
    }
  } catch (e) {
    console.log('Copy error:', e)
    showNotification('复制失败: ' + e.message)
  }
}

const copyMessageToClipboard = async () => {
  try {
    if (window.go && window.go.main && window.go.main.App) {
      await window.go.main.App.CopyToClipboard(previewMessage.value)
      showNotification('提交信息已复制到剪贴板!')
    } else {
      await navigator.clipboard.writeText(previewMessage.value)
      showNotification('提交信息已复制到剪贴板!')
    }
  } catch (e) {
    console.log('Copy error:', e)
    showNotification('复制失败: ' + e.message)
  }
}

const showNotification = (message) => {
  const notification = document.createElement('div')
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--success-color);
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    box-shadow: var(--shadow);
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `
  notification.textContent = message
  document.body.appendChild(notification)

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease'
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, 2000)
}

const saveTemplate = async () => {
  const template = {
    id: selectedTemplate.value?.id || `template_${Date.now()}`,
    name: newTemplate.value.name,
    description: newTemplate.value.description,
    type: formData.value.type,
    scope: formData.value.scope,
    subject: formData.value.subject,
    body: formData.value.body,
    footer: formData.value.footer,
    isBreaking: formData.value.isBreaking,
  }

  try {
    if (window.go && window.go.main && window.go.main.App) {
      await window.go.main.App.SaveTemplate(template)
      showNotification('模板保存成功!')
      loadTemplates()
      showSaveTemplate.value = false
      newTemplate.value = { name: '', description: '' }
    }
  } catch (e) {
    console.log('Save template error:', e)
    showNotification('保存失败: ' + e.message)
  }
}

const useTemplate = (template) => {
  selectedTemplate.value = template
  formData.value = {
    type: template.type,
    scope: template.scope || '',
    subject: template.subject || '',
    body: template.body || '',
    footer: template.footer || '',
    isBreaking: template.isBreaking || false,
  }
  activeTab.value = 'generator'
}

const deleteTemplate = async (id) => {
  if (!confirm('确定要删除这个模板吗?')) return

  try {
    if (window.go && window.go.main && window.go.main.App) {
      await window.go.main.App.DeleteTemplate(id)
      showNotification('模板已删除')
      loadTemplates()
    }
  } catch (e) {
    console.log('Delete template error:', e)
    showNotification('删除失败: ' + e.message)
  }
}

const clearForm = () => {
  selectedTemplate.value = null
  formData.value = {
    type: 'feat',
    scope: '',
    subject: '',
    body: '',
    footer: '',
    isBreaking: false,
  }
}

onMounted(() => {
  loadCommitTypes()
  loadTemplates()
})

const style = document.createElement('style')
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`
document.head.appendChild(style)
</script>
