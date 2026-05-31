// Traditional Chinese — machine-assisted core translation; review by a native speaker before launch.
export default {
  common: {
    save: '儲存', cancel: '取消', edit: '編輯', add: '新增', remove: '移除',
    send: '傳送', post: '發布', loading: '載入中…', back: '返回', next: '下一步',
    finish: '完成', continue: '繼續', logout: '登出', follow: '追蹤', following: '追蹤中',
    message: '訊息', block: '封鎖', unblock: '解除封鎖', report: '檢舉', search: '搜尋',
  },
  tabs: { home: '首頁', board: '社群', search: '搜尋', profile: '個人' },
  auth: {
    brand: 'Atelier', welcomeBack: '歡迎回來', email: '電子郵件', password: '密碼',
    confirmPassword: '確認密碼', login: '登入', createAccount: '建立帳號',
    forgotPassword: '忘記密碼？', signupTitle: '建立你的帳號',
    ageNotice: '你必須年滿 18 歲才能使用 Atelier。',
    alreadyHaveAccount: '已有帳號？登入', resetTitle: '重設密碼',
    resetHelp: '輸入你的電子郵件，我們會寄送重設連結。',
    sendResetLink: '傳送連結', resetSent: '請查看電子郵件中的重設連結。', backToLogin: '返回登入',
  },
  settings: {
    title: '設定', myHobbies: '我的興趣', atelierPlus: 'Atelier Plus', privacy: '隱私',
    blockedUsers: '已封鎖的使用者', account: '帳號與安全', language: '語言',
  },
  language: { title: '語言', help: '選擇你的語言。未翻譯的文字會以英文顯示。' },
} as const;
