import React from 'react';
import './DataLabel.scss';
import { useTranslation } from 'react-i18next';
import { GlobalizationUtil } from '@b2bi/utils';

const kindMap = {};

const alignmentMap = {
  HORIZONTAL: 'sfg--data-label--horizontal',
  VERITCAL: 'sfg--data-label--vertical'
};

const sizeMap = {
  xs: 'sfg--data-label--xs',
  sm: 'sfg--data-label--sm',
  md: 'sfg--data-label--md',
  lg: 'sfg--data-label--lg',
  xl: 'sfg--data-label--xl'
};

const valueMap = (value, valueType, props, i18n) => {
  const globalizationUtil = new GlobalizationUtil(i18n.language);

  switch (valueType) {
    case 'dateTime': {
      const dateObj = new Date(value);
      const convertedDateTime = globalizationUtil.formatDateTime(dateObj);
      return convertedDateTime;
    }
    case 'number': {
      const convertedNumber = globalizationUtil.formatNumber(value);
      return convertedNumber;
    }
    case 'currency': {
      const convertedCurrency = globalizationUtil.formatCurrency(value, props?.currencyCode || 'USD');
      return convertedCurrency;
    }
    default:
      return value;
  }
};

const DataLabel = ({ labelText, value, labelType = 'default', valueType = 'default', kind, alignment = 'VERITCAL', size = 'sm', className = '', ...props }) => {
  const { i18n } = useTranslation();
  return (
    <>
      <div className={`sfg--data-label ${sizeMap[size]} ${alignmentMap[alignment]} ${className}`}>
        {labelText && <span className="sfg--data-label--label-text">{valueMap(labelText, labelType, props, i18n)}</span>}
        {value && (
          <span className={`sfg--data-label--value cds--text-truncate--end`} title={valueMap(value, valueType, props, i18n)}>
            {valueMap(value, valueType, props, i18n)}
          </span>
        )}
      </div>
    </>
  );
};

export { DataLabel };
