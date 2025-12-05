import React, { useEffect, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { useDataService } from '../../core/providers/DataServiceProvider';
import { useResource } from '../../core/providers/ResourceProvider';
import { usePageContainer } from '../../core/providers/PageContainerProvider';
// import { SFGEmptyState } from '../EmptyState/EmptyState';
import { EmptyState } from '@b2bi/components';
import { UnauthorizedUserAccess } from '@carbon/pictograms-react';
// import { PageUtil } from '../../core';
import { Modal } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import PropTypes from 'prop-types';
import './PageContainer.scss';

const PageContainer = ({ children, mode, dataLoaderConfig, isChildPage = false, resourceKey, i18nNamespaces = [], ...props }) => {
  const { hasAccess } = useResource();
  const { t, i18n } = useTranslation();
  const { setPageMode, pageMode, isPageDirty, setIsPageDirty } = usePageContainer();
  const { setModuleDataConfig, setRoutePageDataConfig, setModalPageDataConfig, setSidePageDataConfig, routePageDataConfig, modalPageDataConfig, sidePageDataConfig } =
    useDataService();
  const [showPage, setShowPage] = useState(false);
  const [confirmationPopupState, setConfirmationPopupState] = useState(false);
  const [isI18nNamespacesLoaded, setIsI18nNamespacesLoaded] = useState(false);

  // const pageUtil = PageUtil();

  const endsWithView = (str) => {
    return str ? str.trim().split('.').pop() === 'VIEW' : false;
  };

  useEffect(() => {
    setShowPage(false);
    setPageMode(mode);
    if (!isChildPage) {
      switch (mode) {
        case 'ROUTE_PAGE':
          setRoutePageDataConfig(dataLoaderConfig);
          break;
        case 'MODAL_PAGE':
          setModalPageDataConfig(dataLoaderConfig);
          break;
        case 'SIDE_PAGE':
          setSidePageDataConfig(dataLoaderConfig);
          break;
        default:
        //setModuleDataConfig(dataLoaderConfig);
      }
    }
    return () => {
      setShowPage(false);
      if (!isChildPage) {
        switch (mode) {
          case 'ROUTE_PAGE':
            setRoutePageDataConfig({});
            break;
          case 'MODAL_PAGE':
            setModalPageDataConfig({});
            break;
          case 'SIDE_PAGE':
            setSidePageDataConfig({});
            break;
          default:
          //setModuleDataConfig(dataLoaderConfig);
        }
      }
    };
  }, []);

  //TODO: Confirmation popup triggering logic
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    return !endsWithView(resourceKey) && isPageDirty && currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (blocker.state === 'blocked') {
      setConfirmationPopupState(true);
    } else {
      setConfirmationPopupState(false);
      setIsPageDirty(false);
    }
  }, [blocker]);

  useEffect(() => {
    if (!isChildPage) {
      if (pageMode === 'ROUTE_PAGE') {
        setShowPage(true);
      }
    } else {
      setShowPage(true);
    }
  }, [routePageDataConfig, pageMode]);

  useEffect(() => {
    if (!isChildPage) {
      if (pageMode === 'SIDE_PAGE') {
        setShowPage(true);
      }
    } else {
      setShowPage(true);
    }
  }, [modalPageDataConfig, pageMode]);

  useEffect(() => {
    if (!isChildPage) {
      if (pageMode === 'MODAL_PAGE') {
        setShowPage(true);
      }
    } else {
      setShowPage(true);
    }
  }, [sidePageDataConfig, pageMode]);

  useEffect(() => {
    if (i18nNamespaces && !isI18nNamespacesLoaded) {
      const loadNamespaces = async () => {
        try {
          // Create an array of Promises to load each namespace
          const loadPromises = i18nNamespaces.map((namespace) => {
            if (!i18n.hasResourceBundle(i18n.language, namespace)) {
              return i18next.loadNamespaces(namespace);
            }
            return Promise.resolve(); // If already loaded, return a resolved Promise
          });

          // Wait for all Promises to resolve
          await Promise.all(loadPromises);

          // After all namespaces are loaded, set state
          setIsI18nNamespacesLoaded(true);
        } catch (error) {
          console.error('Error loading namespaces:', error); // Handle errors
        }
      };

      loadNamespaces();
    }
  }, [i18nNamespaces]);

  return (
    <>
      {isI18nNamespacesLoaded ? (
        <>
          {hasAccess(resourceKey) ? (
            <React.Suspense fallback={<></>}>{showPage && children}</React.Suspense>
          ) : (
            <EmptyState
              type="page"
              title="shell:common.emptyState.notAuthorized.title"
              description="shell:common.emptyState.notAuthorized.description"
              image={<UnauthorizedUserAccess />}
            ></EmptyState>
          )}
          {/* confirmation popup  */}
          {confirmationPopupState && (
            <Modal
              id="leave-page-confirmation-popup"
              className="confirmation-popup"
              open={confirmationPopupState}
              onRequestClose={() => setConfirmationPopupState(false)}
              modalHeading={t('shell:common.actions.confirm')}
              primaryButtonText={t('shell:common.actions.proceed')}
              secondaryButtonText={t('shell:common.actions.cancel')}
              onRequestSubmit={() => {
                blocker.proceed();
                setIsPageDirty(false);
              }}
              closeButtonLabel={t('shell:common.actions.close')}
            >
              <p className="confirmation-subheading">{t('shell:common.messages.leavePageConfirmationSubheading')}</p>
              <p className="confirmation-description">{t('shell:common.messages.leavePageConfirmationDescription')}</p>
            </Modal>
          )}
        </>
      ) : (
        <></>
      )}
    </>
  );
};

PageContainer.propTypes = {
  mode: PropTypes.string,
  dataLoaderConfig: PropTypes.object,
  isChildPage: PropTypes.bool,
  resourceKey: PropTypes.string,
  i18nNamespaces: PropTypes.arrayOf(PropTypes.string)
};

export { PageContainer };
