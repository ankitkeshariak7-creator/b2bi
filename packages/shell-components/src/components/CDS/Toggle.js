import React from 'react';
import { Toggle as CDSToggle } from '@carbon/react';
import { useController, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { processRules, getFieldAttributes } from './FormUtils';

const Toggle = ({ name, disabled, rules, id: tId, labelText, readOnly, infoText, onChange, onBlur, value, ref, deps, size, ...props }) => {
  const { t } = useTranslation();
  const { control } = useFormContext();
  const processedRules = processRules(rules, t, { onChange, onBlur, value, disabled, name, ref, deps });
  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });
  const onToggle = (value) => {
    const event = {
      type: 'onChange',
      target: {
        name: name,
        type: '',
        value: value
      }
    };
    field.onChange(event);
  };
  const id = tId || (control?._options.name ? control._options.name + '.' + name : name);
  return (
    <>
      <div className="cds--form-item cds--text-input-wrapper cds--toggle-wrapper">
        <div className="cds--text-input__field-outer-wrapper">
          <div className="cds--text-input__field-wrapper" data-invalid={fieldState.invalid}>
            <CDSToggle
              id={id}
              data-testid={id}
              name={field.name}
              defaultToggled={field.value}
              toggled={field.value || false}
              data-toggled={true}
              onToggle={(event) => onToggle(event)}
              invalid={fieldState.invalid}
              isTouched={fieldState.isTouched}
              isDirty={fieldState.isDirty}
              error={fieldState.error}
              {...getFieldAttributes({ fieldType: 'Toggle', name, labelText, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
              {...props}
            />
          </div>
          {fieldState.invalid && (
            <div className="cds--form-requirement" id={`${id}-error-msg`} dir="auto">
              {fieldState.error.message}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

Toggle.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** Specify the size of the Text Input. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
};
Toggle.defaultProps = {};
export default Toggle;
