import React, { useEffect, useState } from 'react';
import { UserAvatar, Close /*NotificationNew*/ } from '@carbon/icons-react';
import {
  Content,
  Header,
  HeaderContainer,
  HeaderMenu,
  HeaderMenuButton,
  HeaderName,
  HeaderNavigation,
  HeaderMenuItem,
  HeaderGlobalBar,
  HeaderGlobalAction,
  HeaderPanel,
  SkipToContent,
  SideNav,
  SideNavItems,
  SideNavLink,
  SideNavMenu,
  Switcher,
  SwitcherItem,
  SwitcherDivider,
  Theme,
  SideNavDivider
} from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb/Breadcrumb';
import { BreadcrumbProvider } from '../components/Breadcrumb/BreadcrumbProvider';
import { ModalMessage } from '../components/messages/ModalMessage';
import { ModalPageContainer } from '../components/modal/ModalPage';
import { useConfiguration } from '../core/providers/ConfigurationProvider';
import { useResource } from '../core/providers/ResourceProvider';
import { PageProvider } from '../core/providers/PageProvider';
import { ToastNotificationContainer } from '../components';
import { useApplicationInfo } from '../core/providers/ApplicationInfoProvider';
import { PageContainerProvider } from '../core/providers/PageContainerProvider';
import { SidePageContainer } from '../components/SidePage/SidePageContainer';
import { ObjectUtil } from '../core';
import SessionTimeoutTimer from './SessionTimeoutTimer';
import { useContainerControl } from '../core/providers/ContainerControlProvider';
import './Container.scss';

