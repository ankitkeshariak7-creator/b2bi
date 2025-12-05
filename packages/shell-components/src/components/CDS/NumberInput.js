import React from 'react';
import { NumberInput as CDSNumberInput } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const NumberInput = ({ name, rules, max, min, disabled, helperText, label, placeholder, infoText, readOnly, onChange, required, validate, onBlur, size, deps, ...props }) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, max, min, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });
  const onChangeNumber = (e, data) => {
    const event = {
      type: 'onChange',
      target: {
        name: name,
        type: 'number',
        value: data.value
      }
    };
    field.onChange(event);
  };
  const id = control?._options.name ? control._options.name + '.' + name : name;

  const handleBeforeInput = (e) => {
    const nextValue = e.target.value + e.data;
    if (!/^-?\d*\.?\d*$/.test(nextValue)) {
      e.preventDefault();
    }
  };

  const handlePaste = (e) => {
    const paste = (e.clipboardData || window.clipboardData).getData('text');
    if (!/^-?\d*\.?\d*$/.test(paste)) {
      e.preventDefault();
    }
  };

  return (
    <CDSNumberInput
      id={id}
      data-testid={id}
      name={field.name}
      onChange={onChangeNumber}
      onBlur={field.onBlur}
      disabled={field.disabled}
      ref={field.ref}
      helperText={helperText}
      value={field.value}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      onBeforeInput={handleBeforeInput}
      onPaste={handlePaste}
      inputMode="numeric"
      pattern="[0-9]*"
      {...getFieldAttributes({ fieldType: 'NumberInput', name, label, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
      {...props}
    />
  );
};

export default NumberInput;

NumberInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** The maximum length of the form field value */
  max: PropTypes.number,
  /** The minimum length of the form field value */
  min: PropTypes.number,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** The label to assign to the form field */
  label: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** Specify the size of the Text Input. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg'])
};
NumberInput.defaultProps = {};
