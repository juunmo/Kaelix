// utils/util.js

/**
 * 格式化数字，保留指定小数位
 */
const formatNumber = (num, decimals = 2) => {
  if (typeof num !== 'number' || isNaN(num)) return '0'
  return num.toFixed(decimals)
}

/**
 * 格式化时间（秒转换为可读格式）
 */
const formatTime = (seconds) => {
  if (seconds < 60) {
    return `${seconds.toFixed(2)} 秒`
  } else {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes} 分 ${remainingSeconds.toFixed(2)} 秒`
  }
}

/**
 * 科学计数法格式化
 */
const formatExponential = (num, decimals = 3) => {
  if (typeof num !== 'number' || isNaN(num)) return '0'
  return num.toExponential(decimals)
}

/**
 * 验证数字输入
 */
const validateNumber = (value, min = -Infinity, max = Infinity) => {
  const num = parseFloat(value)
  if (isNaN(num)) return false
  if (num < min || num > max) return false
  return true
}

/**
 * 查找最接近的标准值（向上取值）
 */
const findClosestStandard = (value, standards) => {
  if (!Array.isArray(standards) || standards.length === 0) return value
  
  // 如果值小于最小标准值，返回最小标准值
  if (value <= standards[0]) return standards[0]
  
  // 如果值大于最大标准值，返回最大标准值
  if (value >= standards[standards.length - 1]) return standards[standards.length - 1]
  
  // 查找最接近的标准值（向上取值）
  for (let i = 0; i < standards.length; i++) {
    if (standards[i] >= value) {
      return standards[i]
    }
  }
  
  return standards[standards.length - 1]
}

/**
 * 显示加载提示
 */
const showLoading = (title = '计算中...') => {
  wx.showLoading({
    title,
    mask: true
  })
}

/**
 * 隐藏加载提示
 */
const hideLoading = () => {
  wx.hideLoading()
}

/**
 * 显示提示信息
 */
const showToast = (title, icon = 'none', duration = 2000) => {
  wx.showToast({
    title,
    icon,
    duration
  })
}

module.exports = {
  formatNumber,
  formatTime,
  formatExponential,
  validateNumber,
  findClosestStandard,
  showLoading,
  hideLoading,
  showToast
}
