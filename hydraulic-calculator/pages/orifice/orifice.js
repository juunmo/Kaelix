// pages/orifice/orifice.js
Page({
  data: {
    tabs: [
      { key: 'long', name: '短孔计算' },
      { key: 'thin', name: '薄壁小孔' }
    ],
    currentTab: 'long',
    
    // 短孔计算表单
    longForm: {
      deltaP: '',
      diameter: '',
      length: '',
      density: '850',
      cq: '0.82'
    },
    longResult: null,
    
    // 薄壁小孔计算表单
    thinForm: {
      deltaP: '',
      diameter: '',
      length: '',
      density: '850',
      cd: '0.61'
    },
    thinResult: null
  },

  onLoad(options) {
    if (options.tab) {
      this.setData({ currentTab: options.tab })
    }
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
  },

  // 输入处理
  onLongInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`longForm.${field}`]: e.detail.value })
  },

  onThinInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`thinForm.${field}`]: e.detail.value })
  },

  // 短孔流量计算
  calculateLongOrifice() {
    const { deltaP, diameter, length, density, cq } = this.data.longForm
    const dp = parseFloat(deltaP)
    const d = parseFloat(diameter)
    const l = parseFloat(length)
    const rho = parseFloat(density) || 850
    const Cq = parseFloat(cq) || 0.82

    if (isNaN(dp) || isNaN(d) || isNaN(rho) || isNaN(Cq)) {
      wx.showToast({ title: '请填写压差、孔径、密度和系数', icon: 'none' })
      return
    }

    // 单位转换
    const deltaP_Pa = dp * 1e6 // MPa -> Pa
    const dM = d / 1000 // mm -> m
    const lM = isNaN(l) ? NaN : l / 1000

    // 孔口面积
    const area = Math.PI * Math.pow(dM, 2) / 4

    // 流量计算：Q = Cq × A × √(2Δp/ρ)
    const flow = Cq * area * Math.sqrt((2 * deltaP_Pa) / rho)
    const flowLMin = flow * 60000

    // l/d 比值判断
    let ratioInfo = { text: '', status: '' }
    if (!isNaN(lM) && dM > 0) {
      const ratio = lM / dM
      if (ratio >= 2 && ratio <= 3) {
        ratioInfo = { text: `l/d=${ratio.toFixed(2)}，在推荐范围 2~3 内`, status: 'success' }
      } else if (ratio < 2) {
        ratioInfo = { text: `l/d=${ratio.toFixed(2)}，低于推荐范围 2~3`, status: 'warning' }
      } else {
        ratioInfo = { text: `l/d=${ratio.toFixed(2)}，超出推荐范围 2~3`, status: 'danger' }
      }
    }

    this.setData({
      longResult: {
        area: area.toExponential(3),
        flow: flow.toExponential(3),
        flowLMin: flowLMin.toFixed(2),
        ratioInfo
      }
    })
  },

  // 薄壁小孔计算
  calculateThinOrifice() {
    const { deltaP, diameter, length, density, cd } = this.data.thinForm
    const dp = parseFloat(deltaP)
    const d = parseFloat(diameter)
    const l = parseFloat(length)
    const rho = parseFloat(density) || 850
    const Cd = parseFloat(cd) || 0.61

    if (isNaN(dp) || isNaN(d) || isNaN(rho) || isNaN(Cd)) {
      wx.showToast({ title: '请填写压差、孔径、密度和系数', icon: 'none' })
      return
    }

    // 单位转换
    const deltaP_Pa = dp * 1e6 // MPa -> Pa
    const dM = d / 1000 // mm -> m
    const lM = isNaN(l) ? NaN : l / 1000

    // 孔口面积
    const area = Math.PI * Math.pow(dM, 2) / 4

    // 流量计算：Q = Cd × A × √(2Δp/ρ)
    const flow = Cd * area * Math.sqrt((2 * deltaP_Pa) / rho)
    const flowLMin = flow * 60000

    // 薄壁条件判断
    let ratioInfo = { text: '', status: '' }
    if (!isNaN(lM) && dM > 0) {
      const ratio = lM / dM
      if (ratio <= 0.5) {
        ratioInfo = { text: `l/d=${ratio.toFixed(2)} ≤ 0.5，薄壁条件满足`, status: 'success' }
      } else {
        ratioInfo = { text: `l/d=${ratio.toFixed(2)} > 0.5，薄壁条件不满足`, status: 'danger' }
      }
    }

    this.setData({
      thinResult: {
        area: area.toExponential(3),
        flow: flow.toExponential(3),
        flowLMin: flowLMin.toFixed(2),
        ratioInfo
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '液压计算器 - 节流孔计算',
      path: '/pages/orifice/orifice'
    }
  }
})
