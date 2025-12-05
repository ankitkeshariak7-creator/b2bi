import { useApplication } from '../providers';
import { useModal } from '../providers/ModalProvider';
import { usePageContainer } from '../providers/PageContainerProvider';
import ObjectUtil from './object.util';

const ModalUtil = () => {
  const { pushModalConfig, popModalConfig } = useModal();
  const { setModalMessage } = useApplication();
  const pageContainerProvider = usePageContainer();

  const showPageModal = (modalPage, data) => {
    return new Promise(function (modalResolve, modalReject) {
      pushModalConfig({
        modalPage,
        data,
        onAction: (actionType, data) => {
          if (actionType === 'submit' || (actionType === 'cancel' && !ObjectUtil.isEmpty(data))) {
            pageContainerProvider?.setIsPageDirty && pageContainerProvider?.setIsPageDirty(true);
          }
          popModalConfig();
          modalResolve({ actionType, data });
        }
      });
    });
  };

  const showMessageModal = (messageConfig) => {
    return new Promise(function (modalResolve, modalReject) {
      messageConfig.onAction = (actionType) => {
        modalResolve(actionType);
        setModalMessage(undefined);
      };
      setModalMessage(messageConfig);
    });
  };

  const showInformationModal = (message, options = {}) => {
    return showMessageModal({
      label: 'shell:modal.labels.info',
      heading: message,
      isDanger: false,
      primaryButtonText: 'shell:modal.actions.ok',
      secondaryButtonText: 'shell:modal.actions.cancel',
      closeAction: 'close',
      primaryAction: 'ok',
      secondaryAction: 'cancel',
      ...options
    });
  };

  const showConfirmationModal = (message, options = {}) => {
    return showMessageModal({
      label: 'shell:modal.labels.confirm',
      heading: message,
      isDanger: message.indexOf('delete') > -1,
      primaryButtonText: 'shell:modal.actions.confirm',
      secondaryButtonText: 'shell:modal.actions.cancel',
      closeAction: 'close',
      primaryAction: 'confirm',
      secondaryAction: 'cancel',
      ...options
    });
  };

  const showWarningModal = (message, options = {}) => {
    return showMessageModal({
      label: 'shell:modal.labels.warning',
      heading: message,
      isDanger: false,
      primaryButtonText: 'shell:modal.actions.ok',
      secondaryButtonText: 'shell:modal.actions.cancel',
      closeAction: 'close',
      primaryAction: 'ok',
      secondaryAction: 'cancel',
      ...options
    });
  };

  const showErrorModal = (message, options = {}) => {
    return showMessageModal({
      label: 'shell:modal.labels.error',
      heading: message,
      isDanger: false,
      primaryButtonText: 'shell:modal.actions.ok',
      secondaryButtonText: 'shell:modal.actions.cancel',
      closeAction: 'close',
      primaryAction: 'ok',
      secondaryAction: 'cancel',
      ...options
    });
  };

  const showCustomMessageModal = (message, options = {}) => {
    return showMessageModal({
      heading: message,
      ...options
    });
  };

  return {
    showInformationModal,
    showConfirmationModal,
    showWarningModal,
    showErrorModal,
    showPageModal,
    showCustomMessageModal
  };
};

export { ModalUtil };
