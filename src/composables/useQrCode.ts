import { ref } from 'vue'
import QRCode from 'qrcode'
import type { QrCodeResult } from '@/types'

export function useQrCode() {
  const qrCodeDataUrl = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function generateQrCode(url: string): Promise<QrCodeResult> {
    if (!url.trim()) {
      return { dataUrl: null, isValid: false, error: '请输入 URL' }
    }

    // 基本的URL验证
    try {
      new URL(url)
    } catch {
      return { dataUrl: null, isValid: false, error: '请输入有效的 URL（包含 http:// 或 https://）' }
    }

    isLoading.value = true
    error.value = null

    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })

      qrCodeDataUrl.value = dataUrl
      return { dataUrl, isValid: true, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成二维码失败'
      error.value = errorMessage
      return { dataUrl: null, isValid: false, error: errorMessage }
    } finally {
      isLoading.value = false
    }
  }

  function clearQrCode() {
    qrCodeDataUrl.value = null
    error.value = null
  }

  function downloadQrCode(filename: string = 'qrcode.png') {
    if (!qrCodeDataUrl.value) return

    const link = document.createElement('a')
    link.href = qrCodeDataUrl.value
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  async function copyQrCodeToClipboard(): Promise<boolean> {
    if (!qrCodeDataUrl.value) return false

    try {
      // 将 data URL 转换为 Blob
      const response = await fetch(qrCodeDataUrl.value)
      const blob = await response.blob()

      // 复制到剪贴板
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ])

      return true
    } catch (err) {
      console.error('Failed to copy QR code:', err)
      return false
    }
  }

  return {
    qrCodeDataUrl,
    isLoading,
    error,
    generateQrCode,
    clearQrCode,
    downloadQrCode,
    copyQrCodeToClipboard
  }
}
