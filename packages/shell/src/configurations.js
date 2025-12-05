const headerMenuList = [
  {
    label: 'shell:header.menu',
    title: 'shell:header.menu',
    to: '/shelltest',
    id: 'shelltest',
    isVisible: window.location.hostname === 'localhost'
  }
];

const sideNavConfig = [
  {
    label: 'shell:sideNav.feature',
    to: '/shelltest/feature',
    title: 'shell:sideNav.feature',
    resourceKey: 'SHELLTEST.Feature.VIEW',
    isVisible: window.location.hostname === 'localhost'
  },
  {
    label: 'shell:sideNav.form',
    to: '/shelltest/form',
    title: 'shell:sideNav.form',
    resourceKey: 'SHELLTEST.FORM.VIEW',
    isVisible: window.location.hostname === 'localhost'
  },
  {
    label: 'shell:sideNav.page',
    to: '/shelltest/page',
    title: 'shell:sideNav.page',
    resourceKey: 'SHELLTEST.FORM.VIEW',
    isVisible: window.location.hostname === 'localhost'
  }
];

export { sideNavConfig, headerMenuList };
