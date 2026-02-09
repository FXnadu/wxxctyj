
module.exports = {
  // 转发给朋友
  onShareAppMessage(config = {}) {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    
    return Object.assign({
      title: '糖盐纪',
      path: `/${currentPage.route}`,
      imageUrl: '/image/WechatIMG153.jpg'
    }, config)
  },

  // 分享到朋友圈
  onShareTimeline(config = {}) {
    return Object.assign({
      title: '糖盐纪',
      query: `path=/${getCurrentPages().pop().route}`,
      imageUrl: '/image/WechatIMG153.jpg'
    }, config)
  }
}
