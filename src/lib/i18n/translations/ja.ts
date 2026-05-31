// Japanese — machine-assisted core translation; review by a native speaker before launch.
export default {
  common: {
    save: '保存', cancel: 'キャンセル', edit: '編集', add: '追加', remove: '削除',
    send: '送信', post: '投稿', loading: '読み込み中…', back: '戻る', next: '次へ',
    finish: '完了', continue: '続ける', logout: 'ログアウト', follow: 'フォロー',
    following: 'フォロー中', message: 'メッセージ', block: 'ブロック', unblock: 'ブロック解除',
    report: '報告', search: '検索',
  },
  tabs: { home: 'ホーム', board: '掲示板', search: '検索', profile: 'プロフィール' },
  auth: {
    brand: 'Atelier', welcomeBack: 'おかえりなさい', email: 'メールアドレス', password: 'パスワード',
    confirmPassword: 'パスワードの確認', login: 'ログイン', createAccount: 'アカウント作成',
    forgotPassword: 'パスワードをお忘れですか？', signupTitle: 'アカウントを作成',
    ageNotice: 'Atelier を利用するには18歳以上である必要があります。',
    alreadyHaveAccount: 'すでにアカウントをお持ちですか？ ログイン', resetTitle: 'パスワードのリセット',
    resetHelp: 'メールアドレスを入力すると、リセット用リンクを送信します。',
    sendResetLink: 'リンクを送信', resetSent: 'リセット用リンクをメールでご確認ください。',
    backToLogin: 'ログインに戻る',
  },
  settings: {
    title: '設定', myHobbies: 'マイ趣味', atelierPlus: 'Atelier Plus', privacy: 'プライバシー',
    blockedUsers: 'ブロックしたユーザー', account: 'アカウントとセキュリティ', language: '言語',
  },
  language: { title: '言語', help: '言語を選択してください。未翻訳のテキストは英語で表示されます。' },
} as const;
