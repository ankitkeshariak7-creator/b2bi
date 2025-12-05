import React from 'react';
import { Layer, ModalHeader } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { usePageContainer } from '../../core/providers/PageContainerProvider';
import { useModal } from '../../core';

const PageHeader = ({ title, description, children, ...props }) => {
  const { pageMode } = usePageContainer();
  const { modalConfig } = useModal();
  const { t } = useTranslation();

  const onModalClose = () => {
    modalConfig.onAction('cancel', {});
  };

  return (
    <>
      {(pageMode === 'ROUTE_PAGE' || pageMode === 'SIDE_PAGE') && (
        <Layer className={`page-header-container ${props?.className}`}>
          <div className="cds--data-table-header b2bi--page-header">
            <h4 className="cds--data-table-header__title b2bi--page-header__title cds--page-header-title">{title}</h4>
            {description && <p className="cds--data-table-header__description b2bi--page-header__description">{description}</p>}
          </div>
          {/*<div className="b2bi--page-header--actions">
            {children}
          </div>*/}
        </Layer>
      )}
      {pageMode === 'MODAL_PAGE' && (
        <ModalHeader className="sfg--modal-header" title={title} buttonOnClick={onModalClose} {...props} iconDescription={t('shell:common.actions.close')} />
      )}
    </>
  );
};

export { PageHeader };
