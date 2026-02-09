const share = require('../../utils/share')
const fileManager = require('../../utils/fileManager')
const FILE_PATH = `${wx.env.USER_DATA_PATH}/bills.json`

Page({
  data: {
    currentDate: '',
    bills: [],
    sortedBills: [],
    formData: {
      name: '',
      amount: ''
    }
  },

  onShareAppMessage() {
    return share.onShareAppMessage({
      title: '糖盐纪',
      path: '/pages/bill/bill'
    })
  },
  
  onShareTimeline() {
    return share.onShareTimeline({
      title: '糖盐纪',
      query: 'from=timeline'
    })
  },

  async onLoad() {
    this.setData({ currentDate: this.getToday() });
    await this.refreshBills();
  },

  async onShow() {
    await this.refreshBills();
  },

  async refreshBills() {
    try {
      const data = await fileManager.readFile(FILE_PATH)
      const bills = JSON.parse(data) || []
      this.setData({ bills })
      this.calculateSortedBills(bills)
    } catch (e) {
      // 文件不存在时创建空数组
      await fileManager.writeFile(FILE_PATH, JSON.stringify([]))
      this.setData({ bills: [] })
      this.setData({ sortedBills: [] }) // 确保sortedBills也被重置
    }
  },

  calculateSortedBills(bills) {
    const groups = bills.reduce((acc, bill) => {
      if (!acc[bill.date]) acc[bill.date] = { date: bill.date, total: 0, bills: [] };
      acc[bill.date].total += bill.amount;
      acc[bill.date].bills.push(bill);
      return acc;
    }, {});

    const sortedBills = Object.values(groups)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(item => ({
        date: item.date,
        total: item.total.toFixed(2)
      }));

    this.setData({ sortedBills });
  },

  dateChange(e) {
    this.setData({
      currentDate: e.detail.value
    });
  },

  getToday() {
    const date = new Date();
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  },

  async formSubmit(e) {
    let { name, amount } = e.detail.value;
    const date = this.data.currentDate;

    name = name.trim();
    amount = amount.trim();

    if (!name || !amount) {
      wx.showToast({ title: '请填写项目和金额', icon: 'none' });
      return;
    }

    if (isNaN(amount) || parseFloat(amount) <= 0) {
      wx.showToast({ title: '请输入有效的正数金额', icon: 'none' });
      return;
    }

    const amountNum = parseFloat(parseFloat(amount).toFixed(2));

    if (amountNum === 0) {
      wx.showToast({ title: '金额不能为0', icon: 'none' });
      return;
    }

    const bill = { name, date, id: Date.now(), amount: amountNum };
    
    // 读取现有账单
    const data = await fileManager.readFile(FILE_PATH)
    let bills = JSON.parse(data) || []
    
    // 添加新账单
    bills.push(bill)
    
    // 保存并更新UI
    await fileManager.writeFile(FILE_PATH, JSON.stringify(bills))
    this.setData({
      formData: { name: '', amount: '' },
      currentDate: this.getToday()
    });
    
    await this.refreshBills();
    wx.showToast({ title: '添加成功' });
  },

  navigateToDetail(e) {
    wx.navigateTo({
      url: `/pages/detail/detail?date=${encodeURIComponent(e.currentTarget.dataset.date)}`
    });
  },
  
  // 添加清空数据功能
  async clearAllData() {
    const that = this
    wx.showModal({
      title: '确认删除',
      content: '确定要删除所有账单数据吗？此操作不可恢复',
      async success(res) {
        if (res.confirm) {
          try {
            await fileManager.deleteFile(FILE_PATH)
            that.setData({
              bills: [],
              sortedBills: []
            })
            wx.showToast({
              title: '数据已清空',
              icon: 'success'
            })
            await that.refreshBills()
          } catch (error) {
            console.error('删除数据失败:', error)
            wx.showToast({
              title: '删除失败',
              icon: 'error'
            })
          }
        }
      }
    })
  }
})
