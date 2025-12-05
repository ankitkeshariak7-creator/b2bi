import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { PasswordInput as CDSPasswordInput } from '@carbon/react';
import { useController, useFormContext } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const CustomPasswordInput = forwardRef((props, ref) => {
  const passwordRef = useRef(null);
  useImperativeHandle(ref, () => passwordRef.current);
  useEffect(() => {
    const handleCopyPaste = (e) => {
      e.preventDefault();
    };

    const passwordField = passwordRef.current;
    //Changes to prevent copy paste in password fields
    if (passwordField) {
      passwordField.addEventListener('copy', handleCopyPaste);
      passwordField.addEventListener('cut', handleCopyPaste);
      passwordField.addEventListener('paste', handleCopyPaste);

      // Cleanup event listeners on unmount
      return () => {
        passwordField.removeEventListener('copy', handleCopyPaste);
        passwordField.removeEventListener('cut', handleCopyPaste);
        passwordField.removeEventListener('paste', handleCopyPaste);
      };
    }
  }, []);

  return <CDSPasswordInput ref={passwordRef} {...props} />;
});

const PasswordInput = ({
  name,
  rules,
  disabled,
  labelText,
  placeholder,
  infoText,
  readOnly,
  required,
  pattern,
  helperText,
  maxLength,
  minLength,
  validate,
  onChange,
  onBlur,
  deps,
  size,
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, disabled, maxLength, minLength, pattern, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });
  const id = control?._options.name ? control._options.name + '.' + name : name;

  return (
    <CustomPasswordInput
      id={id}
      data-testid={id}
      name={field.name}
      onChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      value={field.value}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      showPasswordLabel={t('components:form.labels.showPasswordLabel')}
      hidePasswordLabel={t('components:form.labels.hidePasswordLabel')}
      // autoComplete="off"
      autocomplete="new-password"
      {...getFieldAttributes({ fieldType: 'PasswordInput', name, labelText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
      {...props}
    />
  );
};

export default PasswordInput;
PasswordInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** Specify the size of the Text Input. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** The maximum length of the form field value */
  maxLength: PropTypes.number,
  /** The minimum length of the form field value */
  minLength: PropTypes.number,
  /** The pattern to validate the form field value */
  pattern: PropTypes.string,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
  /** The validation rules for the form field
   * @deprecated use individual attributes instead of rule
   */
};

PasswordInput.defaultProps = {};
