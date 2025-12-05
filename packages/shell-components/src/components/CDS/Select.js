import React from 'react';
import { Select as CDSSelect, SelectItem } from '@carbon/react';
import { useController, useFormContext } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const Select = ({
  name,
  rules,
  disabled,
  labelText,
  validate,
  placeholder,
  infoText,
  children,
  readOnly,
  helperText,
  hideLabel,
  inline,
  required,
  onChange,
  onBlur,
  size,
  deps,
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();

  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });
  const id = control?._options.name ? control._options.name + '.' + name : name;

  return (
    <CDSSelect
      id={id}
      data-testid={id}
      name={field.name}
      onChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      value={field.value}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      autoAlign={true}
      {...getFieldAttributes({ fieldType: 'Select', name, labelText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
      {...props}
    >
      {children}
    </CDSSelect>
  );
};

Select.displayName = 'Select';

export { Select, SelectItem };

Select.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** specify children of the select */
  children: PropTypes.node,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** Whether the form label is hidden */
  hideLabel: PropTypes.bool,
  /** Whether to use the inline version */
  inline: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** Specify the size of the Select Input box. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
};

Select.defaultProps = {
  infoText: '',
  helperText: '',
  placeholder: '',
  labelText: '',
  rules: {},
  children: [],
  hideLabel: false,
  inline: false,
  disabled: false,
  readOnly: false,
  required: false,
  validate: null,
  onChange: null,
  onBlur: null,
  size: '',
  deps: []
};
