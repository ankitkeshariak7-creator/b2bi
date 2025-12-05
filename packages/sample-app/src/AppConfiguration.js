import React, { useEffect } from 'react';
import { Logout, Password, CustomerService, UserProfile, UserSettings, Help, Enterprise } from '@carbon/icons-react';
import Shell from '@b2bi/shell';
import { useTranslation } from 'react-i18next';
import { sideNavConfig } from './modules/sideNav';
import DataLoaderConfig from './modules/UserSession/DataLoaderConfig';

const InitialsCircle = ({ name }) => {
  // Function to get initials from the name
  const getInitials = (name = '') => {
    const nameArray = name.split(' ');
    const initials = nameArray
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
    return initials;
  };

  return <div className="initials-circle">{getInitials(name)}</div>;
};

const AppConfiguration = ({ children, ...props }) => {
  const { setSideNav, setHeaderMenuList, setSwitcherItemList, setCustomHeaderPanelList } = Shell.useConfiguration();
  const { setGlobalDataConfig } = Shell.useDataService();
  const { organizationContext, appContext, userContext, setHomeRoute, appConfig } = Shell.useApplicationInfo();
  const { setInterceptor } = Shell.useDataService();
  const { oidcUser, logout, userManager } = Shell.useAuth();
  const { t } = useTranslation();
  const modelUtil = Shell.ModalUtil();

  useEffect(() => {
    setSideNav([...sideNavConfig/*, ...Shell.sideNavConfig*/]);
  }, [organizationContext]);

  useEffect(() => {
    setSwitcherItemList([
      {
        id: 'userInfo',
        ariaLabel: t('sfg:switcherItems.userInfo'),
        // TODO: Need to get the user details after Identity service integration and show user info below
        content: (
          <div className="sfg--user-profile">
            <InitialsCircle name={userContext.userName}></InitialsCircle>
            <div className="sfg--user-profile-name">
              <Shell.DataText as="div" value={userContext.userName}></Shell.DataText>
              <Shell.DataText as="div" value={'Administrator'}></Shell.DataText>
            </div>
          </div>
        )
      },
      {
        id: 'viewProfile',
        ariaLabel: t('sfg:switcherItems.viewProfile'),
        icon: UserProfile,
        label: t('sfg:switcherItems.viewProfile'),
        onAction: () => {}
      },
      {
        id: 'appActionsDivider',
        divider: true
      },
      {
        id: 'help',
        ariaLabel: t('sfg:switcherItems.help'),
        icon: Help,
        label: t('sfg:switcherItems.help'),
        onAction: () => {}
      },
      {
        id: 'preferences',
        ariaLabel: t('sfg:switcherItems.preferences'),
        icon: UserSettings,
        label: t('sfg:switcherItems.preferences'),
        onAction: () => {
          modelUtil.showPageModal('SHELL.UPDATE_THEME', { user: { userKey: userContext.userKey } });
        }
      },
      {
        id: 'contactSupport',
        ariaLabel: t('sfg:switcherItems.contactSupport'),
        icon: CustomerService,
        label: t('sfg:switcherItems.contactSupport'),
        onAction: () => {}
      },
      {
        id: 'userInfoDivider',
        divider: true
      },
      {
        id: 'changePassword',
        ariaLabel: t('sfg:switcherItems.changePassword'),
        icon: Password,
        label: t('sfg:switcherItems.changePassword'),
        onAction: () => {
          modelUtil.showPageModal('USER.CHANGE_PASSWORD', { user: { userKey: userContext.userKey } });
        }
      },
      {
        id: 'appActionsDivider',
        divider: true
      },
      {
        id: 'signOut',
        ariaLabel: t('sfg:switcherItems.signOut'),
        icon: Logout,
        label: t('sfg:switcherItems.signOut'),
        onAction: () => {
          logout();
        }
      }
    ]);

    setGlobalDataConfig(DataLoaderConfig);
    
    /* eslint-disable-next-line */
  }, [appContext]);

  useEffect(() => {
    if (oidcUser) {
      const addSFGHeaders = (headers) => {
        const rHeaders = headers ? headers : {};
        rHeaders['Authorization'] = `${oidcUser.token_type} ${oidcUser.access_token}`;
        //rHeaders['Content-Type'] = 'application/json';
        // rHeaders['Accept'] = 'application/json';
        return rHeaders;
      };
      setInterceptor('SFG_API_V2', {
        request: (config) => {
          if (config.url?.startsWith('/api')) {
            config.headers = addSFGHeaders(config.headers);
            config.baseURL = appConfig.backend.baseUrl;
          }
          return config;
        },
        response: async (response) => {
          if (response && response.status === 401) {
            console.log('401 detected - Invalid or expired token.');
            await userManager.signinRedirect();
          }
        }
      });
    } else {
      setInterceptor('SFG_API_V2', {
        request: (config) => {
          if (config.url?.startsWith('/api')) {
            // config.headers = addSFGHeaders(config.headers);
            config.baseURL = appConfig.backend.baseUrl;
          }
          return config;
        },
        response: async (error) => {
          if (error.response && error.response.status === 401) {
            console.log('401 detected - Invalid or expired token.');
            await userManager.signinRedirect();
          }
        }
      });
    }
  }, [oidcUser]); /* eslint-disable-line */

  return <>{children}</>;
};

export default AppConfiguration;
