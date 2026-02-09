// add-memorialday.js
Page({
  data: {
    title: '',
    date: '',
    isTop: false,
    tag: '',
    tags: ['无', '纪念日', '正数日', '生日', '考试日'],
    bgColors: [
      'style-1',
      'style-2',
      'style-3',
      'style-4',
      'style-5',
      'style-6',
      'style-7',
      'style-8',
      'style-9',
      'style-10',
      'style-11',
      'style-12'
    ],
    selectedBgColor: 'style-1',
    image: '/images/default.jpg',
    previewData: {
      daysDisplay: '',
      detailDisplay: ''
    }
  },

  onLoad() {
    // 设置默认日期为今天
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const defaultDate = `${year}-${month}-${day}`;

    this.setData({
      date: defaultDate
    });

    // 初始化预览数据
    this.updatePreview(defaultDate, '无');
  },

  // 将天数转换为年月日格式
  formatDays(days) {
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    const remainingDays = Math.floor(days % 30);

    let result = '';
    if (years > 0) {
      result += `${years}年`;
    }
    if (months > 0) {
      result += `${months}个月`;
    }
    if (remainingDays > 0 || (!years && !months)) {
      result += `${remainingDays}天`;
    }
    return result;
  },

  // 计算显示数据
  calculateEventDisplay(date, tag) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);  // 设置时间为当天0点
    const eventDate = new Date(date);
    eventDate.setHours(0, 0, 0, 0);  // 设置时间为当天0点

    const diffTime = eventDate - today;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const absDiffDays = Math.abs(diffDays);

    let daysDisplay = '';
    let detailDisplay = '';

    switch (tag) {
      case '纪念日':
        const anniversaryYears = Math.floor(absDiffDays / 365);
        const nextAnniversary = new Date(eventDate);
        nextAnniversary.setFullYear(eventDate.getFullYear() + anniversaryYears + 1);
        nextAnniversary.setHours(0, 0, 0, 0);
        const daysToNextAnniversary = Math.ceil((nextAnniversary - today) / (1000 * 60 * 60 * 24));

        if (daysToNextAnniversary === 0) {
          daysDisplay = '0天';
          detailDisplay = `今天是${anniversaryYears + 1}周年纪念日`;
        } else {
          daysDisplay = `${daysToNextAnniversary}天`;
          detailDisplay = `距离${anniversaryYears + 1}周年还有${this.formatDays(daysToNextAnniversary)}`;
        }
        break;

      case '生日':
        const nextBirthday = new Date(eventDate);
        nextBirthday.setFullYear(today.getFullYear());
        nextBirthday.setHours(0, 0, 0, 0);

        if (nextBirthday < today) {
          nextBirthday.setFullYear(today.getFullYear() + 1);
        }

        const daysToBirthday = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
        const age = nextBirthday.getFullYear() - eventDate.getFullYear();

        if (daysToBirthday === 0) {
          daysDisplay = '0天';
          detailDisplay = `今天是${age - 1}岁生日`;
        } else {
          daysDisplay = `${daysToBirthday}天`;
          detailDisplay = `距离${age}岁生日还有${this.formatDays(daysToBirthday)}`;
        }
        break;

      case '正数日':
        if (diffDays === 0) {
          daysDisplay = '0天';
          detailDisplay = '就是今天';
        } else if (diffDays < 0) {
          daysDisplay = `${absDiffDays}天`;
          detailDisplay = `已经${this.formatDays(absDiffDays)}`;
        } else {
          daysDisplay = `${diffDays}天`;
          detailDisplay = `还有${this.formatDays(diffDays)}`;
        }
        break;

      case '考试日':
        if (diffDays === 0) {
          daysDisplay = '0天';
          detailDisplay = '考试就在今天';
        } else if (diffDays > 0) {
          daysDisplay = `${diffDays}天`;
          detailDisplay = `还有${this.formatDays(diffDays)} (${eventDate.getFullYear()}年${eventDate.getMonth() + 1}月${eventDate.getDate()}日)`;
        } else {
          daysDisplay = `${absDiffDays}天`;
          detailDisplay = `已经过去${this.formatDays(absDiffDays)}`;
        }
        break;

      default:
        if (diffDays === 0) {
          daysDisplay = '0天';
          detailDisplay = '就是今天';
        } else if (diffDays > 0) {
          daysDisplay = `${diffDays}天`;
          detailDisplay = `还有${this.formatDays(diffDays)}`;
        } else {
          daysDisplay = `${absDiffDays}天`;
          detailDisplay = `已经过去${this.formatDays(absDiffDays)}`;
        }
    }

    return { daysDisplay, detailDisplay };
  },

  // 更新预览数据
  updatePreview(date, tag) {
    const { daysDisplay, detailDisplay } = this.calculateEventDisplay(date, tag);
    this.setData({
      'previewData.daysDisplay': daysDisplay,
      'previewData.detailDisplay': detailDisplay
    });
  },

  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [field]: e.detail.value
    });
  },

  handleTagChange(e) {
    const selectedTag = this.data.tags[e.detail.value];
    this.setData({
      tag: selectedTag
    });
    this.updatePreview(this.data.date, selectedTag);
  },

  handleDateChange(e) {
    const newDate = e.detail.value;
    this.setData({
      date: newDate
    });
    this.updatePreview(newDate, this.data.tag);
  },

  handleTopSwitch(e) {
    this.setData({
      isTop: e.detail.value
    });
  },

  handleBgColorSelect(e) {
    const { color } = e.currentTarget.dataset;
    this.setData({
      selectedBgColor: color
    });
  },

  chooseImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => {
        this.setData({
          image: res.tempFilePaths[0]
        });
      }
    });
  },

  validateForm() {
    if (!this.data.title.trim()) {
      wx.showToast({
        title: '请输入名称',
        icon: 'none'
      });
      return false;
    }
    if (!this.data.date) {
      wx.showToast({
        title: '请选择日期',
        icon: 'none'
      });
      return false;
    }
    return true;
  },

  saveEvent() {
    if (!this.validateForm()) return;

    const { daysDisplay, detailDisplay } = this.calculateEventDisplay(this.data.date, this.data.tag);

    // 从样式名中提取数字
    const styleNumber = parseInt(this.data.selectedBgColor.replace('style-', ''));

    const newEvent = {
      id: Date.now(),
      title: this.data.title,
      date: this.data.date,
      isTop: this.data.isTop,
      tag: this.data.tag || '无',
      styleIndex: styleNumber - 1,  // 保存为0-11的索引
      image: this.data.image,
      daysDisplay,
      detailDisplay,
      showImage: true  // 确保图片显示状态被保存
    };

    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    const events = [...prevPage.data.events];  // 创建数组副本

    if (this.data.isTop) {
      events.unshift(newEvent);
    } else {
      events.push(newEvent);
    }

    prevPage.setData({ events }, () => {
      prevPage.initializeEvents();  // 在设置完数据后调用初始化
      wx.navigateBack();
    });
  }
})
