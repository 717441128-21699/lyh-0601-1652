export default defineAppConfig({
  pages: [
    'pages/policies/index',
    'pages/assets/index',
    'pages/claims/index',
    'pages/reminders/index',
    'pages/statistics/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165DFF',
    navigationBarTitleText: '企业资产保险管理',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F6F7'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#165DFF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/policies/index',
        text: '保单列表'
      },
      {
        pagePath: 'pages/assets/index',
        text: '资产关联'
      },
      {
        pagePath: 'pages/claims/index',
        text: '理赔登记'
      },
      {
        pagePath: 'pages/reminders/index',
        text: '到期提醒'
      },
      {
        pagePath: 'pages/statistics/index',
        text: '统计汇总'
      }
    ]
  }
})
