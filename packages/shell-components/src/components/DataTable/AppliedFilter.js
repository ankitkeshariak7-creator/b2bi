import React from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Link } from '@carbon/react';
import { DateUtil } from '../../core';

function isNotEmpty(value) {
  if (value === null || value === undefined) {
    return false;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (typeof value === 'object') {
    return Object.keys(value).length > 0;
  }

  return value !== '';
}

const checkIfActiveFilterItem = (appliedFilters, filterConfig = {}) => {
  const filtered = {};

  filterConfig?.fields &&
    filterConfig?.fields.forEach((field) => {
      let extraAttributes = {};

      if (field?.getAttributes) {
        extraAttributes = field.getAttributes(appliedFilters, field.name);
      } // Check readOnly/disabled in both field and extraAttributes

      const isReadOnly = field.readOnly === true || (extraAttributes && extraAttributes.readOnly === true);
      const isDisabled = field.disabled === true || (extraAttributes && extraAttributes.disabled === true);

      if (!isReadOnly && !isDisabled && !field.resetValue) {
        const fieldName = field.name;
        if (appliedFilters.hasOwnProperty(fieldName)) {
          filtered[fieldName] = appliedFilters[fieldName];
        }
      }
    });

  return filtered;
};

const AppliedFilter = ({ appliedFilter = {}, filterConfig, onRemoveFilter, onClearFilter }) => {
  const { t } = useTranslation();

  let shownFilters = checkIfActiveFilterItem({ ...appliedFilter }, filterConfig) || {};

  const applicableFilter = Object.entries(shownFilters).filter(([_, value]) => {
    return isNotEmpty(value);
  });

  if (applicableFilter.length > 0) {
    const appliedFilterDisplay = applicableFilter.map(([key, value]) => {
      const filterItem = filterConfig.fields
        .filter((field) => field.isVisible || field.isVisible === undefined)
        .find((item) => {
          return item.name === key;
        });

      let displayValue;
      if (filterItem?.type === 'checkbox-group') {
        const filteredOptions = filterItem.options.filter((optionItem) => {
          return value.find((val) => val === optionItem.value);
        });
        displayValue = filteredOptions
          .map((option) => {
            return option.label.indexOf(':') > -1 ? t(option.label) : option.label;
          })
          .toString();
      } else if (filterItem?.type === 'radio-group') {
        const filteredOptions = filterItem.options.filter((optionItem) => {
          return value === optionItem.value;
        });
        displayValue = filteredOptions
          .map((option) => {
            return option.label.indexOf(':') > -1 ? t(option.label) : option.label;
          })
          .toString();
      } else if (filterItem?.type === 'combobox') {
        displayValue = filterItem.displayValue ? value[filterItem.displayValue] : value.text;
      } else if (filterItem?.type === 'multiSelect') {
        displayValue = filterItem.displayValue
          ? value
              .map((item) => {
                return item[filterItem.displayValue];
              })
              .join(',')
          : value
              .map((item) => {
                return item.text;
              })
              .join(',');
      } else if (filterItem?.type === 'toggle') {
        displayValue = value ? t(filterItem.labelB) : t(filterItem.labelA);
      } else if (filterItem?.type === 'date') {
        displayValue = value[0].toLocaleDateString();
      } else if (filterItem?.type === 'date-time') {
        displayValue = DateUtil.formatDate(DateUtil.generateTimestampForDTInput(value));
      } else if (filterItem?.type === 'autocomplete') {
        displayValue = filterItem.displayValue ? value[filterItem.displayValue] : value.text;
      } else {
        displayValue = value;
      }

      if (displayValue && displayValue?.indexOf(':') > -1) {
        displayValue = t(displayValue);
      }

      let isRequiredFilter = false;
      let exAttributes = {};
      if (filterItem?.getAttributes) {
        exAttributes = filterItem.getAttributes({ ...appliedFilter }, filterItem.name);
        isRequiredFilter = exAttributes.required;
      }

      return (
        <Tag
          key={key}
          type="blue"
          data-testid={'tag-' + key}
          className="sfg--applied-filter-section-pills"
          filter={!isRequiredFilter}
          title={t('components:dataTable.filter.tooltips.clearFilter')}
          size="md"
          name={filterItem.name}
          onClose={() => {
            onRemoveFilter?.(key);
          }}
        >
          {t(filterItem.label)}: {displayValue}{' '}
        </Tag>
      );
    });
    return (
      <>
        {appliedFilterDisplay}

        <Link
          size="sm"
          onClick={() => {
            onClearFilter?.();
          }}
        >
          {filterConfig.clearFilterLabel ? t(filterConfig.clearFilterLabel) : t('components:dataTable.filter.actions.clearFilter')}
        </Link>
      </>
    );
  } else {
    return <></>;
  }
};

export default AppliedFilter;
