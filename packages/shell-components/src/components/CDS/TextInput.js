import React from 'react';
import { TextInput as CDSTextInput } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const TextInput = ({
  name,
  rules,
  labelText,
  placeholder,
  infoText,
  helperText,
  readOnly,
  required,
  maxLength,
  minLength,
  pattern,
  validate,
  disabled,
  onChange,
  onBlur,
  deps,
  size,
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, maxLength, minLength, pattern, validate, disabled, onChange, onBlur, deps }); //fieldAttributes
  const { control } = useFormContext();

  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });
  const id = control?._options.name ? control._options.name + '.' + name : name;
  return (
    <CDSTextInput
      id={id}
      data-testid={id}
      name={field.name}
      onChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      value={field.value}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      helperText={helperText}
      {...getFieldAttributes({ fieldType: 'TextInput', name, labelText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
      {...props}
    />
  );
};

export default TextInput;

TextInput.propTypes = {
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
  /** Specify the size of the Text Input. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** The validation rules for the form field
   * @deprecated use individual attributes instead of rule
   */
  rules: PropTypes.object
};

TextInput.defaultProps = {
  infoText: '',
  helperText: '',
  placeholder: '',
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
  deps: []
};
