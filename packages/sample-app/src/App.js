import React from 'react';
import * as Shell from '@b2bi/shell';
import { routes as appRoutes } from './modules/routes';
import { modals as appModals } from './modules/modals';
//import { sidePages as SfgSidePages } from './modules/sidePages';
//import { AppEnv } from './AppEnv';
//import { AppResourceMapping, AppFeatures } from './AppResource';
import AppAuthHandler from './AppAuthHandler';
import AppConfiguration from './AppConfiguration';
import i18nOptions from './i18n.config.json';
import { ApplicationInitializer } from './AppInitializer';

import './App.scss';

const flattenRoutes = (flattenedRoutes, nestedRoutes, parentPath) => {
  nestedRoutes.forEach((nestedRoute) => {
    const { path, children, ...routeAttr } = nestedRoute;
    if (routeAttr.group !== true) {
      flattenedRoutes.push({
        path: parentPath + path,
        ...routeAttr
      });
    } else {
      flattenedRoutes.push({
        path: parentPath + path,
        ...routeAttr
      });
    }

    if (children && children.length > 0) {
      flattenRoutes(flattenedRoutes, children, parentPath + path);
    }
  });
};
const flattenedRoutes = [];
flattenRoutes(flattenedRoutes, appRoutes, '/');
flattenRoutes(flattenedRoutes, Shell.routes, '/');

const modals = [...appModals /*...Shell.modals*/];
const routes = [
  {
    path: '/login',
    element: <Shell.Login />
  },
  {
    path: '/',
    breadcrumb: null,
    element: (
      <Shell.RouteGuard type="auth">
        <Shell.Container />
      </Shell.RouteGuard>
    ),
    errorElement: <Shell.ErrorFallback />,
    children: [...flattenedRoutes]
    //children: [...Shell.routes]
  }
];

function App() {
  return (
    <Shell.ApplicationProvider
      envConfig={{}}
      authHandler={AppAuthHandler}
      locales={i18nOptions.supportedLocales}
      locale={'en_US'}
      resourceMappings={{}}
      features={{}}
      modals={modals}
      initializer={ApplicationInitializer}
      appConfigurator={AppConfiguration}
      routes={routes}
      sidePages={[]}
    ></Shell.ApplicationProvider>
  );
}

export default App;
