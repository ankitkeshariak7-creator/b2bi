import React from 'react';
import { PageNotFound, NotAuthorized } from './common/pages';
import { routes as FeatureTestRoutes } from './feature-test';

const routes = [
  {
    path: '*',
    breadcrumb: 'shell:breadcrumb.pageNotFound',
    element: <PageNotFound />
  },
  {
    path: '/notauthorized',
    breadcrumb: 'shell:breadcrumb.notAuthorized',
    element: <NotAuthorized />
  },
  ...FeatureTestRoutes
];

export { routes };
