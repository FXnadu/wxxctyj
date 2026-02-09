const fileManager = require('../../utils/fileManager')
const ASSETS_FILE = `${wx.env.USER_DATA_PATH}/assets.json`

Page({
  data: {
    currentDate: new Date().toISOString().split('T')[0],
    statusList: [
      { name: '使用中', value: 'using' },
      { name: '已停用', value: 'stopped' }
    ],
    statusIndex: 0,
    asset: {},
    tempImagePath: '',
    isEditMode: false,
    originalAsset: null
  },

  async onLoad(options) {
    const id = options.id
    try {
      // 从文件读取资产数据
      const fileExists = await fileManager.fileExists(ASSETS_FILE)
      if (!fileExists) return
      
      const savedData = await fileManager.readFile(ASSETS_FILE) || {}
      const assets = savedData.assets || []
      
      const asset = assets.find(item => item._id === id)
      if (asset) {
        const statusIndex = asset.status === 'stopped' ? 1 : 0
        this.setData({
          asset: JSON.parse(JSON.stringify(asset)),
          originalAsset: asset,
          statusIndex: statusIndex
        })
      }
    } catch (error) {
      console.error('加载资产详情失败:', error)
      wx.showToast({ title: '加载失败', icon: 'error' })
    }
  },

  toggleEditMode() {
    this.setData({ isEditMode: true })
  },

  cancelEdit() {
    this.setData({
      isEditMode: false,
      asset: JSON.parse(JSON.stringify(this.data.originalAsset)),
      tempImagePath: '',
      statusIndex: this.data.originalAsset.status === 'stopped' ? 1 : 0
    })
  },

  chooseImage() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        that.setData({ tempImagePath: res.tempFilePaths[0] })
      }
    })
  },

  bindStatusChange(e) {
    this.setData({ statusIndex: e.detail.value })
  },

  bindPurchaseDateChange(e) {
    const asset = this.data.asset
    asset.purchaseDate = e.detail.value
    this.setData({ asset })
  },

  bindStopDateChange(e) {
    const asset = this.data.asset
    asset.stopDate = e.detail.value
    this.setData({ asset })
  },

  async submitForm(e) {
    const formData = e.detail.value
    const asset = this.data.asset
    
    // 表单验证
    if (!formData.name || !formData.price || !asset.purchaseDate) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }

    wx.showLoading({ title: '保存中...' })
    
    try {
      // 1. 读取文件数据
      const savedData = await fileManager.readFile(ASSETS_FILE) || {}
      const assets = savedData.assets || []
      
      // 2. 更新资产信息
      const index = assets.findIndex(item => item._id === asset._id)
      if (index === -1) {
        wx.showToast({ title: '资产不存在', icon: 'error' })
        return
      }
      
      assets[index].name = formData.name
      assets[index].price = parseFloat(formData.price) || 0
      assets[index].status = this.data.statusList[this.data.statusIndex].value
      assets[index].purchaseDate = asset.purchaseDate
      
      if (assets[index].status === 'stopped') {
        if (!asset.stopDate) {
          wx.showToast({ title: '请选择停用日期', icon: 'none' })
          return
        }
        assets[index].stopDate = asset.stopDate
      } else {
        assets[index].stopDate = ''
      }
      
      // 3. 保存更新后的数据
      await fileManager.writeFile(ASSETS_FILE, {
        ...savedData,
        assets
      })
      
      wx.hideLoading()
      wx.showToast({
        title: '更新成功',
        icon: 'success',
        success: () => {
          // 通知主页面刷新
          const pages = getCurrentPages()
          const prevPage = pages[pages.length - 2]
          if (prevPage && prevPage.loadAssets) {
            prevPage.loadAssets()
          }
          setTimeout(() => wx.navigateBack(), 500)
        }
      })
      
    } catch (error) {
      console.error('更新资产失败:', error)
      wx.hideLoading()
      wx.showToast({ title: '更新失败', icon: 'error' })
    }
  },

  async deleteAsset() {
    const that = this
    wx.showModal({
      title: '删除确认',
      content: '确定要删除这个资产吗？删除后无法恢复',
      async success(res) {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          
          try {
            // 1. 读取文件数据
            const savedData = await fileManager.readFile(ASSETS_FILE) || {}
            let assets = savedData.assets || []
            
            // 2. 过滤删除的资产
            assets = assets.filter(item => item._id !== that.data.asset._id)
            
            // 3. 保存更新后的数据
            await fileManager.writeFile(ASSETS_FILE, {
              ...savedData,
              assets
            })
            
            wx.hideLoading()
            wx.showToast({
              title: '删除成功',
              icon: 'success',
              success: () => {
                // 通知主页面刷新
                const pages = getCurrentPages()
                const prevPage = pages[pages.length - 2]
                if (prevPage && prevPage.loadAssets) {
                  prevPage.loadAssets()
                }
                setTimeout(() => wx.navigateBack(), 500)
              }
            })
            
          } catch (error) {
            console.error('删除资产失败:', error)
            wx.hideLoading()
            wx.showToast({ title: '删除失败', icon: 'error' })
          }
        }
      }
    })
  }
})
