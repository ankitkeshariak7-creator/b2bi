import React from 'react';
import { Checkbox as CDSCheckbox, CheckboxGroup as CDSCheckboxGroup } from '@carbon/react';
import { useFormContext } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const Checkbox = ({ name, rules, disabled, labelText, infoText, readOnly, required, size, deps, ...props }) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required });
  const { register, control } = useFormContext();
  return (
    <>
      <CDSCheckbox
        {...register(name, processedRules)}
        {...getFieldAttributes({ fieldType: 'Checkbox', name, labelText, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
        {...props}
      />
    </>
  );
};

const CheckboxGroup = ({ children, required, rules, name, legendText, infoText, readOnly, orientation, disabled, checked, helperText, hideLabel, ...props }) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, disabled });
  const { control } = useFormContext();
  return (
    <>
      <CDSCheckboxGroup
        {...getFieldAttributes({ fieldType: 'CheckboxGroup', name, legendText, infoText, required: processedRules.required, readOnly, disabled }, t, control)}
        {...props}
      >
        {children}
      </CDSCheckboxGroup>
    </>
  );
};
export default Checkbox;

Checkbox.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The label to assign to the form field */
  labelText: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** Specify the size of the Select Input box. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg'])
};

CheckboxGroup.propTypes = {
  /** specify children of the CheckboxGroup */
  children: PropTypes.node,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /** The name to assign to the form field */
  name: PropTypes.string,
  /** The legend text to assign to the form field */
  legendText: PropTypes.string,
  /** The tooltip assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** Whether the form field is checked */
  checked: PropTypes.bool,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** Whether the form label is hidden */
  hideLabel: PropTypes.bool
};

Checkbox.defaultProps = {
  name: '',
  rules: {},
  disabled: false,
  labelText: '',
  infoText: '',
  readOnly: false,
  size: '',
  deps: []
};

CheckboxGroup.defaultProps = {
  children: [],
  required: false,
  rules: {},
  name: '',
  legendText: '',
  infoText: '',
  readOnly: false,
  disabled: false,
  checked: false,
  helperText: '',
  hideLabel: false
};

export { Checkbox, CheckboxGroup };
