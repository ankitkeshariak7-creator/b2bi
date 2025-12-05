import React from 'react';
import { RadioButton as CDSRadioButton, RadioButtonGroup as CDSRadioButtonGroup, RadioButtonSkeleton } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const RadioButton = React.memo(
  ({ name, rules, value, disabled, labelText, infoText, readOnly, hideLabel, labelPosition, onClick, onBlur, required, validate, size, deps, ...props }) => {
    const { t } = useTranslation();
    const processedRules = processRules(rules, t, { required, onClick, onBlur, disabled, validate, deps });
    const { control } = useFormContext();

    const {
      field,
      fieldState: { invalid, error },
      formOptions
    } = useController({
      name,
      control,
      rules: processedRules
    });

    const id = control?._options.name ? control._options.name + '.' + name + '.' + value : name + '.' + value;

    return (
      <CDSRadioButton
        id={id}
        name={name}
        ref={field.ref}
        disabled={disabled}
        value={value}
        {...getFieldAttributes({ fieldType: 'RadioButton', name, labelText, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
        {...props}
      />
    );
  }
);

const RadioButtonGroup = ({
  name,
  disabled,
  rules,
  required,
  children,
  legendText,
  infoText,
  readOnly,
  onClick,
  labelText,
  helperText,
  labelPosition,
  orientation,
  onChange,
  deps,
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, disabled, onChange, deps });
  const { control } = useFormContext();
  // const { name: rName, onChange, onBlur, ref } = register(name, rules);
  const {
    field,
    fieldState: { invalid, error },
    formOptions
  } = useController({
    name,
    control,
    rules: processedRules
  });
  const onChangeRadioGroup = (val, nm, event) => {
    field.onChange(event);
  };
  // TODO: Remove setting key and find other ways to make radio button work with valueSelected
  return (
    <>
      <CDSRadioButtonGroup
        key={field.name}
        name={field.name}
        onChange={onChangeRadioGroup}
        orientation={orientation}
        defaultSelected={field.value}
        valueSelected={field.value}
        onBlur={field.onBlur}
        invalid={invalid}
        invalidText={error?.message}
        {...getFieldAttributes({ fieldType: 'RadioButtonGroup', name, legendText, infoText, required: processedRules.required, readOnly, disabled }, t, control)}
        {...props}
      >
        {children}
      </CDSRadioButtonGroup>
    </>
  );
};
export default RadioButton;

RadioButton.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** The name to assign to the form field */
  value: PropTypes.string,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The label to assign to the form field */
  labelText: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Property to hide the label to the form field */
  hideLabel: PropTypes.bool,
  /** specify label position of the radio button */
  labelPosition: PropTypes.string,
  /** The function to call when the form field is clicked */
  onClick: PropTypes.func,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
};

RadioButtonGroup.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** specify children of the radio button group */
  children: PropTypes.node,
  /** specify legend text of the radio button */
  legendText: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** The function to call when the form field is clicked */
  onClick: PropTypes.func,
  /** The label to assign to the form field */
  labelText: PropTypes.string,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** specify label position of the radio button */
  labelPosition: PropTypes.string,
  /** Provide how radio buttons should be displayed */
  orientation: PropTypes.string,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string)
};

RadioButton.defaultProps = {
  name: '',
  rules: {},
  value: '',
  disabled: false,
  labelText: '',
  infoText: '',
  readOnly: false,
  hideLabel: false,
  labelPosition: '',
  onClick: null,
  onBlur: null,
  required: false,
  validate: null,
  size: '',
  deps: []
};

RadioButtonGroup.defaultProps = {
  name: '',
  disabled: false,
  rules: {},
  required: false,
  children: [],
  legendText: '',
  infoText: '',
  readOnly: false,
  onClick: null,
  labelText: '',
  helperText: '',
  labelPosition: '',
  orientation: '',
  onChange: null,
  deps: []
};

export { RadioButton, RadioButtonGroup };
