import React, { useState } from 'react';
import { usePageContainer } from './PageContainerProvider';

const ModalContext = React.createContext();

const ModalProvider = ({ children, modals }) => {
  const [modalConfigs, setModalConfigs] = useState([]); // stack of modal configs
  const modalConfig = modalConfigs[0];

  // Helper to push a new modal config
  const pushModalConfig = (config) => {
    setModalConfigs((prev) => [...prev, config]);
  };

  // Helper to pop the top modal config
  const popModalConfig = () => {
    setModalConfigs((prev) => prev.slice(0, -1));
  };

  // Helper to clear all modals
  const clearModalConfigs = () => {
    setModalConfigs([]);
  };

  return (
    <ModalContext.Provider
      value={{
        getModalConfig: (key) => {
          return modals.find((item) => {
            return item.page === key;
          });
        },
        modalConfigs,
        modalConfig,
        pushModalConfig,
        popModalConfig,
        clearModalConfigs
      }}
    >
      {children}
    </ModalContext.Provider>
  );
};

const useModal = () => {
  const pageContainer = usePageContainer();
  const modalIndex = pageContainer ? pageContainer.modalIndex : 0;
  const context = React.useContext(ModalContext);
  return {
    ...context,
    modalConfig: context.modalConfigs[modalIndex]
  };
};

export { ModalContext, ModalProvider, useModal };
