const fileManager = require('../../utils/fileManager');
const FILE_PATH = `${wx.env.USER_DATA_PATH}/virtualAccounts.json`;

Page({
  data: {
    formData: {
      platformName: '',
      username: '',
      password: '',
      remarks: '',
      boundInfo: '',
      status: '使用中',
    },
    statusOptions: ['使用中', '已停用'],
    statusIndex: 0,
    showPassword: false,
  },

  handleInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value,
    });
  },

  toggleShowPassword() {
    this.setData({
      showPassword: !this.data.showPassword,
    });
  },

  bindStatusChange(e) {
    const index = e.detail.value;
    this.setData({
      statusIndex: index,
      [`formData.status`]: this.data.statusOptions[index],
    });
  },

  async saveAccount() {
    const { platformName, username, password, status } = this.data.formData;

    if (!platformName.trim()) {
      wx.showToast({ title: '请填写平台名称', icon: 'none' });
      return;
    }
    if (!username.trim()) {
      wx.showToast({ title: '请填写用户名', icon: 'none' });
      return;
    }
    if (!password) {
      wx.showToast({ title: '请填写密码', icon: 'none' });
      return;
    }

    const newAccount = {
      ...this.data.formData,
      id: String(Date.now()),
      lastUpdated: new Date().toISOString().split('T')[0],
      showPassword: true,
    };

    try {
      // 读取现有账号数据
      let accounts = [];
      if (await fileManager.fileExists(FILE_PATH)) {
        const fileData = await fileManager.readFile(FILE_PATH);
        accounts = Array.isArray(fileData) ? fileData : [];
      }

      // 添加新账号
      accounts.unshift(newAccount);
      
      // 保存到文件
      await fileManager.writeFile(FILE_PATH, accounts);
      
      wx.showToast({ title: '保存成功', icon: 'success' });

      // 通知列表页刷新
      const eventChannel = this.getOpenerEventChannel();
      if (eventChannel) eventChannel.emit('accountAdded');

      setTimeout(() => wx.navigateBack(), 1500);
    } catch (err) {
      console.error('保存账号失败:', err);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  cancelAdd() {
    wx.navigateBack();
  }
})
