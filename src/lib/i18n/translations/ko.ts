// Korean — machine-assisted core translation; review by a native speaker before launch.
export default {
  common: {
    save: '저장', cancel: '취소', edit: '편집', add: '추가', remove: '삭제',
    send: '보내기', post: '게시', loading: '불러오는 중…', back: '뒤로', next: '다음',
    finish: '완료', continue: '계속', logout: '로그아웃', follow: '팔로우', following: '팔로잉',
    message: '메시지', block: '차단', unblock: '차단 해제', report: '신고', search: '검색',
  },
  tabs: { home: '홈', board: '게시판', search: '검색', profile: '프로필' },
  auth: {
    brand: 'Atelier', welcomeBack: '다시 오신 것을 환영합니다', email: '이메일', password: '비밀번호',
    confirmPassword: '비밀번호 확인', login: '로그인', createAccount: '계정 만들기',
    forgotPassword: '비밀번호를 잊으셨나요?', signupTitle: '계정 만들기',
    ageNotice: 'Atelier를 사용하려면 만 18세 이상이어야 합니다.',
    alreadyHaveAccount: '이미 계정이 있으신가요? 로그인', resetTitle: '비밀번호 재설정',
    resetHelp: '이메일을 입력하면 재설정 링크를 보내드립니다.',
    sendResetLink: '링크 보내기', resetSent: '재설정 링크는 이메일에서 확인하세요.',
    backToLogin: '로그인으로 돌아가기',
  },
  settings: {
    title: '설정', myHobbies: '내 취미', atelierPlus: 'Atelier Plus', privacy: '개인정보',
    blockedUsers: '차단한 사용자', account: '계정 및 보안', language: '언어',
  },
  language: { title: '언어', help: '언어를 선택하세요. 번역되지 않은 텍스트는 영어로 표시됩니다.' },
} as const;
