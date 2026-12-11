import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {en,ar} from './messages.ts';
export const resources={ar:{translation:ar},en:{translation:en}};
export async function initLocale(locale:'ar'|'en'){if(!i18n.isInitialized)await i18n.use(initReactI18next).init({resources,lng:locale,fallbackLng:'en',interpolation:{escapeValue:false}});else await i18n.changeLanguage(locale);return i18n;}
export default i18n;
