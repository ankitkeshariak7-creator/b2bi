import React from 'react';
import { DatePicker, DatePickerInput, TimePicker, TimePickerSelect, SelectItem } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes, timeInputModeAttributes, timeFormatValidator } from './FormUtils';
import './DateTimeInput.scss';

const DateTimeInput = ({
  name,
  rules,
  disabled,
  readOnly,
  className,
  allowDateInput = true,
  timeInputMode,
  maxDate,
  minDate,
  labelText,
  infoText,
  required,
  validate,
  onChange,
  onBlur,
  deps,
  size,
  ...props
}) => {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language.split('-')[0].split('_')[0]; // Extract 'en' from 'en-US' or 'en_US'

  const processedRules = processRules({ ...rules }, t, { required, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: {
      ...processedRules,
      ...(processedRules?.validate
        ? {}
        : {
            validate: ({ date, time } = {}) => {
              if (rules?.required || required) {
                if (!date) return t('shell:form.validations.required');
                if (!time) return t('shell:form.validations.required');
              } else {
                if (date && !time) return t('shell:form.validations.required');
              }

              const isInvalidData = timeFormatValidator(time, timeInputAttributes);
              if (time && isInvalidData) {
                return t('shell:form.validations.patterns_TIME');
              }
            }
          })
    }
  });
  const id = control?._options.name ? control._options.name + '.' + name : name;

  const timeInputAttributes = timeInputModeAttributes(timeInputMode);

  function isDateValid(dateStr) {
    return !isNaN(new Date(dateStr));
  }

  function formatDateInput(dateString) {
    const date = new Date(dateString);
    if (isDateValid(date)) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } else {
      return '';
    }
  }

  return (
    <div className="cds-datetime-input" name={`${field.name}-datetime`}>
      <DatePicker
        allowInput={allowDateInput}
        dateFormat={props?.dateFormat || 'Y-m-d'}
        className={`cds-datetime-date ${className}`}
        datePickerType="single"
        onChange={(inputValue) => {
          field.onChange({
            ...field.value,
            date: formatDateInput(inputValue),
            ...(inputValue?.length === 0 ? { time: '' } : { time: field.value?.time ? field.value?.time : timeInputMode === 'hms' ? '12:00:00' : '12:00' })
          });
        }}
        onClose={function noRefCheck() {}}
        onOpen={function noRefCheck() {}}
        value={field.value?.date}
        disabled={disabled}
        autocomplete="off"
        readOnly={readOnly}
        maxDate={maxDate}
        minDate={minDate}
        locale={currentLocale}
      >
        <DatePickerInput
          autocomplete="off"
          id={`${id}_date`}
          name={field.name}
          onChange={(inputValue) => {
            field.onChange({
              ...field.value,
              date: formatDateInput(inputValue),
              ...(inputValue === '' ? { time: '' } : { time: field.value?.time ? field.value?.time : timeInputMode === 'hms' ? '12:00:00' : '12:00' })
            });
          }}
          onBlur={field.onBlur}
          ref={field.ref}
          invalid={fieldState.invalid}
          pattern="\d{4}-\d{2}-\d{2}"
          // invalidText={error?.message}
          readOnly={readOnly}
          placeholder={props?.placeholder || 'YYYY-MM-DD'}
          {...getFieldAttributes({ fieldType: 'DateTimeInput', name, labelText, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
          {...props}
          // placeholder="YYYY-MM-DD"
        />
      </DatePicker>

      <TimePicker
        className={`cds-datetime-time ${timeInputAttributes.className} ${className}`}
        id={`${id}_time`}
        placeholder={timeInputAttributes.placeholder}
        value={field.value?.time}
        onChange={(event) => {
          field.onChange({ ...field.value, time: event?.target?.value });
        }}
        onBlur={field.onBlur}
        disabled={disabled}
        invalid={fieldState.invalid}
        invalidText={fieldState.error?.message}
        required={true}
        autocomplete="off"
        pattern={timeInputAttributes.pattern}
        maxlength={timeInputAttributes.maxlength}
        readOnly={readOnly}
        {...(size ? { size: size } : {})}
      >
        <TimePickerSelect
          id="time-picker-select"
          labelText="AM/PM"
          value={field.value?.meridiemIndicator}
          onChange={(event) => field.onChange({ ...field.value, meridiemIndicator: event?.target?.value })}
        >
          <SelectItem value="AM" text="AM" disabled={readOnly} />
          <SelectItem value="PM" text="PM" disabled={readOnly} />
        </TimePickerSelect>
      </TimePicker>
    </div>
  );
};

export default DateTimeInput;

DateTimeInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Flatpickr prop passthrough enables direct date input, and when set to false, we must clear dates manually by resetting the value prop to empty string making it a controlled input. */
  allowDateInput: PropTypes.bool,
  /** Formats of time input. Supports two mode- hm & hms. Default is hm. */
  timeInputMode: PropTypes.string,
  /** The maximum date that a user can pick to. */
  maxDate: PropTypes.string,
  /** The minimum date that a user can start picking from. */
  minDate: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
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
  /** Specify the size of the component. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The validation rules for the form field */
  rules: PropTypes.object
};

DateTimeInput.defaultProps = {
  infoText: '',
  rules: {},
  disabled: false,
  readOnly: false,
  required: false,
  timeInputMode: 'hm',
  validate: null,
  onChange: null,
  onBlur: null,
  deps: []
};
