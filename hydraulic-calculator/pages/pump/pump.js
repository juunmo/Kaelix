// pages/pump/pump.js
Page({
  data: {
    currentTab: 'power',
    
    // 油泵电机功率计算
    powerForm: {
      pressure: '',
      flow: '',
      efficiency: '0.85'
    },
    powerResult: null,
    
    // 油泵输入扭矩计算
    torqueForm: {
      displacement: '',
      pressureDiff: '',
      mechEfficiency: '0.9'
    },
    torqueResult: null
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
  onPowerInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`powerForm.${field}`]: e.detail.value
    })
  },

  onTorqueInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`torqueForm.${field}`]: e.detail.value
    })
  },

  // 油泵电机功率计算
  calculatePower() {
    const { pressure, flow, efficiency } = this.data.powerForm
    const p = parseFloat(pressure)
    const q = parseFloat(flow)
    const eta = parseFloat(efficiency)

    if (isNaN(p) || isNaN(q) || isNaN(eta)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (eta <= 0 || eta > 1) {
      wx.showToast({ title: '总效率值必须在0到1之间', icon: 'none' })
      return
    }

    // 功率计算公式：P(kW) = (p × Q) / (60 × η)
    const power = (p * q) / (60 * eta)

    this.setData({
      powerResult: {
        power: power.toFixed(2)
      }
    })
  },

  // 油泵输入扭矩计算
  calculateTorque() {
    const { displacement, pressureDiff, mechEfficiency } = this.data.torqueForm
    const v = parseFloat(displacement)
    const dp = parseFloat(pressureDiff)
    const etaM = parseFloat(mechEfficiency)

    if (isNaN(v) || isNaN(dp) || isNaN(etaM)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (v <= 0 || dp <= 0) {
      wx.showToast({ title: '排量和压差必须大于0', icon: 'none' })
      return
    }

    if (etaM <= 0 || etaM > 1) {
      wx.showToast({ title: '机械效率值必须在0到1之间', icon: 'none' })
      return
    }

    // 输入扭矩计算公式：M(Nm) = (V × ΔP) / (62.8 × ηm)
    const torque = (v * dp) / (62.8 * etaM)

    this.setData({
      torqueResult: {
        torque: torque.toFixed(2)
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '液压计算器 - 油泵计算',
      path: '/pages/pump/pump'
    }
  }
})
