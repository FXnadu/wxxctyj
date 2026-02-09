Page({
  data: {
    activeTab: 'multi',
    // 两队模式数据
    scoreLeft: 0,
    scoreRight: 0,
    teamLeftName: '红队',
    teamRightName: '蓝队',
    savedScores: [],
    winLeft: 0,
    winRight: 0,
    
    // 多队模式数据
    teams: [],
    bgClasses: ['color-1', 'color-2', 'color-3', 'color-4', 'color-5', 'color-6', 'color-7'],
    dotColors: [
      '#FF5252', '#FF4081', '#E040FB', '#7C4DFF', '#536DFE', '#448AFF',
      '#40C4FF', '#18FFFF', '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41',
      '#FFFF00', '#FFD740', '#FFAB40', '#FF6E40'
    ]
  },

  onLoad() {
    const initialTeams = [
      this.createTeam(1, 'Team1'),
      this.createTeam(2, 'Team2'),
      this.createTeam(3, 'Team3')
    ];
    this.setData({ teams: initialTeams }, () => {
      this.calculateRanks();
    });
  },

  createTeam(id, name) {
    return {
      id,
      name,
      score: 0,
      color: this.getRandomDotColor(),
      colorClass: this.getRandomBgClass(),
      rank: 0,
      tie: false
    };
  },

  getRandomBgClass() {
    return this.data.bgClasses[Math.floor(Math.random() * this.data.bgClasses.length)];
  },

  getRandomDotColor() {
    return this.data.dotColors[Math.floor(Math.random() * this.data.dotColors.length)];
  },

  switchTab(e) {
    this.setData({
      activeTab: e.currentTarget.dataset.tab
    });
  },

  // 两队模式 - 增加分数
  increaseScore(e) {
    const team = e.currentTarget.dataset.team;
    if (team === 'left' && this.data.scoreLeft < 999) {
      this.setData({ scoreLeft: this.data.scoreLeft + 1 });
    } else if (team === 'right' && this.data.scoreRight < 999) {
      this.setData({ scoreRight: this.data.scoreRight + 1 });
    }
  },

  // 两队模式 - 减少分数
  decreaseScore(e) {
    const team = e.currentTarget.dataset.team;
    if (team === 'left' && this.data.scoreLeft > 0) {
      this.setData({ scoreLeft: this.data.scoreLeft - 1 });
    } else if (team === 'right' && this.data.scoreRight > 0) {
      this.setData({ scoreRight: this.data.scoreRight - 1 });
    }
  },

  // 两队模式 - 重置当前分数
  resetScores() {
    this.setData({
      scoreLeft: 0,
      scoreRight: 0
    });
  },

  // 多队模式 - 重置所有分数
  resetAllScores() {
    const resetTeams = this.data.teams.map(team => {
      return {...team, score: 0};
    });
    this.setData({
      teams: resetTeams
    }, () => {
      this.calculateRanks();
    });
  },

  // 两队模式 - 更新队伍名称
  updateTeamName(e) {
    const team = e.currentTarget.dataset.team;
    const value = e.detail.value;
    if (team === 'left') {
      this.setData({ teamLeftName: value });
    } else {
      this.setData({ teamRightName: value });
    }
  },

  // 多队模式 - 增加分数
  increaseMultiScore(e) {
    const id = e.currentTarget.dataset.id;
    const teams = this.data.teams.map(team => {
      if (team.id === id && team.score < 999) {
        team.score += 1;
      }
      return team;
    });
    this.setData({ teams }, () => {
      this.calculateRanks();
    });
  },

  // 多队模式 - 减少分数
  decreaseMultiScore(e) {
    const id = e.currentTarget.dataset.id;
    const teams = this.data.teams.map(team => {
      if (team.id === id && team.score > 0) {
        team.score -= 1;
      }
      return team;
    });
    this.setData({ teams }, () => {
      this.calculateRanks();
    });
  },

  // 多队模式 - 更新队伍名称
  updateMultiTeamName(e) {
    const id = e.currentTarget.dataset.id;
    const value = e.detail.value;
    const teams = this.data.teams.map(team => {
      if (team.id === id) {
        team.name = value;
      }
      return team;
    });
    this.setData({ teams });
  },

  // 多队模式 - 删除队伍
  deleteTeam(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      teams: this.data.teams.filter(team => team.id !== id)
    }, () => {
      this.calculateRanks();
    });
  },

  // 多队模式 - 添加队伍
  addTeam() {
    const newId = this.data.teams.length > 0 ? Math.max(...this.data.teams.map(t => t.id)) + 1 : 1;
    const newTeam = this.createTeam(newId, `Team${newId}`);
    this.setData({
      teams: [...this.data.teams, newTeam]
    }, () => {
      this.calculateRanks();
    });
  },

  // 多队模式 - 计算排名
  calculateRanks() {
    const scoreMap = {};
    this.data.teams.forEach(team => {
      if (!scoreMap[team.score]) {
        scoreMap[team.score] = [];
      }
      scoreMap[team.score].push(team.id);
    });
    
    const scores = Object.keys(scoreMap).map(Number).sort((a, b) => b - a);
    
    const teamsWithRank = this.data.teams.map(team => {
      const rank = scores.indexOf(team.score) + 1;
      const isTie = rank <= 3 && scoreMap[team.score].length > 1;
      return {
        ...team,
        rank,
        tie: isTie
      };
    });
    
    this.setData({ teams: teamsWithRank });
  },

  // 多队模式 - 显示前三名概览
  showRankOverview() {
    const ranks = {1: [], 2: [], 3: []};
    
    this.data.teams.forEach(team => {
      if (team.rank <= 3) {
        ranks[team.rank].push(team.name);
      }
    });
    
    wx.showModal({
      title: '前三名概览',
      content: `🥇 第一名: ${ranks[1].join('、') || '无'}\n\n🥈 第二名: ${ranks[2].join('、') || '无'}\n\n🥉 第三名: ${ranks[3].join('、') || '无'}`,
      showCancel: false,
      confirmText: '确定'
    });
  },

  // 两队模式 - 保存当前比分
  saveScore() {
    const newScore = {
      left: this.data.scoreLeft,
      right: this.data.scoreRight
    };
    
    let winLeft = this.data.winLeft;
    let winRight = this.data.winRight;
    if (this.data.scoreLeft > this.data.scoreRight) {
      winLeft += 1;
    } else if (this.data.scoreRight > this.data.scoreLeft) {
      winRight += 1;
    }
    
    this.setData({
      savedScores: [...this.data.savedScores, newScore],
      winLeft: winLeft,
      winRight: winRight,
      scoreLeft: 0,
      scoreRight: 0
    });
  },

  // 两队模式 - 移除单条比分记录
  removeScore(e) {
    const index = e.currentTarget.dataset.index;
    const newScores = [...this.data.savedScores];
    newScores.splice(index, 1);
    
    let winLeft = 0;
    let winRight = 0;
    newScores.forEach(score => {
      if (score.left > score.right) winLeft++;
      else if (score.right > score.left) winRight++;
    });
    
    this.setData({
      savedScores: newScores,
      winLeft: winLeft,
      winRight: winRight
    });
  },

  // 两队模式 - 清除所有比分记录
  clearAllScores() {
    this.setData({
      savedScores: [],
      winLeft: 0,
      winRight: 0
    });
  }
});
