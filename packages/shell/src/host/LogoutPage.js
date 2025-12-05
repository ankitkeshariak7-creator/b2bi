import React, { useState, useEffect } from 'react';
import { Theme, Header, HeaderName, HeaderGlobalBar, HeaderGlobalAction, Form, TextInput, Button, Checkbox } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { ConfigurationProvider } from '../core';
import './LogoutPage.scss';

const Logout = ({ locales, locale, onRelogin }) => {
  const { t } = useTranslation();
  const [logoutReason, setLogoutReason] = useState('');
  const [logoutState, setLogoutState] = useState('');

  useEffect(() => {
    const state = new URLSearchParams(window.location.search).get('state');
    console.log('Logout state:', state);
    const data = JSON.parse(window.localStorage.getItem(`oidc.${state}`) || '{}');
    setLogoutReason(data.data?.reason);
    setLogoutState(data.data);
  }, []);

  return (
    <ConfigurationProvider locales={locales} locale={locale}>
      <div className="container">
        <Theme theme="g100">
          <Header aria-label={t('productName')}>
            <HeaderName href="#" prefix={t('appPrefix')}>
              {t('appName')}
            </HeaderName>
            <HeaderGlobalBar>
            </HeaderGlobalBar>
          </Header>
        </Theme>
        <div className="logout-page-content">
          <Theme className="logout-container" theme="g10">
            <div className="b2bi--app-title cds--type-heading-04">{t('productName')}</div>
            <div className="b2bi--logout-content">
              <div className="b2bi--app-title">{t('shell:logout.logged_out_title')}</div>
              <div className="b2bi--logout-message">{t('shell:logout.logout_message', { appName: t('productName') })}</div>
              <div className="b2bi--relogin-message">{t('shell:logout.relogin_message')}</div>
              <div>
                <Button
                  id="relogin"
                  onClick={() => {
                    onRelogin(logoutState);
                  }}
                >
                  {t('shell:logout.relogin_action')}
                </Button>
              </div>
            </div>
            <div className="b2bi--copyright">{t(`appCopyright`)}</div>
          </Theme>
        </div>
      </div>
    </ConfigurationProvider>
  );
};

export default Logout;
