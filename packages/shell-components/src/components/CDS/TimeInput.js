import React from 'react';
import { TimePicker, TimePickerSelect, SelectItem } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes, timeInputModeAttributes, timeFormatValidator } from './FormUtils';
import './TimeInput.scss';

const TimeInput = ({ name, rules, labelText, infoText, required, disabled, validate, className, onChange, onBlur, placeholder, readOnly, timeInputMode, size, deps, ...props }) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, disabled, validate, onChange, onBlur, deps });
  const { control } = useFormContext();
  const timeInputAttributes = timeInputModeAttributes(timeInputMode);

  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: {
      ...processedRules,
      ...(processedRules?.validate
        ? {}
        : {
            validate: (value) => {
              const isInvalidData = timeFormatValidator(value?.time, timeInputAttributes);
              if (value?.time && isInvalidData) {
                return t('shell:form.validations.patterns_TIME');
              }
            }
          })
    }
  });
  const id = control?._options.name ? control._options.name + '.' + name : name;

  return (
    <TimePicker
      className={`cds--timeinput ${className} ${timeInputAttributes.className}`}
      id={`${id}`}
      data-testid={id}
      name={field.name}
      placeholder={timeInputAttributes.placeholder}
      value={field.value?.time}
      // onChange={field.onChange}
      onChange={(event) => {
        field.onChange({ ...field.value, time: event?.target?.value });
      }}
      onBlur={field.onBlur}
      disabled={field.disabled}
      ref={field.ref}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      pattern={timeInputAttributes.pattern}
      maxlength={timeInputAttributes.maxlength}
      {...getFieldAttributes({ fieldType: 'TimeInput', name, labelText, infoText, required: processedRules.required, readOnly, size }, t, control)}
      {...props}
    >
      <TimePickerSelect
        id={`${id}-select`}
        labelText="AM/PM"
        value={field.value?.meridiemIndicator}
        onChange={(event) => field.onChange({ ...field.value, meridiemIndicator: event?.target?.value })}
      >
        <SelectItem value="AM" text="AM" readOnly={props.readOnly} />
        <SelectItem value="PM" text="PM" readOnly={props.readOnly} />
      </TimePickerSelect>
    </TimePicker>
  );
};

export default TimeInput;

TimeInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** Specify an optional className to be applied to the container node */
  className: PropTypes.string,
  /** Formats of time input. Supports two mode- hm & hms. Default is hm. */
  timeInputMode: PropTypes.string,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** Specify the size of the component. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** The validation rules for the form field */
  rules: PropTypes.object
};

TimeInput.defaultProps = {
  infoText: '',
  rules: {},
  timeInputMode: 'hm',
  disabled: false,
  validate: null,
  readOnly: false,
  required: false,
  onChange: null,
  onBlur: null,
  deps: []
};
