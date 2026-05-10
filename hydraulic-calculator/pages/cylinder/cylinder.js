// pages/cylinder/cylinder.js
Page({
  data: {
    tabs: [
      { key: 'flow', name: '流量计算' },
      { key: 'force', name: '推拉力计算' },
      { key: 'time', name: '运动时间' },
      { key: 'diameter', name: '缸径计算' }
    ],
    currentTab: 'flow',
    
    // 流量计算表单
    flowForm: {
      innerDiameter: '',
      rodDiameter: '',
      speed: ''
    },
    flowResult: null,
    
    // 推拉力计算表单
    forceForm: {
      pressure: '',
      cylinderDiameter: '',
      rodDiameter: ''
    },
    forceResult: null,
    
    // 运动时间计算表单
    timeForm: {
      cylinderDiameter: '',
      rodDiameter: '',
      strokeLength: '',
      flowRate: ''
    },
    timeResult: null,
    
    // 缸径计算表单
    diameterForm: {
      loadForce: '',
      loadUnit: 'kN',
      systemPressure: ''
    },
    diameterResult: null,
    
    loadUnitOptions: ['kN', 't', 'kg', 'N'],
    loadUnitIndex: 0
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

  // 输入处理函数
  onFlowInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`flowForm.${field}`]: e.detail.value })
  },

  onForceInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`forceForm.${field}`]: e.detail.value })
  },

  onTimeInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`timeForm.${field}`]: e.detail.value })
  },

  onDiameterInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`diameterForm.${field}`]: e.detail.value })
  },

  onUnitChange(e) {
    const index = e.detail.value
    this.setData({
      loadUnitIndex: index,
      'diameterForm.loadUnit': this.data.loadUnitOptions[index]
    })
  },

  // 流量计算
  calculateFlow() {
    const { innerDiameter, rodDiameter, speed } = this.data.flowForm
    const D = parseFloat(innerDiameter)
    const d = parseFloat(rodDiameter)
    const v = parseFloat(speed)

    if (isNaN(D) || isNaN(v)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    // 将运动速度从mm/s转换为m/s
    const speedInMeterPerSecond = v / 1000

    // 伸出流量：Q伸出(L/min) = (π × D² × v × 60) / 4000
    const extendFlow = (Math.PI * Math.pow(D, 2) * speedInMeterPerSecond * 60) / 4000

    // 缩回流量：Q缩回(L/min) = [π × (D² - d²) × v × 60] / 4000
    let retractFlow = extendFlow
    if (!isNaN(d) && d > 0) {
      retractFlow = (Math.PI * (Math.pow(D, 2) - Math.pow(d, 2)) * speedInMeterPerSecond * 60) / 4000
    }

    this.setData({
      flowResult: {
        extendFlow: extendFlow.toFixed(2),
        retractFlow: retractFlow.toFixed(2)
      }
    })
  },

  // 推拉力计算
  calculateForce() {
    const { pressure, cylinderDiameter, rodDiameter } = this.data.forceForm
    const P = parseFloat(pressure)
    const D = parseFloat(cylinderDiameter)
    const d = parseFloat(rodDiameter)

    if (isNaN(P) || isNaN(D) || isNaN(d)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    // 推力：F推(N) = (π × D² × P) / 4
    const pushForce = (Math.PI * Math.pow(D, 2) * P) / 4
    // 拉力：F拉(N) = [π × (D² - d²) × P] / 4
    const pullForce = (Math.PI * (Math.pow(D, 2) - Math.pow(d, 2)) * P) / 4

    // 单位转换
    const pushForceKN = pushForce / 1000
    const pushForceKg = pushForce / 9.8
    const pushForceTon = pushForceKg / 1000
    const pullForceKN = pullForce / 1000
    const pullForceKg = pullForce / 9.8
    const pullForceTon = pullForceKg / 1000

    this.setData({
      forceResult: {
        pushKN: pushForceKN.toFixed(2),
        pushN: pushForce.toFixed(2),
        pushTon: pushForceTon.toFixed(2),
        pushKg: pushForceKg.toFixed(2),
        pullKN: pullForceKN.toFixed(2),
        pullN: pullForce.toFixed(2),
        pullTon: pullForceTon.toFixed(2),
        pullKg: pullForceKg.toFixed(2)
      }
    })
  },

  // 运动时间计算
  calculateTime() {
    const { cylinderDiameter, rodDiameter, strokeLength, flowRate } = this.data.timeForm
    const D = parseFloat(cylinderDiameter)
    const d = parseFloat(rodDiameter)
    const L = parseFloat(strokeLength)
    const Q = parseFloat(flowRate)

    if (isNaN(D) || isNaN(L) || isNaN(Q)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (Q <= 0) {
      wx.showToast({ title: '流量必须大于0', icon: 'none' })
      return
    }

    // 计算伸出时间
    const diameterInCm = D / 10
    const extendArea = (Math.PI * Math.pow(diameterInCm, 2)) / 4
    const extendSpeed = Q * 1000 / extendArea
    const strokeLengthInM = L / 1000
    const extendSpeedInMPerMin = extendSpeed / 100
    const extendTimeInMin = strokeLengthInM / extendSpeedInMPerMin
    const extendTime = extendTimeInMin * 60

    // 计算缩回时间
    let retractTime = extendTime
    if (!isNaN(d) && d > 0) {
      const rodDiameterInCm = d / 10
      const retractArea = (Math.PI * (Math.pow(diameterInCm, 2) - Math.pow(rodDiameterInCm, 2))) / 4
      const retractSpeed = Q * 1000 / retractArea
      const retractSpeedInMPerMin = retractSpeed / 100
      const retractTimeInMin = strokeLengthInM / retractSpeedInMPerMin
      retractTime = retractTimeInMin * 60
    }

    // 格式化时间
    const formatTime = (seconds) => {
      if (seconds < 60) {
        return `${seconds.toFixed(2)} 秒`
      } else {
        const minutes = Math.floor(seconds / 60)
        const remainingSeconds = seconds % 60
        return `${minutes} 分 ${remainingSeconds.toFixed(2)} 秒`
      }
    }

    this.setData({
      timeResult: {
        extendTime: formatTime(extendTime),
        retractTime: formatTime(retractTime)
      }
    })
  },

  // 缸径计算
  calculateDiameter() {
    const { loadForce, loadUnit, systemPressure } = this.data.diameterForm
    const force = parseFloat(loadForce)
    const pressure = parseFloat(systemPressure)

    if (isNaN(force) || isNaN(pressure)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (pressure <= 0) {
      wx.showToast({ title: '系统压力必须大于0', icon: 'none' })
      return
    }

    // 将不同单位的负载转换为牛顿(N)
    let forceInNewton = force
    switch (loadUnit) {
      case 'kN':
        forceInNewton = force * 1000
        break
      case 't':
        forceInNewton = force * 9800
        break
      case 'kg':
        forceInNewton = force * 9.8
        break
    }

    // 缸径计算：D = √(4F/(π×P))
    const diameter = Math.sqrt((4 * forceInNewton) / (Math.PI * pressure))
    const recommendedDiameter = diameter * 1.2

    // 标准缸径系列
    const standardDiameters = [32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320]
    let closestStandard = standardDiameters[standardDiameters.length - 1]
    for (let i = 0; i < standardDiameters.length; i++) {
      if (standardDiameters[i] >= recommendedDiameter) {
        closestStandard = standardDiameters[i]
        break
      }
    }

    this.setData({
      diameterResult: {
        diameter: diameter.toFixed(2),
        recommended: recommendedDiameter.toFixed(2),
        standard: closestStandard
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '液压计算器 - 油缸计算',
      path: '/pages/cylinder/cylinder'
    }
  }
})
