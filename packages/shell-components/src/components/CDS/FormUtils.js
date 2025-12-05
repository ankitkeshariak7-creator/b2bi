import React from 'react';
import { Tooltip, Button } from '@carbon/react';
import { Information } from '@carbon/icons-react';
import { useSize } from '../../providers/size';

function isBoolean(value) {
  return typeof value === 'boolean';
}

function isNumber(value) {
  return typeof value === 'number';
}

function isString(value) {
  return typeof value === 'string';
}

const supportedPatterns = {
  // EMAIL: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
  //EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|net|org|edu|int|mil|gov|arpa|biz|aero|name|coop|info|pro|museum|bank)$/,
  EMAIL:
    /^(?:(?:[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*)|(?:"(?:\\[\x00-\x7F]|[^\\"\r\n])"))@(?:(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}|(?:\[(?:[0-9]{1,3}\.){3}[0-9]{1,3}\]))$/,
  PHONE: /^\+?\d{1,3}[-.\s()]?\d{1,3}[-.\s()]?\d{1,4}[-.\s()]?\d{1,4}[-.\s()]?\d{1,4}$/,
  // PHONE: /^\+?\d{1,3}[-.\s()]?\(?\d{3}\)?[-.\s()]?\d{3}[-.\s()]?\d{4}$/,
  ZIPCODE: /^[0-9a-zA-Z\s-]{2,20}$/,
  PASSWORD: /^(?=.*[0-9])(?=.*[!@#$%^&*()-_=+{};:,<.>?\\|]).{8,15}$/
};

const _rulesSet = {
  ref: null,
  required: false,
  maxLength: 0,
  minLength: 0,
  max: null,
  min: null,
  pattern: null,
  validate: null,
  disabled: false,
  onChange: undefined,
  onBlur: undefined,
  deps: []
};

const updateRulesFromFieldAttributes = (rules, fieldAttributes) => {
  const updatedRules = { ...rules };

  for (const key in fieldAttributes) {
    if (
      fieldAttributes.hasOwnProperty(key) &&
      _rulesSet.hasOwnProperty(key) &&
      fieldAttributes[key] !== null &&
      fieldAttributes[key] !== undefined &&
      updatedRules[key] === undefined
    ) {
      updatedRules[key] = fieldAttributes[key];
    }
  }
  return updatedRules;
};

const processRules = (rules = {}, t, fieldAttributes = {}) => {
  const options = updateRulesFromFieldAttributes(rules, fieldAttributes);
  if (options.hasOwnProperty('required') && isBoolean(options.required) && options.required) {
    options.required = t('components:form.validations.required');
  }
  if (options.hasOwnProperty('minLength') && isNumber(options.minLength)) {
    options.minLength = {
      value: options.minLength,
      message: t('components:form.validations.minLength', { length: options.minLength })
    };
  }
  if (options.hasOwnProperty('maxLength') && isNumber(options.maxLength)) {
    options.maxLength = {
      value: options.maxLength,
      message: t('components:form.validations.maxLength', { length: options.maxLength })
    };
  }
  if (options.hasOwnProperty('min') && isNumber(options.min)) {
    options.min = {
      value: options.min,
      message: t('components:form.validations.min', { value: options.min })
    };
  }
  if (options.hasOwnProperty('max') && isNumber(options.max)) {
    options.max = {
      value: options.max,
      message: t('components:form.validations.max', { value: options.max })
    };
  }
  if (options.hasOwnProperty('pattern') && isString(options.pattern)) {
    options.pattern = {
      value: supportedPatterns[options.pattern],
      message: t(`components:form.validations.patterns`, { context: options.pattern })
    };
  }
  return options;
};

const getFieldSize = (size) => {
  const supportedSizes = ['sm', 'md', 'lg'];
  return useSize().resolveSize(size, supportedSizes);
};

const LabelComponent = ({ labelText, labelSuffix, showLabelSuffix, infoText }) => {
  return (
    <div dir>
      <span className="b2bi--form-field--label-text">{labelText}</span>
      {showLabelSuffix && <span className="b2bi--form-field--label-suffix">{labelSuffix}</span>}
      {infoText && (
        <Tooltip align="top-left" autoAlign label={infoText}>
          <Button className="sfg--tooltip" kind="ghost">
            <Information />
          </Button>
        </Tooltip>
      )}
    </div>
  );
};

const getFieldAttributes = ({ fieldType, name, labelText, label, legendText, titleText, placeholder, infoText, readOnly, disabled, required, size }, t, control) => {
  const requiredLabelSuffix = control ? control._options.requiredLabelSuffix : false;
  const showLabelSuffix = control ? control._options.showLabelSuffix : true;
  let placeholderType = '';
  const fieldAttributes = {
    readOnly: readOnly,
    disabled: disabled,
    placeholder: placeholder,
    size: getFieldSize(size)
  };

  const labelSuffix =
    !showLabelSuffix || readOnly || disabled || ['Toggle', 'Checkbox', 'RadioButton'].includes(fieldType)
      ? ''
      : requiredLabelSuffix
      ? required
        ? t('components:form.labels.labelSuffix', { context: 'required' })
        : ''
      : !required
      ? t('components:form.labels.labelSuffix', { context: 'optional' })
      : '';

  switch (fieldType) {
    case 'TextInput':
    case 'TextArea':
    case 'PasswordInput':
    case 'DateInput':
    case 'TimeInput':
    case 'Checkbox':
    case 'RadioButton':
    case 'Toggle':
    case 'Select':
    case 'DateTimeInput':
      placeholderType = 'enter';
      fieldAttributes.labelText = <LabelComponent labelText={labelText} showLabelSuffix={showLabelSuffix} labelSuffix={labelSuffix} infoText={infoText} />;
      break;
    case 'NumberInput':
      fieldAttributes.label = <LabelComponent labelText={label} showLabelSuffix={showLabelSuffix} labelSuffix={labelSuffix} infoText={infoText} />;
      break;
    case 'MultiSelect':
      fieldAttributes.label = label;
      fieldAttributes.titleText = <LabelComponent labelText={titleText} showLabelSuffix={showLabelSuffix} labelSuffix={labelSuffix} infoText={infoText} />;
      break;
    case 'Combobox':
    case 'MultiSelectFilterable':
    case 'Autocomplete':
      placeholderType = 'select';
      fieldAttributes.titleText = <LabelComponent labelText={titleText} showLabelSuffix={showLabelSuffix} labelSuffix={labelSuffix} infoText={infoText} />;
      break;

    case 'CheckboxGroup':
    case 'RadioButtonGroup':
      fieldAttributes.legendText = <LabelComponent labelText={legendText} showLabelSuffix={showLabelSuffix} labelSuffix={labelSuffix} infoText={infoText} />;
      break;
    default:
      placeholderType = 'enter';
  }

  // const newLabelText = required || readOnly ? labelText : t('components:form.labels.optional', { value: labelText });
  // const newPlaceholder = placeholder || (readOnly ? '' : t(`components:form.placeholder.${placeholderType}`, { label: labelText }));

  return fieldAttributes;
};

const hasArrayChanges = (arr1 = [], arr2 = [], idKey) => {
  if (arr1.length === 0 && arr2.length === 0) return false; // TODO: Need to verify its functional impact

  if (arr1.length !== arr2.length) return true;

  return !arr1.every((item1) => arr2.some((item2) => item1[idKey] === item2[idKey]));
};

const hasFormFieldValueChanged = (fieldType, currentValue, prevValue) => {
  let hasChanged = true;
  switch (fieldType) {
    case 'TextInput':
    case 'NumberInput':
    case 'TextArea':
    case 'Password':
    case 'DateInput':
    case 'TimeInput':
    case 'DateTimeInput':
      hasChanged = prevValue !== currentValue;
      break;
    case 'Combobox':
      {
        let oldVal = typeof prevValue === 'object' ? prevValue?.id : prevValue;
        let newVal = typeof currentValue === 'object' ? currentValue?.id : currentValue;
        if (oldVal === newVal) {
          hasChanged = false;
        } else {
          hasChanged = true;
        }
      }
      break;
    case 'MultiSelect':
      hasChanged = hasArrayChanges(prevValue, currentValue, 'id');
      break;
    default:
  }
  return hasChanged;
};

const timeInputModeAttributes = (mode = 'hm') => {
  let attributes = {};
  switch (mode) {
    case 'hm':
      attributes = {
        placeholder: 'HH:MM',
        pattern: '(0[1-9]|1[0-2]):[0-5][0-9]',
        maxlength: 5,
        className: ''
      };
      break;
    case 'hms':
      attributes = { placeholder: 'HH:MM:SS', pattern: '([01]\\d|2[0-3]):([0-5]\\d):([0-5]\\d)', maxlength: 8, className: 'cds-time-hms' };
      break;
    default:
      attributes = {
        placeholder: 'HH:MM',
        pattern: '(0[1-9]|1[0-2]):[0-5][0-9]',
        maxlength: 5,
        className: ''
      };
  }

  return attributes;
};

const timeFormatValidator = (time, timeInputAttributes) => {
  const timePattern = timeInputAttributes.pattern;
  const regex = new RegExp(`^${timePattern}$`);
  return !regex.test(time);
};

export { processRules, getFieldAttributes, hasFormFieldValueChanged, timeInputModeAttributes, timeFormatValidator };
