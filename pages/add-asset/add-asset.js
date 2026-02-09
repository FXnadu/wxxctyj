const fileManager = require('../../utils/fileManager')
// 定义文件路径常量（与主页面一致）
const ASSETS_FILE = `${wx.env.USER_DATA_PATH}/assets.json`

Page({
  data: {
    currentDate: new Date().toISOString().split('T')[0],
    statusList: [
      { name: '使用中', value: 'using' },
      { name: '已停用', value: 'stopped' }
    ],
    statusIndex: 0,
    purchaseDate: '',
    stopDate: '',
    tempImagePath: '',
    savedImagePath: ''
  },

  onLoad: function(options) {
    const initStatus = options.status === 'stopped' ? 1 : 0;
    this.setData({
      statusIndex: initStatus,
      purchaseDate: this.data.currentDate // 默认购买日期为今天
    });
  },

  chooseImage: function() {
    const that = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function(res) {
        that.setData({
          tempImagePath: res.tempFilePaths[0]
        });
      }
    });
  },

  bindStatusChange: function(e) {
    this.setData({
      statusIndex: e.detail.value,
      stopDate: e.detail.value == 0 ? '' : this.data.stopDate
    });
  },

  bindPurchaseDateChange: function(e) {
    this.setData({
      purchaseDate: e.detail.value
    });
  },

  bindStopDateChange: function(e) {
    this.setData({
      stopDate: e.detail.value,
      statusIndex: 1
    });
  },

  async submitForm(e) {
    const formData = e.detail.value;
    
    if (!formData.name || !formData.price || !this.data.purchaseDate) {
      wx.showToast({
        title: '请填写名称、价格和购买日期',
        icon: 'none'
      });
      return;
    }

    if (this.data.statusList[this.data.statusIndex].value === 'stopped' && !this.data.stopDate) {
      wx.showToast({
        title: '请选择停用日期',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '保存中...' });
    
    try {
      // 1. 读取现有资产数据
      const fileExists = await fileManager.fileExists(ASSETS_FILE);
      let savedData = fileExists ? await fileManager.readFile(ASSETS_FILE) : { assets: [], hasRealData: false };
      
      // 2. 创建新资产对象
      const newAsset = {
        _id: Date.now().toString(),
        name: formData.name.trim(),
        price: parseFloat(formData.price) || 0,
        purchaseDate: this.data.purchaseDate,
        status: this.data.statusList[this.data.statusIndex].value,
        cardStyle: `style-${Math.floor(Math.random() * 6) + 1}`,
        isSample: false
      };

      if (newAsset.status === 'stopped') {
        newAsset.stopDate = this.data.stopDate;
      }

      // 3. 添加新资产到列表
      savedData.assets.push(newAsset);
      
      // 4. 保存更新后的数据
      await fileManager.writeFile(ASSETS_FILE, savedData);

      wx.hideLoading();
      wx.showToast({
        title: '添加成功',
        icon: 'success',
        duration: 1500,
        success: () => {
          // 通知主页面刷新数据
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2];
          if (prevPage && prevPage.onAddAssetSuccess) {
            prevPage.onAddAssetSuccess();
          }
          setTimeout(() => wx.navigateBack(), 1500);
        }
      });
      
    } catch (error) {
      console.error('保存资产失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  }
});
