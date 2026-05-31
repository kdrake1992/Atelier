import de from './de';
import en from './en';
import es from './es';
import fr from './fr';
import it from './it';
import ja from './ja';
import ko from './ko';
import ptBR from './pt-BR';
import ru from './ru';
import zhHans from './zh-Hans';
import zhHant from './zh-Hant';

// Languages in LOCALES without an entry here fall back to English per-key.
export const resources = {
  en: { translation: en },
  es: { translation: es },
  fr: { translation: fr },
  de: { translation: de },
  it: { translation: it },
  'pt-BR': { translation: ptBR },
  ru: { translation: ru },
  ja: { translation: ja },
  ko: { translation: ko },
  'zh-Hans': { translation: zhHans },
  'zh-Hant': { translation: zhHant },
};
