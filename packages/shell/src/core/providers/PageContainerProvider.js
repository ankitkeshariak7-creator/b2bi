import React, { useEffect, useState } from 'react';

const PageContainerContext = React.createContext();

const PageContainerProvider = ({ children, uniqueKey, modalIndex: initialModalIndex, ...props }) => {
  const [pageMode, setPageMode] = useState();
  const [pageController, setPageController] = useState();

  const [isRoutePage, setIsRoutePage] = useState(false);
  const [isModalPage, setIsModalPage] = useState(false);
  const [isSidePage, setIsSidePage] = useState(false);

  const [isPageDirty, setIsPageDirty] = useState(false);
  const [modalIndex, setModalIndex] = useState(initialModalIndex);

  useEffect(() => {
    if (pageMode === 'ROUTE_PAGE') {
      setIsRoutePage(true);
    } else if (pageMode === 'MODAL_PAGE') {
      setIsModalPage(true);
    } else if (pageMode === 'SIDE_PAGE') {
      setIsSidePage(true);
    }
  }, [pageMode]);

  const value = {
    pageMode,
    setPageMode,
    isRoutePage,
    isModalPage,
    isSidePage,
    isPageDirty,
    setIsPageDirty,
    pageController,
    setPageController,
    modalIndex,
    setModalIndex
  };

  return <PageContainerContext.Provider value={value}>{React.cloneElement(children, { key: uniqueKey, modalIndex })}</PageContainerContext.Provider>;
};

const usePageContainer = () => {
  return React.useContext(PageContainerContext);
};

export { PageContainerProvider, usePageContainer };
