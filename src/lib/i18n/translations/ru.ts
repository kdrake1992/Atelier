// Russian — machine-assisted core translation; review by a native speaker before launch.
export default {
  common: {
    save: 'Сохранить', cancel: 'Отмена', edit: 'Изменить', add: 'Добавить', remove: 'Удалить',
    send: 'Отправить', post: 'Опубликовать', loading: 'Загрузка…', back: 'Назад', next: 'Далее',
    finish: 'Готово', continue: 'Продолжить', logout: 'Выйти', follow: 'Подписаться',
    following: 'Вы подписаны', message: 'Сообщение', block: 'Заблокировать', unblock: 'Разблокировать',
    report: 'Пожаловаться', search: 'Поиск',
  },
  tabs: { home: 'Главная', board: 'Доска', search: 'Поиск', profile: 'Профиль' },
  auth: {
    brand: 'Atelier', welcomeBack: 'С возвращением', email: 'Эл. почта', password: 'Пароль',
    confirmPassword: 'Подтвердите пароль', login: 'Войти', createAccount: 'Создать аккаунт',
    forgotPassword: 'Забыли пароль?', signupTitle: 'Создайте аккаунт',
    ageNotice: 'Чтобы пользоваться Atelier, вам должно быть не менее 18 лет.',
    alreadyHaveAccount: 'Уже есть аккаунт? Войти', resetTitle: 'Сброс пароля',
    resetHelp: 'Введите эл. почту, и мы пришлём ссылку для сброса.',
    sendResetLink: 'Отправить ссылку', resetSent: 'Проверьте почту — там ссылка для сброса.',
    backToLogin: 'Вернуться ко входу',
  },
  settings: {
    title: 'Настройки', myHobbies: 'Мои увлечения', atelierPlus: 'Atelier Plus', privacy: 'Конфиденциальность',
    blockedUsers: 'Заблокированные', account: 'Аккаунт и безопасность', language: 'Язык',
  },
  language: { title: 'Язык', help: 'Выберите язык. Непереведённый текст отображается на английском.' },
} as const;
