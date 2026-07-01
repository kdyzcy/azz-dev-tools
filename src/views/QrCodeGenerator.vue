<template>
  <div class="qr-code-generator">
    <div class="tool-header">
      <div class="header-top">
        <div class="header-icon">📱</div>
        <div class="header-info">
          <h2>URL 转二维码</h2>
          <p class="tool-desc">将 URL 转换为二维码图片，支持下载和复制</p>
        </div>
      </div>
    </div>

    <div class="section input-section">
      <div class="card-header">
        <div class="card-icon">🔗</div>
        <h3>输入 URL</h3>
      </div>
      <div class="card-body">
        <div class="input-row">
          <input
            v-model="urlInput"
            type="text"
            class="url-input"
            placeholder="https://example.com"
            @keyup.enter="handleGenerate"
          />
          <button
            class="btn btn-primary"
            @click="handleGenerate"
            :disabled="isLoading"
          >
            {{ isLoading ? '生成中...' : '生成二维码' }}
          </button>
        </div>
        <div v-if="result && !result.isValid" class="error-message">
          {{ result.error }}
        </div>
      </div>
    </div>

    <div v-if="qrCodeDataUrl" class="section result-section">
      <div class="card-header">
        <div class="card-icon">📷</div>
        <h3>生成结果</h3>
      </div>
      <div class="card-body">
        <div class="qr-code-display">
          <div class="qr-code-container">
            <img :src="qrCodeDataUrl" alt="QR Code" class="qr-code-image" />
          </div>
          <div class="qr-code-info">
            <p class="info-text">二维码已生成，可扫描或保存</p>
            <div class="action-buttons">
              <button class="btn btn-primary" @click="handleDownload">
                下载二维码
              </button>
              <button class="btn btn-primary" @click="handleCopy">
                复制到剪贴板
              </button>
              <button class="btn btn-primary" @click="handleClear">
                清除
              </button>
            </div>
            <div v-if="copySuccess" class="copy-success">
              ✓ 已复制到剪贴板
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!qrCodeDataUrl && !isLoading" class="section tips-section">
      <div class="card-header">
        <div class="card-icon">💡</div>
        <h3>使用说明</h3>
      </div>
      <div class="card-body">
        <ul class="tips-list">
          <li>输入完整的 URL（包括 http:// 或 https://）</li>
          <li>生成的二维码可以下载为 PNG 图片</li>
          <li>也可以直接复制到剪贴板粘贴使用</li>
          <li>二维码在手机扫描后可直接打开对应的网页</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useQrCode } from '@/composables/useQrCode'
import type { QrCodeResult } from '@/types'

const {
  qrCodeDataUrl,
  isLoading,
  generateQrCode,
  clearQrCode,
  downloadQrCode,
  copyQrCodeToClipboard
} = useQrCode()

const urlInput = ref('')
const result = ref<QrCodeResult | null>(null)
const copySuccess = ref(false)

async function handleGenerate() {
  result.value = await generateQrCode(urlInput.value)
  copySuccess.value = false
}

function handleDownload() {
  downloadQrCode('qrcode.png')
}

async function handleCopy() {
  const success = await copyQrCodeToClipboard()
  if (success) {
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  }
}

function handleClear() {
  clearQrCode()
  result.value = null
  copySuccess.value = false
}
</script>

<style scoped>
.qr-code-generator {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  max-width: 720px;
}

.tool-header {
  flex-shrink: 0;
  background: var(--color-surface);
  border-radius: var(--radius);
  padding: var(--spacing-md) var(--spacing-lg);
  border: 1px solid var(--color-border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.header-top {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.header-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #36d1dc, #5b86e5);
  color: #fff;
  border-radius: 10px;
  font-size: 24px;
  flex-shrink: 0;
}

.header-info {
  flex: 1;
}

.tool-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 2px;
  color: var(--color-text);
}

.tool-desc {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.section {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}

.card-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: 6px;
  font-size: 16px;
}

.card-header h3 {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text);
}

.card-body {
  padding: var(--spacing-lg);
}

.input-row {
  display: flex;
  gap: var(--spacing-sm);
}

.url-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: var(--font-size-base);
  outline: none;
  transition: border-color 0.15s;
}

.url-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.btn {
  padding: var(--spacing-sm) var(--spacing-lg);
  border: none;
  border-radius: var(--radius);
  font-size: var(--font-size-base);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.15s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--color-primary);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-primary);
}

.error-message {
  margin-top: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-danger-light);
  border: 1px solid #fbc4c4;
  border-radius: var(--radius);
  color: var(--color-danger);
  font-size: var(--font-size-sm);
}

.qr-code-display {
  display: flex;
  gap: var(--spacing-xl);
  align-items: flex-start;
}

.qr-code-container {
  flex-shrink: 0;
  width: 200px;
  height: 200px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}

.qr-code-image {
  max-width: 100%;
  max-height: 100%;
  display: block;
}

.qr-code-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.info-text {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  margin: 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.copy-success {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-success-light);
  border: 1px solid #c2e7b0;
  border-radius: var(--radius);
  color: var(--color-success);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.tips-section .card-body {
  padding: var(--spacing-lg);
}

.tips-list {
  margin: 0;
  padding-left: var(--spacing-lg);
  list-style: disc;
}

.tips-list li {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  margin-bottom: var(--spacing-xs);
}

.tips-list li:last-child {
  margin-bottom: 0;
}
</style>
