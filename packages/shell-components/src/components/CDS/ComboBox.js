import React from 'react';
import { ComboBox as CDSComboBox } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { processRules, getFieldAttributes, hasFormFieldValueChanged } from './FormUtils';

/*
 *
 * Known issues:
 * https://github.com/carbon-design-system/carbon/issues/17382
 * https://github.com/carbon-design-system/carbon/issues/17192
 * https://github.com/carbon-design-system/carbon/issues/18158
 * https://github.com/carbon-design-system/carbon/issues/18137
 */

const ComboBox = ({
  name,
  rules,
  disabled,
  required,
  validate,
  onChange,
  onBlur,
  items,
  itemToString,
  getValue,
  titleText,
  placeholder,
  infoText,
  helperText,
  readOnly,
  onInputChange,
  disableClear = false,
  deps,
  size,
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

  const onChangeTemp = (val) => {
    const event = {
      type: 'onChange',
      target: {
        name: field.name,
        type: '',
        value: getValue !== undefined ? getValue(val.selectedItem) : val.selectedItem?.id === undefined ? null : val.selectedItem?.id
      }
    };
    hasFormFieldValueChanged('Combobox', event.target.value, field.value) && field.onChange(event);
  };

  const onInputChangeTemp = (inputText) => {
    onInputChange && onInputChange(inputText);
    if (field.value && inputText.length === 0) {
      const event = {
        type: 'onChange',
        target: {
          name: field.name,
          type: '',
          value: undefined
        }
      };
      field.onChange(event);
    }
  };

  const id = control?._options.name ? control._options.name + '.' + field.name : field.name;
  const selectedItem =
    items &&
    field.value &&
    items.filter((item) => {
      if (typeof field.value === 'object') {
        return item.id === field.value.id;
      }
      return item.id === field.value;
    })?.[0];
  // const defaultGetDisplayValue =()
  itemToString = itemToString ? itemToString : (item) => (item ? item.displayValue : '');
  const filterItems = (menu) => {
    return menu?.item.displayValue?.toLowerCase().includes(menu?.inputValue?.toLowerCase());
  };

  const handleKeyDown = (event) => {
    if (disableClear) {
      event.preventDefault();
    }
  };

  const additionalProps = {};
  if (disableClear || readOnly) {
    additionalProps.onKeyDown = handleKeyDown;
  }

  return (
    <CDSComboBox
      id={id}
      name={field.name}
      onChange={onChangeTemp}
      onBlur={field.onBlur}
      ref={field.ref}
      initialSelectedItem={selectedItem}
      selectedItem={selectedItem}
      items={items}
      itemToString={itemToString}
      invalid={fieldState.invalid}
      invalidText={fieldState.error?.message}
      onInputChange={onInputChangeTemp}
      helperText={helperText}
      autoAlign={true}
      {...getFieldAttributes({ fieldType: 'Combobox', name, titleText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
      // shouldFilterItem={filterItems}
      {...additionalProps}
      {...props}
    />
  );
};

export default ComboBox;

ComboBox.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  titleText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** The dropdown items. It can be array or array of objects. */
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  /** Helper function passed to downshift that allows the library to render a given item to a string label. */
  itemToString: PropTypes.func.isRequired,
  /** Helper function executed when input is changed. */
  onInputChange: PropTypes.func,
  /** Helper function to get selected value in specified way. Default is id. */
  getValue: PropTypes.func,
  /** Disable clearing to typed input. Default is false*/
  disableClear: PropTypes.bool,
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

ComboBox.defaultProps = {
  infoText: '',
  helperText: '',
  placeholder: '',
  rules: {},
  disabled: false,
  readOnly: false,
  required: false,
  validate: null,
  onChange: null,
  onBlur: null,
  deps: []
};
