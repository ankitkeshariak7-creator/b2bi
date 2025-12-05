import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';
import { pseudoPostProcessor } from './i18n-pseudo';
import { resolveCommonPostProcessor } from './i18n-common-postprocessor';

const initI18n = ({ ns, defaultNS, supportedLngs, lng = 'en_US', ...props }) => {
  const lngParam = new URLSearchParams(window.location.search).get('lng');
  const localeToSet = lngParam || lng;
  i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(pseudoPostProcessor)
    .use(resolveCommonPostProcessor)
    .use(initReactI18next)
    // init i18next
    // for all options read: https://www.i18next.com/overview/configuration-options
    .init({
      fallbackLng: 'en_US',
      lng: localeToSet,
      ns: ns,
      defaultNS: defaultNS,
      supportedLngs: supportedLngs || ['de_DE', 'zh_Hans', 'zh_Hant', 'en_US', 'es_ES', 'fr_FR', 'it_IT', 'ja_JP', 'ko', 'nl_NL', 'pt_BR', 'tr_TR', 'tt_US'],
      debug: true,
      appendNamespaceToMissingKey: false,
      load: 'currentOnly',
      backend: {
        // for all available options read the backend's repository readme file
        loadPath: function (lng, ns) {
          return 'locales/{{ns}}/{{lng}}.json';
        }
      },
      postProcess: ['resolveCommon'],
      interpolation: {
        escapeValue: false // not needed for react as it escapes by default,
      }
    });

  const params = new URLSearchParams(window.location.search);
  if (params.get('pseudo') === 'true' && i18n.options.lng === 'en_US') {
    i18n.options.postProcess = ['pseudo', 'resolveCommon'];
  }
};
export default initI18n;
