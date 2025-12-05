import React, { useEffect } from 'react';
import { Loading } from '@carbon/react';
import { Warning_01 } from '@carbon/pictograms-react';
import { usePage } from '../../core/providers/PageProvider';
import { usePageContainer } from '../../core/providers/PageContainerProvider';
import { useBreadcrumbs } from '../../components/Breadcrumb/BreadcrumbProvider';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
// import { SFGEmptyState } from '../EmptyState/EmptyState';
import { EmptyState } from '@b2bi/components';

const loadingStateConfig = {
  init: {
    description: 'Loading initial page data'
  },
  save: {
    description: 'Saving page data'
  }
};

const typeClasses = {
  DEFAULT: 'page-type-default',
  LIST: 'page-type-list',
  DETAILS: 'page-type-details',
  ADDEDIT: 'page-type-add-edit',
  MODAL: 'page-type-modal',
  WIZARD: 'page-type-wizard'
};

const Page = ({ children, className, type, mode, breadcrumb, ...props }) => {
  const { loadingState, PAGE_STATE, pageStatus } = usePage();
  const { pageMode } = usePageContainer();
  const { pathname } = useLocation();
  const { setBreadcrumbLabel } = useBreadcrumbs();
  const { t } = useTranslation();

  useEffect(() => {
    if (pageMode === 'ROUTE_PAGE' && breadcrumb !== undefined && breadcrumb !== '') {
      setBreadcrumbLabel(pathname.replace('/edit', '').replace('/clone', ''), breadcrumb);
    }
  }, [breadcrumb]);

  return (
    <>
      <div className={' page-content ' + typeClasses[type ? type : 'DEFAULT'] + ' ' + (className ? className : '')} {...props}>
        {pageStatus === PAGE_STATE.PAGE_LOADING && <Loading description={loadingStateConfig[loadingState]?.description} withOverlay={true} />}
        {pageStatus === PAGE_STATE.PAGE_INITIALIZED && (
          <>
            {loadingState && <Loading description={loadingStateConfig[loadingState]?.description} withOverlay={true} />}
            {children}
          </>
        )}
        {pageStatus === PAGE_STATE.PAGE_INIT_DS_ERROR && (
          <EmptyState
            type="page"
            kind="error"
            title="shell:common.emptyState.pageLoadError.title"
            description="shell:common.emptyState.pageLoadError.description"
            primaryAction="shell:common.emptyState.pageLoadError.primaryAction"
            onPrimaryAction={() => window.location.reload()}
            secondaryAction="shell:common.emptyState.pageLoadError.secondaryAction"
            onSecondaryAction={() => (window.location.href = window.location.pathname)}
            image={<Warning_01 />}
          ></EmptyState>
        )}
      </div>
    </>
  );
};

export { Page };
