// pages/index/index.js
Page({
  data: {
    modules: [
      {
        id: 'pump',
        title: '油泵计算',
        desc: '功率计算、扭矩计算',
        icon: '⚙️',
        color: '#dc2626',
        url: '/pages/pump/pump'
      },
      {
        id: 'cylinder',
        title: '油缸计算',
        desc: '流量、推拉力、运动时间、缸径',
        icon: '🔧',
        color: '#16a34a',
        url: '/pages/cylinder/cylinder'
      },
      {
        id: 'pipe',
        title: '管道计算',
        desc: '内径、流速、壁厚',
        icon: '🔩',
        color: '#0891b2',
        url: '/pages/pipe/pipe'
      },
      {
        id: 'orifice',
        title: '节流孔计算',
        desc: '短孔流量、薄壁小孔',
        icon: '💧',
        color: '#7c3aed',
        url: '/pages/orifice/orifice'
      }
    ]
  },

  onNavigate(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({ url })
  },

  onShareAppMessage() {
    return {
      title: '液压计算器 - 专业液压系统设计工具',
      path: '/pages/index/index'
    }
  }
})
