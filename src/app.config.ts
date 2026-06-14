export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/wordbank/index',
    'pages/mine/index',
    'pages/admin/index',
    'pages/payment/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165dff',
    navigationBarTitleText: '违禁词检测',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#165dff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '违禁检测'
      },
      {
        pagePath: 'pages/wordbank/index',
        text: '词库管理'
      },
      {
        pagePath: 'pages/mine/index',
        text: '个人中心'
      },
      {
        pagePath: 'pages/admin/index',
        text: '管理后台'
      }
    ]
  }
})
