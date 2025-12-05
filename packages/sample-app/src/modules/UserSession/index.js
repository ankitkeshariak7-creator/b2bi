import React from 'react';
import Shell from '@b2bi/shell';
import DataLoaderConfig from './DataLoaderConfig';

const LoginContext = {
  LoginContextPage: React.lazy(() => import('./LoginContext.page')),
  DataLoaderConfig: DataLoaderConfig
};

const routes = [
  {
    path: 'logincontext',
    breadcrumb: null,
    element: (
      <Shell.PageContainer mode="ROUTE_PAGE" resourceKey="" dataLoaderConfig={LoginContext.DataLoaderConfig}>
        <LoginContext.LoginContextPage />
      </Shell.PageContainer>
    )
  }
];
const modals = [];

export { routes, modals };
