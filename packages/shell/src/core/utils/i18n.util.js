import { useTranslation } from 'react-i18next';

const I18nUtil = () => {
  const { t } = useTranslation();

  return {
    t: t
  };
};


export { I18nUtil }