import React from 'react';
import { Button, Link, Section, Heading } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import './EmptyState.scss';

const SFGEmptyState = ({
  type,
  kind,
  className,
  titleClass,
  image,
  title,
  description,
  additionalContent,
  primaryAction,
  onPrimaryAction,
  secondaryAction,
  onSecondaryAction,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <>
      <div className={`sfg--emptystate ${type ? 'sfg--emptystate-' + type : ''} ${kind ? 'sfg--emptystate-' + kind : ''} ${className === undefined ? '' : className}`} role="alert">
        {image && <div className="sfg--emptystate-image">{image}</div>}
        {title && (
          <div className="sfg--emptystate-title">
            <Section level={4}>
              <Heading className={`${titleClass === undefined ? '' : titleClass}`}>{t(title)}</Heading>
            </Section>
          </div>
        )}
        {description && <div className="sfg--emptystate-description">{t(description)}</div>}
        {primaryAction && (
          <div className="sfg--emptystate-primary-action">
            <Button kind="primary" className="sfg--emptystate-primary-action-btn" onClick={() => onPrimaryAction()}>
              {' '}
              {t(primaryAction)}
            </Button>
          </div>
        )}{' '}
        {secondaryAction && (
          <div className="sfg--emptystate-secondary-action">
            <Link className="sfg--emptystate-secondary-action-link" onClick={() => onSecondaryAction()}>
              {t(secondaryAction)}
            </Link>
          </div>
        )}
        {additionalContent && <div className="sfg--emptystate-show-additionalContent">{additionalContent}</div>}
      </div>
    </>
  );
};

SFGEmptyState.displayName = "EmptyState";

SFGEmptyState.propTypes = {
  type: PropTypes.oneOf(['page', 'datatable']),
  kind:PropTypes.oneOf(['error']),
  titleClass: PropTypes.string,
  image: PropTypes.object,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  additionalContent: PropTypes.string,
  primaryAction: PropTypes.string,
  onPrimaryAction: PropTypes.func,
  secondaryAction: PropTypes.string,
  onSecondaryAction: PropTypes.func,
}

export { SFGEmptyState };
