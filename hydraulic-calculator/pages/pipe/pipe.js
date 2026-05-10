// pages/pipe/pipe.js
Page({
  data: {
    tabs: [
      { key: 'diameter', name: '管道内径' },
      { key: 'speed', name: '流速计算' },
      { key: 'thickness', name: '壁厚计算' }
    ],
    currentTab: 'diameter',
    
    // 管道类型选项
    pipeTypes: ['吸油管', '压力管', '回油管'],
    pipeTypeIndex: 1,
    pipeType: 'pressure',
    
    // 管道内径计算表单
    diameterForm: {
      flowRate: '',
      flowSpeed: ''
    },
    diameterResult: null,
    flowSpeedRange: '推荐流速范围: 3-6 m/s',
    
    // 流速计算表单
    speedForm: {
      flowRate: '',
      pipeDiameter: ''
    },
    speedResult: null,
    
    // 壁厚计算表单（标准方法）
    thicknessForm: {
      designPressure: '',
      innerDiameter: '',
      allowableStress: '137',
      weldCoefficient: '1'
    },
    thicknessResult: null,
    
    // 壁厚计算表单（路甬祥方法）
    thicknessLYXForm: {
      pressure: '',
      innerDiameter: '',
      materialType: 'steel',
      tensileStrength: '400'
    },
    thicknessLYXResult: null,
    
    materialOptions: ['铜管', '钢管'],
    materialIndex: 1
  },

  onLoad(options) {
    if (options.tab) {
      this.setData({ currentTab: options.tab })
    }
    this.updateFlowSpeedRange()
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
  },

  // 管道类型切换
  onPipeTypeChange(e) {
    const index = e.detail.value
    const types = ['suction', 'pressure', 'return']
    this.setData({
      pipeTypeIndex: index,
      pipeType: types[index]
    })
    this.updateFlowSpeedRange()
  },

  updateFlowSpeedRange() {
    const { pipeType } = this.data
    let range = ''
    let defaultSpeed = ''
    
    switch (pipeType) {
      case 'suction':
        range = '推荐流速范围: 0.5-1.5 m/s'
        defaultSpeed = '1.0'
        break
      case 'pressure':
        range = '推荐流速范围: 3-6 m/s'
        defaultSpeed = '4.5'
        break
      case 'return':
        range = '推荐流速范围: 1.5-2.5 m/s'
        defaultSpeed = '2.0'
        break
    }
    
    this.setData({
      flowSpeedRange: range,
      'diameterForm.flowSpeed': defaultSpeed
    })
  },

  // 输入处理
  onDiameterInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`diameterForm.${field}`]: e.detail.value })
  },

  onSpeedInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`speedForm.${field}`]: e.detail.value })
  },

  onThicknessInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`thicknessForm.${field}`]: e.detail.value })
  },

  onThicknessLYXInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`thicknessLYXForm.${field}`]: e.detail.value })
  },

  onMaterialChange(e) {
    const index = e.detail.value
    this.setData({
      materialIndex: index,
      'thicknessLYXForm.materialType': index === 0 ? 'copper' : 'steel'
    })
  },

  // 管道内径计算
  calculateDiameter() {
    const { flowRate, flowSpeed } = this.data.diameterForm
    const Q = parseFloat(flowRate)
    const v = parseFloat(flowSpeed)

    if (isNaN(Q) || isNaN(v)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (Q <= 0 || v <= 0) {
      wx.showToast({ title: '流量和流速必须大于0', icon: 'none' })
      return
    }

    // 管道内径计算：d(mm) = √((4 × Q × 1000) / (π × v × 60))
    const diameter = Math.sqrt((4 * Q * 1000) / (Math.PI * v * 60))

    // 标准管道内径系列
    const standardDiameters = [4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125]
    let closestStandard = standardDiameters[standardDiameters.length - 1]
    for (let i = 0; i < standardDiameters.length; i++) {
      if (standardDiameters[i] >= diameter) {
        closestStandard = standardDiameters[i]
        break
      }
    }

    // 使用标准内径计算实际流速
    const actualFlowSpeed = (4 * Q) / (Math.PI * Math.pow(closestStandard / 1000, 2) * 60 * 1000)

    this.setData({
      diameterResult: {
        diameter: diameter.toFixed(2),
        standard: closestStandard,
        actualSpeed: actualFlowSpeed.toFixed(2)
      }
    })
  },

  // 流速计算
  calculateSpeed() {
    const { flowRate, pipeDiameter } = this.data.speedForm
    const Q = parseFloat(flowRate)
    const d = parseFloat(pipeDiameter)

    if (isNaN(Q) || isNaN(d)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (Q <= 0 || d <= 0) {
      wx.showToast({ title: '流量和管道内径必须大于0', icon: 'none' })
      return
    }

    // 流速计算：v(m/s) = (4 × Q) / (π × d² × 60 × 1000)
    const diameterInMeter = d / 1000
    const flowSpeed = (4 * Q) / (Math.PI * Math.pow(diameterInMeter, 2) * 60 * 1000)

    // 判断流速范围
    const evaluateRange = (speed, min, max, name) => {
      if (speed >= min && speed <= max) {
        return { text: `在${name}推荐范围内`, status: 'success' }
      } else if (speed < min) {
        return { text: `不在${name}推荐范围(${min}-${max} m/s)内`, status: 'warning' }
      } else {
        return { text: `不在${name}推荐范围(${min}-${max} m/s)内`, status: 'danger' }
      }
    }

    this.setData({
      speedResult: {
        speed: flowSpeed.toFixed(2),
        suction: evaluateRange(flowSpeed, 0.5, 1.5, '吸油管'),
        pressure: evaluateRange(flowSpeed, 3, 6, '压力管'),
        return: evaluateRange(flowSpeed, 2, 4, '回油管')
      }
    })
  },

  // 壁厚计算（标准方法）
  calculateThickness() {
    const { designPressure, innerDiameter, allowableStress, weldCoefficient } = this.data.thicknessForm
    const P = parseFloat(designPressure)
    const D = parseFloat(innerDiameter)
    const sigma = parseFloat(allowableStress)
    const eta = parseFloat(weldCoefficient)

    if (isNaN(P) || isNaN(D) || isNaN(sigma) || isNaN(eta)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (P <= 0 || D <= 0 || sigma <= 0) {
      wx.showToast({ title: '设计压力、管道内径和许用应力必须大于0', icon: 'none' })
      return
    }

    // 壁厚计算：t = (P × D) / (2 × σ × η)
    const thickness = (P * D) / (2 * sigma * eta)
    const recommendedThickness = thickness * 1.2

    // 标准壁厚系列
    const standardThicknesses = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8, 10, 12, 14, 16, 18, 20]
    let closestStandard = standardThicknesses[standardThicknesses.length - 1]
    for (let i = 0; i < standardThicknesses.length; i++) {
      if (standardThicknesses[i] >= recommendedThickness) {
        closestStandard = standardThicknesses[i]
        break
      }
    }

    const outerDiameter = D + 2 * closestStandard

    this.setData({
      thicknessResult: {
        thickness: thickness.toFixed(2),
        recommended: recommendedThickness.toFixed(2),
        standard: closestStandard,
        outerDiameter: outerDiameter.toFixed(2)
      }
    })
  },

  // 壁厚计算（路甬祥方法）
  calculateThicknessLYX() {
    const { pressure, innerDiameter, materialType, tensileStrength } = this.data.thicknessLYXForm
    const p = parseFloat(pressure)
    const d = parseFloat(innerDiameter)

    if (isNaN(p) || isNaN(d)) {
      wx.showToast({ title: '请输入有效数值', icon: 'none' })
      return
    }

    if (p <= 0 || d <= 0) {
      wx.showToast({ title: '压力和管道内径必须大于0', icon: 'none' })
      return
    }

    let allowableStress = 0
    let safetyInfo = ''

    if (materialType === 'copper') {
      allowableStress = 25
      safetyInfo = '铜管许用拉伸应力: 25 MPa'
    } else {
      const sigmaB = parseFloat(tensileStrength)
      if (isNaN(sigmaB) || sigmaB <= 0) {
        wx.showToast({ title: '请输入有效的抗拉强度', icon: 'none' })
        return
      }

      let n = 4
      if (p < 7) {
        n = 8
        safetyInfo = '压力 < 7MPa，安全系数 n = 8'
      } else if (p < 17.5) {
        n = 6
        safetyInfo = '压力 7-17.5MPa，安全系数 n = 6'
      } else {
        n = 4
        safetyInfo = '压力 > 17.5MPa，安全系数 n = 4'
      }
      allowableStress = sigmaB / n
    }

    // 壁厚计算：δ = (p × d) / (2 × [σ])
    const thickness = (p * d) / (2 * allowableStress)
    const outerDiameter = d + 2 * thickness

    // 标准壁厚
    const standardThicknesses = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8, 10, 12, 14, 16, 18, 20]
    let closestStandard = standardThicknesses[standardThicknesses.length - 1]
    for (let i = 0; i < standardThicknesses.length; i++) {
      if (standardThicknesses[i] >= thickness) {
        closestStandard = standardThicknesses[i]
        break
      }
    }

    const standardOuterDiameter = d + 2 * closestStandard

    this.setData({
      thicknessLYXResult: {
        safetyInfo,
        allowableStress: allowableStress.toFixed(2),
        thickness: thickness.toFixed(2),
        standard: closestStandard,
        outerDiameter: outerDiameter.toFixed(2),
        standardOuterDiameter: standardOuterDiameter.toFixed(2)
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '液压计算器 - 管道计算',
      path: '/pages/pipe/pipe'
    }
  }
})
