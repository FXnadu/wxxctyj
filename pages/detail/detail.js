const fileManager = require('../../utils/fileManager')
const FILE_PATH = `${wx.env.USER_DATA_PATH}/bills.json`

Page({
  data: {
    dailyBills: [],
    currentDate: '',
    totalAmount: 0
  },

  async onLoad(options) {
    this.setData({ currentDate: decodeURIComponent(options.date) });
    await this.calculateBills();
  },

  async calculateBills() {
    try {
      const data = await fileManager.readFile(FILE_PATH)
      const allBills = JSON.parse(data) || []
      const filtered = allBills.filter(v => v.date === this.data.currentDate);
      const newTotal = filtered.reduce((sum, v) => sum + parseFloat(v.amount), 0);
      
      this.setData({
        dailyBills: filtered.sort((a,b) => b.id - a.id),
        totalAmount: newTotal.toFixed(2)
      });
    } catch (e) {
      console.error('加载账单失败:', e)
      wx.showToast({ title: '加载失败', icon: 'error' })
    }
  },

  async deleteBill(e) {
    const id = e.currentTarget.dataset.id;
    const that = this
    wx.showModal({
      title: '确认删除',
      async success(res) {
        if (res.confirm) {
          try {
            // 读取全部账单
            const data = await fileManager.readFile(FILE_PATH)
            let allBills = JSON.parse(data) || []
            
            // 过滤掉要删除的账单
            allBills = allBills.filter(item => item.id !== id)
            
            // 保存更新后的账单
            await fileManager.writeFile(FILE_PATH, JSON.stringify(allBills))
            
            // 重新计算当前页面的账单
            await that.calculateBills()
            
            // 通知账单页面刷新
            that.syncToHome()
            
            wx.showToast({ title: '删除成功' })
          } catch (e) {
            console.error('删除账单失败:', e)
            wx.showToast({ title: '删除失败', icon: 'error' })
          }
        }
      }
    });
  },

  // 通知账单页面刷新
  syncToHome() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      const prevPage = pages[pages.length - 2];
      if (prevPage.route === 'pages/bill/bill') {
        prevPage.refreshBills && prevPage.refreshBills();
      }
    }
  }
})
