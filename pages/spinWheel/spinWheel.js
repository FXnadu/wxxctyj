// pages/index/index.js
Page({
  data: {
    inputValue: '',
    options: [],
    result: '',
    history: [],
    isRolling: false,
    rollingText: '',
    currentColor: '#1E90FF',
    animationData: {},
    totalCount: 0,
    statsList: [],
    rollInterval: null
  },

  onLoad() {
    this.checkAndInitData();
    this.loadData();
    this.animation = wx.createAnimation({
      duration: 100,
      timingFunction: 'linear'
    });
  },

  onUnload() {
    if (this.data.rollInterval) {
      clearInterval(this.data.rollInterval);
    }
  },

  // 检查并初始化数据
  checkAndInitData() {
    let savedOptions = wx.getStorageSync('lotteryOptions');
    let savedHistory = wx.getStorageSync('lotteryHistory');
    
    // 如果没有任何数据
    if (!savedOptions || savedOptions.length === 0) {
      savedOptions = ['红烧猪脚饭', '手撕鸡拌饭', '火锅🍲', '再抽一次'];
      savedHistory = [
        { text: '手撕鸡拌饭', time: new Date().toLocaleString() },
        { text: '火锅🍲', time: new Date().toLocaleString() }
      ];
      
      wx.setStorageSync('lotteryOptions', savedOptions);
      wx.setStorageSync('lotteryHistory', savedHistory);
    }
  },

  // 加载数据
  loadData() {
    const savedOptions = wx.getStorageSync('lotteryOptions') || [];
    const savedHistory = wx.getStorageSync('lotteryHistory') || [];
    
    this.setData({ 
      options: savedOptions.map((text, index) => ({ 
        id: index,
        text 
      })),
      history: savedHistory,
      totalCount: savedHistory.length
    });
    
    this.calculateStats();
  },

  // 保存选项数据到存储
  saveOptionsData() {
    const optionsText = this.data.options.map(item => item.text);
    wx.setStorageSync('lotteryOptions', optionsText);
  },

  calculateStats() {
    const stats = {};
    this.data.history.forEach(item => {
      stats[item.text] = (stats[item.text] || 0) + 1;
    });
    
    const statsList = Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .map(([text, count]) => ({
        text,
        count,
        percentage: this.data.totalCount > 0 ? ((count / this.data.totalCount) * 100).toFixed(1) : '0.0'
      }));
    
    this.setData({ statsList });
  },

  navigateToHistory() {
    if (this.data.history.length === 0) {
      wx.showToast({ title: '暂无历史记录', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: '/pages/spinWheel-history/spinWheel-history'
    });
  },

  getRandomColor() {
    const colors = [
      '#FF6B81', '#FF4757', '#FF6348', '#FF7F50', '#FFA502', '#FFD700', 
      '#7BED9F', '#70A1FF', '#5352ED', '#A55EEA', '#FF9FF3', '#FECA57'  
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  },

  inputChange(e) {
    this.setData({ inputValue: e.detail.value });
  },

  // 添加选项
  addOption() {
    const text = this.data.inputValue.trim();
    if (!text) {
      wx.showToast({ title: '请输入选项', icon: 'none' });
      return;
    }
    
    const newOptions = [...this.data.options, { 
      id: this.data.options.length, 
      text 
    }];
    
    this.setData({ 
      options: newOptions,
      inputValue: '' 
    });
    
    this.saveOptionsData();
  },

  // 删除选项
  removeOption(e) {
    const index = e.currentTarget.dataset.index;
    const newOptions = this.data.options.filter((_, i) => i !== index);
    
    this.setData({ options: newOptions });
    this.saveOptionsData();
  },

  // 开始抽奖
  startLottery() {
    if (this.data.options.length === 0 || this.data.isRolling) return;
    
    this.setData({ 
      isRolling: true,
      result: '',
      rollingText: '准备抽奖...'
    });
    
    let rollCount = 0;
    const maxRolls = 30;
    const rollInterval = setInterval(() => {
      rollCount++;
      
      const randomIndex = Math.floor(Math.random() * this.data.options.length);
      this.setData({ 
        rollingText: this.data.options[randomIndex].text,
        currentColor: this.getRandomColor()
      });
      
      if (rollCount >= maxRolls) {
        clearInterval(rollInterval);
        const finalIndex = Math.floor(Math.random() * this.data.options.length);
        const finalOption = this.data.options[finalIndex];
        
        // 更新历史记录
        const newHistory = [...this.data.history, { 
          text: finalOption.text,
          time: new Date().toLocaleString() 
        }];
        
        wx.setStorageSync('lotteryHistory', newHistory);
        
        this.setData({
          isRolling: false,
          result: finalOption.text,
          history: newHistory,
          totalCount: newHistory.length
        });
        
        this.calculateStats();
        this.notifyHistoryPage();
      }
    }, 100);
    this.setData({ rollInterval });
  },

  // 重置所有数据
  resetAllData() {
    wx.showModal({
      title: '确认重置',
      content: '确定要清空所有数据并恢复默认吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('lotteryOptions');
          wx.removeStorageSync('lotteryHistory');
          
          // 重新初始化数据
          this.checkAndInitData();
          this.loadData();
          
          wx.showToast({ title: '已恢复默认数据' });
        }
      }
    });
  },

  // 通知历史页面刷新数据
  notifyHistoryPage() {
    const pages = getCurrentPages();
    const historyPage = pages.find(page => page.route === 'pages/spinWheel-history/spinWheel-history');
    if (historyPage) {
      historyPage.onLoad();
    }
  }
});
