Page({
  data: {
    event: null,
    blurValue: 0,
    isTop: false // 默认未置顶
  },

  onLoad(options) {
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    const event = prevPage.data.events.find(e => e.id == options.id);

    if (event) {
      // 如果没有图片，随机选择一个背景颜色
      if (!event.image || event.image === '/images/default.jpg') {
        const bgColors = [
          'linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)',
          'linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%)',
          'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)',
          'linear-gradient(120deg, #f6d365 0%, #fda085 100%)',
          'linear-gradient(120deg, #a6c1ee 0%, #fbc2eb 100%)',
          'linear-gradient(120deg, #96e6a1 0%, #d4fc79 100%)',
          'linear-gradient(120deg, #fbc2eb 0%, #a6c1ee 100%)',
          'linear-gradient(120deg, #fdcbf1 0%, #fdcbf1 1%, #e6dee9 100%)'
        ];
        event.bgColor = bgColors[Math.floor(Math.random() * bgColors.length)];
        event.showImage = false;
      } else {
        event.showImage = true;
      }
      this.setData({ event });
    } else {
      wx.showToast({
        title: '未找到该纪念日',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  handleBlurChange(e) {
    this.setData({
      blurValue: e.detail.value
    });
  },

  // 切换置顶状态
  toggleTopStatus() {
    const newTopStatus = !this.data.event.isTop;
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    const events = prevPage.data.events;

    // 更新当前事件的置顶状态
    const eventIndex = events.findIndex(e => e.id === this.data.event.id);
    if (eventIndex !== -1) {
      events[eventIndex].isTop = newTopStatus;
      this.setData({
        'event.isTop': newTopStatus
      });

      // 更新主页面数据
      prevPage.setData({ events }, () => {
        prevPage.initializeEvents();
      });

      wx.showToast({
        title: newTopStatus ? '已置顶' : '已取消置顶',
        icon: 'success',
        duration: 1500
      });
    }
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  },

  // 删除纪念日
  deleteEvent() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个纪念日吗？',
      success: (res) => {
        if (res.confirm) {
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2];
          const events = prevPage.data.events.filter(e => e.id !== this.data.event.id);

          prevPage.setData({ events }, () => {
            prevPage.initializeEvents();
            wx.navigateBack();
          });
        }
      }
    });
  }
});
