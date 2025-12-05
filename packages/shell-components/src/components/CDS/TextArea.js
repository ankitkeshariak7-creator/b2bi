import React from 'react';
import { TextArea as CDSTextArea } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const TextArea = ({
  name,
  rules,
  labelText,
  infoText,
  placeholder,
  helperText,
  rows,
  enableCounter,
  counterMode,
  maxCount,
  required,
  minLength,
  maxLength,
  pattern,
  validate,
  disabled,
  onChange,
  onBlur,
  readOnly,
  deps,
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, maxLength, minLength, pattern, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({ name, control, rules: processedRules });
  const id = control?._options.name ? control._options.name + '.' + name : name;

  return (
    <CDSTextArea
      id={id}
      data-testid={id}
      name={field.name}
      onChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      value={field.value}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      rows={rows}
      enableCounter={enableCounter}
      counterMode={counterMode}
      maxCount={maxCount}
      helperText={helperText}
      {...getFieldAttributes({ fieldType: 'TextArea', name, labelText, placeholder, infoText, required: processedRules.required, readOnly, disabled }, t, control)}
      {...props}
    />
  );
};

export default TextArea;

TextArea.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The maximum length of the form field value */
  maxLength: PropTypes.number,
  /** The minimum length of the form field value */
  minLength: PropTypes.number,
  /** The pattern to validate the form field value */
  pattern: PropTypes.string,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Specify the rows attribute for the textarea */
  rows: PropTypes.number,
  /** Max entity count allowed for the textarea */
  maxCount: PropTypes.number,
  /** Specify whether to display the counter */
  enableCounter: PropTypes.bool,
  /** Specify the method used for calculating the counter number */
  counterMode: PropTypes.string
};

TextArea.defaultProps = {
  infoText: '',
  labelText: '',
  placeholder: '',
  helperText: '',
  rules: {},
  disabled: false,
  readOnly: false,
  required: false,
  maxLength: null,
  minLength: null,
  pattern: '',
  validate: null,
  onChange: null,
  onBlur: null,
  deps: [],
  rows: 5,
  maxCount: 150,
  enableCounter: true,
  counterMode: 'character'
};
