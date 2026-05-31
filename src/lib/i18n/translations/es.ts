// Spanish — machine-assisted core translation; review by a native speaker before launch.
// Untranslated keys fall back to English (en.ts) automatically.
export default {
  common: {
    save: 'Guardar', cancel: 'Cancelar', edit: 'Editar', add: 'Añadir', remove: 'Quitar',
    send: 'Enviar', post: 'Publicar', loading: 'Cargando…', back: 'Atrás', next: 'Siguiente',
    finish: 'Finalizar', continue: 'Continuar', logout: 'Cerrar sesión', follow: 'Seguir',
    following: 'Siguiendo', message: 'Mensaje', block: 'Bloquear', unblock: 'Desbloquear',
    report: 'Denunciar', search: 'Buscar',
  },
  tabs: { home: 'Inicio', board: 'Tablón', search: 'Buscar', profile: 'Perfil' },
  auth: {
    brand: 'Atelier', welcomeBack: 'Bienvenido de nuevo', email: 'Correo electrónico',
    password: 'Contraseña', confirmPassword: 'Confirmar contraseña', login: 'Iniciar sesión',
    createAccount: 'Crear cuenta', forgotPassword: '¿Olvidaste tu contraseña?',
    signupTitle: 'Crea tu cuenta', ageNotice: 'Debes tener 18 años o más para usar Atelier.',
    alreadyHaveAccount: '¿Ya tienes una cuenta? Inicia sesión', resetTitle: 'Restablecer contraseña',
    resetHelp: 'Introduce tu correo y te enviaremos un enlace para restablecerla.',
    sendResetLink: 'Enviar enlace', resetSent: 'Revisa tu correo para el enlace de restablecimiento.',
    backToLogin: 'Volver a iniciar sesión',
  },
  settings: {
    title: 'Ajustes', myHobbies: 'Mis aficiones', atelierPlus: 'Atelier Plus', privacy: 'Privacidad',
    blockedUsers: 'Usuarios bloqueados', account: 'Cuenta y seguridad', language: 'Idioma',
  },
  language: { title: 'Idioma', help: 'Elige tu idioma. El texto sin traducir aparece en inglés.' },
} as const;
