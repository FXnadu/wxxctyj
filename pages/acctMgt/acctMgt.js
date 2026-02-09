// pages/acctMgt/acctMgt.js
const fileManager = require('../../utils/fileManager');
const FILE_PATH = `${wx.env.USER_DATA_PATH}/virtualAccounts.json`;

Page({
  data: {
    searchKeyword: '',
    allAccounts: [],
    groupedAccounts: [],
    activeFilter: 'all',
    usingCount: 0,
    disabledCount: 0,
    totalCount: 0,
    sortOptions: [
      { key: 'lastUpdatedDesc', text: '最近更新' },
      { key: 'platformNameAsc', text: '平台名称 (A-Z)' },
    ],
    currentSortKey: 'lastUpdatedDesc',
    currentSortText: '最近更新',
    platformExpandState: {},
    initialSampleAccounts: [
      { id: '1', platformName: '视频平台A', username: 'user1@example.com', password: 'password123', remarks: '家庭共享大会员', boundInfo: '13800138000', status: '使用中', lastUpdated: '2024-07-15', showPassword: true },
      { id: '2', platformName: '游戏平台B', username: 'gamerX', password: 'mygamepassword', remarks: '主账号', boundInfo: 'user1@example.com', status: '使用中', lastUpdated: '2024-07-10', showPassword: true },
      { id: '3', platformName: '视频平台A', username: 'user2_vip', password: 'anotherPassword', remarks: '个人小号', boundInfo: '', status: '使用中', lastUpdated: '2024-07-12', showPassword: true },
      { id: '4', platformName: '论坛C', username: 'forumFan', password: 'securePassword1', remarks: '技术论坛', boundInfo: 'myemail@example.com', status: '已停用', lastUpdated: '2024-06-01', showPassword: true },
      { id: '5', platformName: '视频平台D', username: 'movieLover', password: 'cinemaTime', remarks: '', boundInfo: '13900139000', status: '使用中', lastUpdated: '2024-07-14', showPassword: true },
      { id: '6', platformName: '游戏平台B', username: 'altGamer', password: 'altPassword', remarks: '小号', boundInfo: '', status: '已停用', lastUpdated: '2024-01-20', showPassword: true },
    ]
  },

  onLoad(options) {
    this.setData({
      currentSortText: this.data.sortOptions.find(opt => opt.key === this.data.currentSortKey).text
    });
  },

  onShow() {
    this.loadAccountsFromFile();
  },

  async loadAccountsFromFile() {
    try {
      // 1. 检查文件是否存在
      const fileExists = await fileManager.fileExists(FILE_PATH);
      let storedAccounts = [];
      
      // 2. 文件存在时读取内容
      if (fileExists) {
        storedAccounts = await fileManager.readFile(FILE_PATH);
      }
      
      // 3. 处理文件不存在或内容为空的情况
      if (!storedAccounts || storedAccounts.length === 0) {
        if (this.data.allAccounts.length === 0) {
          // 首次加载且无数据，使用示例数据
          storedAccounts = this.data.initialSampleAccounts;
          await fileManager.writeFile(FILE_PATH, storedAccounts);
          wx.showToast({ title: '已初始化示例数据', icon: 'none' });
        } else {
          // 使用当前内存中的数据
          storedAccounts = this.data.allAccounts;
        }
      }
      
      // 4. 更新页面数据
      this.setData({ allAccounts: storedAccounts });
      this.applyFiltersAndSort();
      
    } catch (err) {
      console.error('账户数据加载失败:', err);
      
      // 5. 错误处理：回退策略
      if (this.data.allAccounts.length > 0) {
        // 使用现有内存数据
        wx.showToast({ title: '使用缓存数据', icon: 'none' });
        this.applyFiltersAndSort();
      } else {
        // 使用示例数据
        wx.showToast({ title: '使用示例数据', icon: 'none' });
        this.setData({ allAccounts: this.data.initialSampleAccounts });
        this.applyFiltersAndSort();
      }
    }
  },

  applyFiltersAndSort: function () {
    this.processAccounts();
  },

  processAccounts: function () {
    let accountsToProcess = [...this.data.allAccounts];

    if (this.data.activeFilter === 'using') {
      accountsToProcess = accountsToProcess.filter(acc => acc.status === '使用中');
    } else if (this.data.activeFilter === 'disabled') {
      accountsToProcess = accountsToProcess.filter(acc => acc.status === '已停用');
    }

    const keyword = this.data.searchKeyword.toLowerCase();
    if (keyword) {
      accountsToProcess = accountsToProcess.filter(acc =>
        acc.platformName.toLowerCase().includes(keyword) ||
        (acc.remarks && acc.remarks.toLowerCase().includes(keyword))
      );
    }

    switch (this.data.currentSortKey) {
      case 'lastUpdatedDesc':
        accountsToProcess.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
        break;
      case 'platformNameAsc':
        accountsToProcess.sort((a, b) => a.platformName.localeCompare(b.platformName));
        break;
    }

    const grouped = {};
    const newPlatformExpandState = { ...this.data.platformExpandState };

    accountsToProcess.forEach(account => {
      if (!grouped[account.platformName]) {
        grouped[account.platformName] = {
          platformName: account.platformName,
          accounts: [],
          expanded: newPlatformExpandState[account.platformName] === undefined ? true : newPlatformExpandState[account.platformName]
        };
        if (newPlatformExpandState[account.platformName] === undefined) {
          newPlatformExpandState[account.platformName] = true;
        }
      }
      grouped[account.platformName].accounts.push({ ...account });
    });

    const groupedAccountsArray = Object.values(grouped);
    if (this.data.currentSortKey === 'platformNameAsc') {
      groupedAccountsArray.sort((a, b) => a.platformName.localeCompare(b.platformName));
    }

    const usingCount = this.data.allAccounts.filter(acc => acc.status === '使用中').length;
    const disabledCount = this.data.allAccounts.filter(acc => acc.status === '已停用').length;

    this.setData({
      groupedAccounts: groupedAccountsArray,
      usingCount: usingCount,
      disabledCount: disabledCount,
      totalCount: this.data.allAccounts.length,
      platformExpandState: newPlatformExpandState
    });
  },

  onSearchInput: function (e) {
    this.setData({
      searchKeyword: e.detail.value,
    });
    this.applyFiltersAndSort();
  },

  onFilterChange: function (e) {
    this.setData({
      activeFilter: e.currentTarget.dataset.filter,
    });
    this.applyFiltersAndSort();
  },

  onSortChange: function (e) {
    const selectedSortOption = this.data.sortOptions[e.detail.value];
    this.setData({
      currentSortKey: selectedSortOption.key,
      currentSortText: selectedSortOption.text
    });
    this.applyFiltersAndSort();
  },

  togglePlatform: function (e) {
    const platformName = e.currentTarget.dataset.platformname;
    const newExpandState = { ...this.data.platformExpandState };
    const currentPlatformGroup = this.data.groupedAccounts.find(p => p.platformName === platformName);
    if (currentPlatformGroup) {
      newExpandState[platformName] = !currentPlatformGroup.expanded;
    } else {
      newExpandState[platformName] = !newExpandState[platformName];
    }

    this.setData({
      platformExpandState: newExpandState
    });
    this.applyFiltersAndSort();
  },

  async togglePassword(e) {
    const { platformname, accountid } = e.currentTarget.dataset;
    const newAllAccounts = this.data.allAccounts.map(acc => {
      if (acc.id === accountid && acc.platformName === platformname) {
        return { ...acc, showPassword: !acc.showPassword };
      }
      return acc;
    });
    
    try {
      await fileManager.writeFile(FILE_PATH, newAllAccounts);
      this.setData({ allAccounts: newAllAccounts });
      this.applyFiltersAndSort();
    } catch (err) {
      console.error('密码状态保存失败:', err);
      wx.showToast({ title: '状态保存失败', icon: 'none' });
    }
  },

  copyText: function (e) {
    const textToCopy = e.currentTarget.dataset.text;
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
  },

  navigateToAddAccount: function () {
    wx.navigateTo({
      url: '/pages/acctMgt-add/acctMgt-add',
      events: {
        accountAdded: () => {
          this.loadAccountsFromFile();
        }
      }
    });
  },

  navigateToDetail: function (e) {
    const accountId = e.currentTarget.dataset.id;
    if (!accountId) {
      console.error('navigateToDetail: accountId is missing');
      return;
    }
    wx.navigateTo({
      url: `/pages/acctMgt-detail/acctMgt-detail?id=${accountId}`,
      events: {
        accountUpdated: () => {
          this.loadAccountsFromFile();
        },
        accountDeleted: () => {
          this.loadAccountsFromFile();
        }
      },
      fail: function (err) {
        console.error('跳转失败:', err);
        wx.showToast({ title: '页面跳转失败', icon: 'none' });
      }
    });
  },
});