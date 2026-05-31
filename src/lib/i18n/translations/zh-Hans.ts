// Simplified Chinese — machine-assisted core translation; review by a native speaker before launch.
export default {
  common: {
    save: '保存', cancel: '取消', edit: '编辑', add: '添加', remove: '移除',
    send: '发送', post: '发布', loading: '加载中…', back: '返回', next: '下一步',
    finish: '完成', continue: '继续', logout: '退出登录', follow: '关注', following: '已关注',
    message: '消息', block: '屏蔽', unblock: '取消屏蔽', report: '举报', search: '搜索',
  },
  tabs: { home: '主页', board: '社区', search: '搜索', profile: '我的' },
  auth: {
    brand: 'Atelier', welcomeBack: '欢迎回来', email: '电子邮箱', password: '密码',
    confirmPassword: '确认密码', login: '登录', createAccount: '创建账号',
    forgotPassword: '忘记密码？', signupTitle: '创建你的账号',
    ageNotice: '你必须年满 18 岁才能使用 Atelier。',
    alreadyHaveAccount: '已有账号？登录', resetTitle: '重置密码',
    resetHelp: '输入你的邮箱，我们会发送重置链接。',
    sendResetLink: '发送链接', resetSent: '请查收邮件中的重置链接。', backToLogin: '返回登录',
  },
  settings: {
    title: '设置', myHobbies: '我的爱好', atelierPlus: 'Atelier Plus', privacy: '隐私',
    blockedUsers: '已屏蔽用户', account: '账号与安全', language: '语言',
  },
  language: { title: '语言', help: '选择你的语言。未翻译的文本将显示为英文。' },
} as const;
