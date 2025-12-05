import { PageNotFound } from './pages/PageNotFound';
import { NotAuthorized } from './pages/NotAuthorized';

const routes = [
  {
    path: '*',
    breadcrumb:'shell:breadcrumb.pageNotFound',
    element: <PageNotFound />
  },
  {
    path: '/notauthorized',
    breadcrumb:'shell:breadcrumb.notAuthorized',
    element: <NotAuthorized />
  }
];

export { routes };
