import React from 'react';
import { useModal } from '../../core/providers/ModalProvider';
import { ComposedModal, Layer } from '@carbon/react';
import { PageContainerProvider } from '../../core/providers/PageContainerProvider';

const modalSizeClasses = {
  lg: 'cds--modal-lg cds--layer-two',
  md: 'cds--modal-md cds--layer-two',
  sm: 'cds--modal-sm cds--layer-two',
  xs: 'cds--modal-xs cds--layer-two',
  '': 'cds--layer-two'
};

const ModalPageContainer = () => {
  const { getModalConfig, modalConfigs, popModalConfig } = useModal();

  // Render all modals in the stack
  return (
    <>
      {modalConfigs.map((modalConfig, idx) => {
        const modalConfigObj = getModalConfig(modalConfig.modalPage);
        const showModal = !!modalConfigObj;
        const isTopModal = idx === modalConfigs.length - 1;
        const close = () => {
          popModalConfig();
        };
        return (
          <ComposedModal
            key={idx}
            open={showModal}
            size={modalConfigObj?.size}
            isFullWidth
            className={modalConfigObj ? modalSizeClasses[modalConfigObj.size] : 'cds--layer-two'}
            onClose={close}
            preventCloseOnClickOutside={true}
          >
            {showModal && modalConfigObj && modalConfig && (
              <PageContainerProvider uniqueKey={modalConfigObj.page} modalIndex={idx}>{modalConfigObj.element}</PageContainerProvider>
            )}
          </ComposedModal>
        );
      })}
    </>
  );
};

//<Layer level={1}></Layer>

export { ModalPageContainer };
