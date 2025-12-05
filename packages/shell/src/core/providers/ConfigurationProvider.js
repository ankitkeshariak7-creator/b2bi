import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const ConfigurationContext = React.createContext();

const getLocale = (locales, locale) => {
  return locales.find((l) => l.localeCode === locale || l.localeCode.split('_')[0] === locale)?.localeCode || 'en_US';
};

const ConfigurationProvider = (props) => {
  const { i18n } = useTranslation();
  const [locale, setLocale] = useState(props.locale);
  const [sideNav, setSideNav] = useState(props.sideNavConfig || []);
  const [headerMenuList, setHeaderMenuList] = useState(props.headerMenuList || []);
  const [switcherItemList, setSwitcherItemList] = useState(props.switcherItemList || []);
  const [customHeaderPanelList, setCustomHeaderPanelList] = useState();
  const [handleAppRouteFn, setHandleAppRouteFn] = useState();

  const setModifiedSideNav = (sideNavList) => {
    const updateSideNav = (configList) => {
      return configList.map((sideNavItem) => {
        if (sideNavItem.children) {
          sideNavItem.children = updateSideNav(sideNavItem.children);
        }
        return {
          ...sideNavItem,
          label: sideNavItem.label.replace(/[\w-]+:sideNav\./g, 'app-side-nav:'),
          title: sideNavItem.title.replace(/[\w-]+:sideNav\./g, 'app-side-nav:')
        };
      });
    };

    setSideNav(updateSideNav(sideNavList));
  };

  useEffect(() => {
    const handleLanguageChange = (lng) => {
      const languageCode = lng.split('_')[0].split('-')[0];
      const dir = languageCode === 'ar' || languageCode === 'he' ? 'rtl' : 'ltr';
      document.documentElement.setAttribute('dir', dir);
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  React.useEffect(() => {
    i18n.changeLanguage(locale);
  }, [locale]);

  const value = {
    locales: props.locales,
    locale: locale,
    updateLocale: (e) => {
      const localeCode = getLocale(props.locales, e.target.value);
      if (localeCode !== locale) {
        setLocale(localeCode);
        i18n.changeLanguage(localeCode);
      }
    },
    sideNav,
    setSideNav: setModifiedSideNav,
    headerMenuList,
    setHeaderMenuList,
    switcherItemList,
    setSwitcherItemList,
    customHeaderPanelList,
    setCustomHeaderPanelList,
    handleAppRouteFn,
    setHandleAppRouteFn
  };
  return <ConfigurationContext.Provider value={value}>{props.children}</ConfigurationContext.Provider>;
};

const useConfiguration = () => {
  return React.useContext(ConfigurationContext);
};

export { ConfigurationContext, ConfigurationProvider, useConfiguration };
