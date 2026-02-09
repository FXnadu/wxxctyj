// pages/acctMgt-detail/acctMgt-detail.js
const fileManager = require('../../utils/fileManager');
const FILE_PATH = `${wx.env.USER_DATA_PATH}/virtualAccounts.json`;

Page({
  data: {
    accountId: null,
    account: {},
    formData: {},
    isEditMode: false,
    showPassword: true,
    editFormShowPassword: false,
    statusOptions: ['使用中', '已停用'],
    statusIndex: 0,
    originalFormData: {},
  },

  onLoad(options) {
    const accountId = options.id;
    if (!accountId) {
      console.error('Account ID is missing');
      wx.showToast({ title: '加载失败，缺少ID', icon: 'none' });
      wx.navigateBack();
      return;
    }
    this.setData({ accountId });
    this.loadAccountDetails(accountId);
  },

  async loadAccountDetails(accountId) {
    try {
      const allAccounts = await fileManager.readFile(FILE_PATH) || [];
      const account = allAccounts.find(acc => acc.id === accountId);

      if (account) {
        this.setData({
          account: { ...account },
          formData: { ...account },
          showPassword: account.showPassword === undefined ? true : account.showPassword,
          editFormShowPassword: true,
          statusIndex: this.data.statusOptions.indexOf(account.status)
        });
      } else {
        console.error('Account not found for ID:', accountId);
        wx.showToast({ title: '账号未找到', icon: 'none' });
        wx.navigateBack();
      }
    } catch (err) {
      console.error('加载账户详情失败:', err);
      wx.showToast({ title: '数据加载失败', icon: 'none' });
    }
  },

  toggleShowPassword() {
    this.setData({ showPassword: !this.data.showPassword });
  },

  toggleEditFormShowPassword() {
    this.setData({ editFormShowPassword: !this.data.editFormShowPassword });
  },

  handleInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value,
    });
  },

  bindStatusChange(e) {
    const index = e.detail.value;
    this.setData({
      statusIndex: index,
      [`formData.status`]: this.data.statusOptions[index],
    });
  },

  toggleEditMode() {
    if (!this.data.isEditMode) {
      this.setData({
        originalFormData: JSON.parse(JSON.stringify(this.data.formData)),
        isEditMode: true
      });
    } else {
      this.setData({ isEditMode: false });
    }
  },

  cancelEdit() {
    this.setData({
      formData: JSON.parse(JSON.stringify(this.data.originalFormData)),
      statusIndex: this.data.statusOptions.indexOf(this.data.originalFormData.status),
      editFormShowPassword: false,
      isEditMode: false,
    });
  },

  async saveChanges() {
    const { platformName, username, password } = this.data.formData;
    if (!platformName.trim() || !username.trim() || !password) {
      wx.showToast({ title: '平台、用户名和密码不能为空', icon: 'none' });
      return;
    }

    try {
      const allAccounts = await fileManager.readFile(FILE_PATH) || [];
      const accountIndex = allAccounts.findIndex(acc => acc.id === this.data.accountId);

      if (accountIndex > -1) {
        const updatedAccount = {
          ...allAccounts[accountIndex],
          ...this.data.formData,
          lastUpdated: new Date().toISOString().split('T')[0],
          showPassword: this.data.showPassword
        };
        
        allAccounts[accountIndex] = updatedAccount;
        await fileManager.writeFile(FILE_PATH, allAccounts);

        this.setData({
          account: { ...updatedAccount },
          isEditMode: false,
        });

        wx.showToast({ title: '保存成功', icon: 'success' });
        this.notifyParentUpdate();
      } else {
        wx.showToast({ title: '保存失败，账号未找到', icon: 'none' });
      }
    } catch (err) {
      console.error('保存账户失败:', err);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  confirmDeleteAccount() {
    wx.showModal({
      title: '确认删除',
      content: `确定要删除平台"${this.data.account.platformName}"的账号"${this.data.account.username}"吗？此操作不可撤销。`,
      confirmColor: '#fa5151',
      success: (res) => {
        if (res.confirm) {
          this.deleteAccount();
        }
      }
    });
  },

  async deleteAccount() {
    try {
      const allAccounts = await fileManager.readFile(FILE_PATH) || [];
      const updatedAccounts = allAccounts.filter(acc => acc.id !== this.data.accountId);

      if (allAccounts.length !== updatedAccounts.length) {
        await fileManager.writeFile(FILE_PATH, updatedAccounts);
        wx.showToast({ title: '删除成功', icon: 'success' });
        this.notifyParentDelete();
        wx.navigateBack();
      } else {
        wx.showToast({ title: '删除失败，账号未找到', icon: 'none' });
      }
    } catch (err) {
      console.error('删除账户失败:', err);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  notifyParentUpdate() {
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel) {
      eventChannel.emit('accountUpdated');
    }
  },

  notifyParentDelete() {
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel) {
      eventChannel.emit('accountDeleted');
    }
  },

  copyText(e) {
    const textToCopy = e.currentTarget.dataset.text;
    if (textToCopy) {
      wx.setClipboardData({
        data: textToCopy,
        success: function () {
          wx.showToast({
            title: '已复制',
            icon: 'success',
            duration: 1000
          });
        }
      });
    } else {
      wx.showToast({
        title: '无内容可复制',
        icon: 'none',
        duration: 1000
      });
    }
  },

 
});