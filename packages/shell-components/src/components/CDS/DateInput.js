import React from 'react';
import { DatePicker, DatePickerInput } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';
import './DateInput.scss';

const DateInput = ({ name, rules, labelText, infoText, className, allowInput = true, readOnly, required, disabled, maxDate, minDate, onChange, onBlur, size, deps, ...props }) => {
  const { t, i18n } = useTranslation();
  const processedRules = processRules(rules, t, { required, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({ name, control, rules: processedRules });
  const id = control?._options.name ? control._options.name + '.' + name : name;
  const currentLocale = i18n.language.split('-')[0].split('_')[0]; // Extract 'en' from 'en-US' or 'en_US'

  return (
    <DatePicker
      allowInput={allowInput}
      className={`cds--dateinput ${className}`}
      datePickerType="single"
      onChange={field.onChange}
      onClose={function noRefCheck() {}}
      onOpen={function noRefCheck() {}}
      value={field.value}
      readOnly={readOnly}
      maxDate={maxDate}
      minDate={minDate}
      dateFormat="m/d/Y"
      locale={currentLocale}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
    >
      <DatePickerInput
        id={id}
        data-testid={id}
        name={field.name}
        ref={field.ref}
        onBlur={field.onBlur}
        disabled={field.disabled}
        invalid={fieldState.invalid}
        invalidText={fieldState.error?.message}
        {...getFieldAttributes({ fieldType: 'DateInput', name, labelText, infoText, required: processedRules.required, readOnly, size }, t, control)}
        {...props}
        placeholder="mm/dd/yyyy"
      />
    </DatePicker>
  );
};

export default DateInput;

DateInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** Specify an optional className to be applied to the container node */
  className: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Flatpickr prop passthrough enables direct date input, and when set to false, we must clear dates manually by resetting the value prop to empty string making it a controlled input. */
  allowInput: PropTypes.bool,
  /** The maximum date that a user can pick to. */
  maxDate: PropTypes.string,
  /** The minimum date that a user can start picking from. */
  minDate: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** Specify the size of the component. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
};

DateInput.defaultProps = {
  infoText: '',
  rules: {},
  disabled: false,
  readOnly: false,
  required: false,
  onChange: null,
  onBlur: null,
  deps: []
};
