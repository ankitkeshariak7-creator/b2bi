import React, { useState } from 'react';

const PageContext = React.createContext();

const pageState = Object.freeze({
  PAGE_INIT_PROGRESS: 'PAGE_INIT_DS_ERROR',
  PAGE_INIT_DS_ERROR: 'PAGE_INIT_DS_ERROR',
  PAGE_INITIALIZED: 'PAGE_INITIALIZED',
  PAGE_LOADING: 'PAGE_LOADING'
});

const PageProvider = (props) => {
  const [loadingState, setLoadingState] = useState();
  const [pageStatus, setPageStatus] = useState();

  const value = {
    loadingState: loadingState,
    setLoadingState: setLoadingState,
    PAGE_STATE: pageState,
    pageStatus, 
    setPageStatus
  };

  return <PageContext.Provider value={value}>{props.children}</PageContext.Provider>;
};

const usePage = () => {
  return React.useContext(PageContext);
};

export { PageProvider, usePage };
