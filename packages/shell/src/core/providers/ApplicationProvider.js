import React, { createContext, useState, useContext } from 'react';
import { SizeProvider } from '@b2bi/components';
import { EnvironmentProvider } from './EnvironmentProvider';
import { DataServiceProvider } from './DataServiceProvider';
import { ApplicationInfoProvider } from './ApplicationInfoProvider';
import { ApplicationUtilProvider } from './ApplicationUtilProvider';
import { AuthProvider } from './AuthProvider';
import { ApplicationInitializer } from '../../components/ApplicationInitializer';
import { ConfigurationProvider } from './ConfigurationProvider';
import { ResourceProvider } from './ResourceProvider';
import { ModalProvider } from './ModalProvider';
import { NotificationProvider } from './NotificationProvider';
import { RouterProvider } from './RouterProvider';
import { SidePageProvider } from '../../components';
import { ContainerControlProvider } from './ContainerControlProvider'; 

const ApplicationContext = createContext();

const ApplicationProvider = ({
  envConfig,
  authHandler,
  locales,
  locale = 'en_US',
  resourceMappings,
  features,
  modals,
  initializer,
  appConfigurator: AppConfiguration,
  routes,
  sidePages,
  children
}) => {
  const [modalMessage, setModalMessage] = useState();
  const [notificationMessage, setNotificationMessage] = useState();
  const [modalPage, setModalPage] = useState();

  const value = {
    modalMessage,
    setModalMessage,
    notificationMessage,
    setNotificationMessage,
    modalPage,
    setModalPage
  };

  return (
    <ApplicationContext.Provider value={value}>
      <EnvironmentProvider config={envConfig}>
        <SizeProvider size="md">
          <ApplicationInfoProvider>
            <DataServiceProvider>
              <ApplicationInitializer initializer={initializer}>
                <ApplicationUtilProvider>
                  <AuthProvider handler={authHandler}>
                    <ResourceProvider resourceMappings={resourceMappings} features={features}>
                      <ConfigurationProvider locales={locales} locale={locale}>
                        <ModalProvider modals={modals}>
                          <SidePageProvider sidePages={sidePages}>
                            <NotificationProvider>
                              <ContainerControlProvider>
                                <AppConfiguration>
                                  <RouterProvider routes={routes}></RouterProvider>
                                </AppConfiguration>
                              </ContainerControlProvider>
                            </NotificationProvider>
                          </SidePageProvider>
                        </ModalProvider>
                      </ConfigurationProvider>
                    </ResourceProvider>
                  </AuthProvider>
                </ApplicationUtilProvider>
              </ApplicationInitializer>
            </DataServiceProvider>
          </ApplicationInfoProvider>
        </SizeProvider>
      </EnvironmentProvider>
      {children}
    </ApplicationContext.Provider>
  );
};

const useApplication = () => {
  return useContext(ApplicationContext);
};

export { ApplicationProvider, useApplication, ApplicationContext };
