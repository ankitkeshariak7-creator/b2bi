const AppAuthHandler = () => {
  return {
    onPostAuthenticate: (loginUser, preLoginUserData, userData, oidcUser) => {
      const defaultRoute = '/logincontext';
      window.sessionStorage.setItem('defaultRoute', defaultRoute);
    },
    onPreLogout: () => {
      window.sessionStorage.removeItem('defaultRoute');
      window.sessionStorage.removeItem('userContext');
      return true;
    },
    onLogout: () => {},
    onPostLogout: () => {},
    onBeforeSignIn: () => {
      return {
        url_state: window.location.pathname
      };
    },
    getAutoSignInArgs: () => {
      return {
        url_state: window.location.pathname
      };
    }
  };
};

export default AppAuthHandler;
