import React, { createContext, useState, useContext } from 'react';

const ContainerControlContext = createContext();

const ContainerControlProvider = ({ children }) => {
  const [isSideNavExpanded, setIsSideNavExpanded] = useState(false);

  const value = {
    isSideNavExpanded,
    setIsSideNavExpanded
  };

  return <ContainerControlContext.Provider value={value}>{children}</ContainerControlContext.Provider>;
};

const useContainerControl = () => {
  return useContext(ContainerControlContext);
};

export { ContainerControlProvider, useContainerControl };