const Container = (props) => {
  const { t } = useTranslation();
  const { sideNav, headerMenuList, switcherItemList, customHeaderPanelList, localeCode } = useConfiguration();
  const { defaultRoute, organizationContext, userContext, setDefaults } = useApplicationInfo();
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showCustomRightPanel, setShowCustomRightPanel] = useState(false);
  const [customHeaderPanel, setCustomHeaderPanel] = useState();
  const { hasAccess, resourceMappingUpdate } = useResource();
  const [currentPage, setCurrentPage] = useState();
  const [activeRoute, setActiveRoute] = useState();
  const { isSideNavExpanded, setIsSideNavExpanded } = useContainerControl();
  const [sideNavList, setSideNavList] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { handleAppRouteFn } = useConfiguration();

  useEffect(() => {
    setSideNavList(renderSideNavGroup(sideNav));
  }, [sideNav, resourceMappingUpdate, activeRoute]);

  const toggleRightPanel = () => {
    setShowRightPanel(!showRightPanel);
    setShowCustomRightPanel(false);
  };

  const toggleCustomRightPanel = (customHeaderPanel) => {
    setShowRightPanel(false);
    setShowCustomRightPanel(!showCustomRightPanel);
    setCustomHeaderPanel(customHeaderPanel);
  };

  const getActiveRoute = (routes, path) => {
    let maxMatchLength = 0;
    let activeRoute = null;

    function findMatchingRoute(routes, path) {
      for (const route of routes) {
        const routePath = route.to;
        if (path.startsWith(routePath)) {
          const matchLength = routePath.length;
          if (matchLength > maxMatchLength) {
            maxMatchLength = matchLength;
            activeRoute = route;
          }
        }
        if (route.children) {
          findMatchingRoute(route.children, path);
        }
      }
    }

    findMatchingRoute(routes, path);
    return activeRoute;
  };

  const renderSideNavGroup = (configList) => {
    const groups = {};
    processResourceKey(configList)
      .filter((sideNav) => sideNav.isVisible || sideNav.isVisible === undefined)
      .forEach((item) => {
        const groupName = item.to.split('/')[1];
        if (!groups[groupName]) {
          groups[groupName] = [];
        }
        groups[groupName].push(item);
      });

    return ObjectUtil.objectToArray(groups).map((group, index, items) => {
      return (
        <>
          {renderSideNav(group.value)}
          {index < items.length - 1 && <SideNavDivider></SideNavDivider>}
        </>
      );
    });
  };

  const renderSideNav = (configList) => {
    return configList.map((navConfig) => {
      //if (navConfig.to.startsWith(currentPage)) {
      if (navConfig.children?.length > 0) {
        return (
          <SideNavMenu data-testid={'secondary-nav-' + navConfig.to} defaultExpanded key={navConfig.to} renderIcon={navConfig.icon} title={t(navConfig.title)} onClick={(event) => {
            event.stopPropagation();
            event.preventDefault();
            navConfig.onAction && navConfig.onAction()}}>
            {renderSideNav(navConfig.children)}
          </SideNavMenu>
        );
      } else {
        return (
          <SideNavLink
            data-testid={'secondary-nav-' + navConfig.to}
            isActive={activeRoute && activeRoute.to === navConfig.to}
            key={navConfig.to}
            renderIcon={navConfig.icon}
            as={Link}
            to={handleAppRouteFn && navConfig.to ? handleAppRouteFn(navConfig.to) : navConfig.to}
            title={t(navConfig.title)}
            onClick={(event) => {
              if (navConfig.onAction) {
                event.preventDefault();
                event.stopPropagation();
                navConfig.onAction();
              }
            }}
          >
            {t(navConfig.label)}
          </SideNavLink>
        );
      }
      //} else {
      //  return '';
      //}
    });
  };

  const processResourceKey = (configList) => {
    const outputList = [];
    configList.forEach((config) => {
      if (!config.resourceKey || hasAccess(config.resourceKey)) {
        if (config.children?.length > 0) {
          const children = processResourceKey(config.children);
          if (children.length > 0) {
            outputList.push({ ...config, children });
          }
        } else {
          outputList.push({ ...config });
        }
      }
    });
    return outputList;
  };

  const renderHeaderMenu = (headerMenuList) => {
    return processResourceKey(headerMenuList)
      .filter((headerMenu) => headerMenu.isVisible || headerMenu.isVisible === undefined)
      .map((headerMenu) => {
        if (headerMenu.children?.length > 0) {
          return (
            <HeaderMenu data-testid={'primary-nav-' + headerMenu.id} key={headerMenu.to} aria-label="" menuLinkName={t(headerMenu.title)}>
              {renderHeaderMenu(headerMenu.children)}
            </HeaderMenu>
          );
        } else {
          return (
            <HeaderMenuItem
              data-testid={'primary-nav-' + headerMenu.id}
              isActive={location.pathname.startsWith(headerMenu.to)}
              key={headerMenu.to}
              as={Link}
              to={headerMenu.to}
              onClick={() => {
                setCurrentPage(headerMenu.to);
                if (!isSideNavExpanded) {
                  setIsSideNavExpanded(!isSideNavExpanded);
                }
              }}
            >
              {t(headerMenu.label)}
            </HeaderMenuItem>
          );
        }
      });
  };

  useEffect(() => {
    const paths = location.pathname.split('/');
    if (paths.length === 2 && paths[1].length === 0) {
      navigate(defaultRoute);
      setCurrentPage(defaultRoute);
    } else {
      setCurrentPage('/' + paths[1]);
    }

    setDefaults();

    document.getElementById('head.appTitle').text = t('productName');
    document.getElementById('head.appDescription').content = t('productName');
  }, []);

  useEffect(() => {
    const paths = location.pathname.split('/');
    if (paths.length === 2 && paths[1].length === 0) {
      setCurrentPage(defaultRoute);
    } else {
      setCurrentPage('/' + paths[1]);
    }
    setActiveRoute(getActiveRoute(sideNav, location.pathname));
  }, [location, defaultRoute]);

  useEffect(() => {
    const paths = location.pathname.split('/');
    if (paths.length === 2 && paths[1].length === 0) {
      navigate(defaultRoute);
      setCurrentPage(defaultRoute);
    } else {
      setCurrentPage('/' + paths[1]);
    }
  }, [defaultRoute]);

  useEffect(() => {
    const loginContext = window.sessionStorage.getItem('loginContext');
    if (userContext && !userContext.userKey && location.pathname !== loginContext) {
      navigate(`${loginContext}?fromRoute=${location.pathname}`);
    }
  }, [userContext]);

  return (
    <>
      {organizationContext && userContext && (
        <BreadcrumbProvider key={localeCode}>
          <div className="container">
            <Theme theme="g100">
              <Header aria-label={t('productName')} className="b2bi--app-header">
                <SkipToContent />
                <HeaderMenuButton
                  data-testid="side-nav-toggle-button"
                  aria-label="Open menu"
                  isCollapsible
                  onClick={() => setIsSideNavExpanded(!isSideNavExpanded)}
                  isActive={isSideNavExpanded}
                />
                <HeaderName as={Link} to="#" prefix={t('appPrefix')}>
                  {t('appName')}
                </HeaderName>
                {/* <HeaderNavigation aria-label={t('productName')}>{renderHeaderMenu(headerMenuList)}</HeaderNavigation> */}
                <HeaderGlobalBar>
                  {customHeaderPanelList && <span className="current-org-title">{organizationContext?.organizationName}</span>}
                  {/*<HeaderGlobalAction aria-label={t('shell:common.ariaLabel.notifications')} tooltipAlignment="end" className="notifications">
                    <NotificationNew size={24} />
                  </HeaderGlobalAction> */}
                  {customHeaderPanelList &&
                    customHeaderPanelList.map(
                      (customHeaderPanel) =>
                        customHeaderPanel?.isVisible !== false && (
                          <HeaderGlobalAction
                            name={customHeaderPanel.id}
                            aria-label={showCustomRightPanel ? t('shell:common.ariaLabel.close') : customHeaderPanel.ariaLabel}
                            tooltipAlignment="end"
                            autoAlign
                            onClick={() => toggleCustomRightPanel(customHeaderPanel)}
                          >
                            {showCustomRightPanel ? <Close size={24} /> : <customHeaderPanel.icon size={24} />}
                          </HeaderGlobalAction>
                        )
                    )}
                  <HeaderGlobalAction
                    id="userProfile"
                    aria-label={t(showRightPanel ? 'shell:common.ariaLabel.close' : 'shell:common.ariaLabel.userProfile')}
                    tooltipAlignment="end"
                    autoAlign
                    onClick={toggleRightPanel}
                  >
                    {showRightPanel ? <Close size={24} /> : <UserAvatar size={24} />}
                  </HeaderGlobalAction>
                </HeaderGlobalBar>
                <Theme className="h-inherit" theme="white">
                  <SideNav aria-label={t('shell:common.ariaLabel.sideNavigation')} isPersistent={false} expanded={isSideNavExpanded} key={resourceMappingUpdate}>
                    <SideNavItems className="cds--leftmenu-container">{sideNavList}</SideNavItems>
                  </SideNav>
                </Theme>
                <HeaderPanel expanded={showRightPanel} className="cds--header-panel--auto-height">
                  {/*<Button onClick={() => logout()}>Sign out</Button>*/}
                  <Switcher expanded={showRightPanel}>
                    {switcherItemList
                      .filter((switcherItem) => hasAccess(switcherItem.resourceKey))
                      .filter((switcherItem) => switcherItem.isVisible || switcherItem.isVisible === undefined)
                      .map((switcherItem) =>
                        switcherItem.divider ? (
                          <SwitcherDivider key={switcherItem.id} />
                        ) : (
                          <SwitcherItem
                            key={switcherItem.id}
                            id={switcherItem.id}
                            roles={switcherItem.ariaLabel}
                            onClick={() => {
                              if (switcherItem.navigateTo) {
                                navigate(switcherItem.navigateTo);
                              } else {
                                switcherItem.onAction && switcherItem.onAction();
                              }
                              setShowRightPanel(false);
                            }}
                          >
                            {switcherItem.content !== undefined ? (
                              switcherItem.content
                            ) : (
                              <>
                                {switcherItem.icon && <div className="cds--switcher__icon cds--switcher__icon--small">{<switcherItem.icon></switcherItem.icon>}</div>}
                                <span className="cds--switcher__link-text">{switcherItem.label}</span>
                              </>
                            )}
                          </SwitcherItem>
                        )
                      )}
                  </Switcher>
                </HeaderPanel>
                <HeaderPanel expanded={showCustomRightPanel} className={customHeaderPanel && customHeaderPanel.panelClassName}>
                  {customHeaderPanel && showCustomRightPanel ? <customHeaderPanel.content onClose={() => toggleCustomRightPanel(customHeaderPanel)} /> : <></>}
                </HeaderPanel>
              </Header>
            </Theme>
            <Content className={isSideNavExpanded ? 'main-content sidenav-expanded' : 'main-content'}>
              <Theme className="h-inherit" theme="g10">
                <section className="h-inherit main-section">
                  <section className="shell-breadscrumb-container">
                    <Breadcrumb />
                  </section>
                  <section className="shell-page-content">
                    <PageProvider>
                      <PageContainerProvider uniqueKey={organizationContext.organizationKey + '/' + location.pathname}>
                        <Outlet />
                      </PageContainerProvider>
                    </PageProvider>
                    <ModalMessage></ModalMessage>
                    <PageProvider>
                      <ModalPageContainer></ModalPageContainer>
                    </PageProvider>
                  </section>
                </section>
                <section className="h-inherit side-section">
                  <PageProvider>
                    <SidePageContainer>Side Page content</SidePageContainer>
                  </PageProvider>
                </section>
                <section className="shell-toast-container">
                  <ToastNotificationContainer></ToastNotificationContainer>
                </section>
                <section className="shell-session-container">{userContext && <SessionTimeoutTimer></SessionTimeoutTimer>}</section>
              </Theme>
            </Content>
          </div>
        </BreadcrumbProvider>
      )}
    </>
  );
};

export { Container };
