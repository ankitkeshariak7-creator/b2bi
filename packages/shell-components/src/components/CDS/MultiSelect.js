import React from 'react';
import { MultiSelect as CDSMultiSelect, FilterableMultiSelect as CDSFilterableMultiSelect } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes, hasFormFieldValueChanged } from './FormUtils';

const MultiSelect = ({
  name,
  rules,
  required,
  disabled,
  validate,
  items,
  itemToString,
  variant = 'filterable',
  getValue,
  label,
  titleText,
  helperText,
  placeholder,
  infoText,
  readOnly,
  onChange,
  onBlur,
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
        value: getValue !== undefined ? val.selectedItems.map((selectedItem) => getValue(selectedItem)) : val.selectedItems.map((selectedItem) => selectedItem.id)
      }
    };
    hasFormFieldValueChanged('MultiSelect', event.target.value, field.value) && field.onChange(event);
  };
  const id = control?._options.name ? control._options.name + '.' + field.name : field.name;

  const selectedItems = items.filter(
    (item) =>
      field?.value &&
      field?.value?.find((selectedItem) => {
        if (typeof selectedItem === 'object') {
          return item.id === selectedItem.id;
        }
        return item.id === selectedItem;
      })
  );
  itemToString = itemToString ? itemToString : (item) => (item ? item.displayValue : '');

  return (
    <>
      {variant === 'filterable' ? (
        <CDSFilterableMultiSelect
          id={id}
          name={field.name}
          onChange={onChangeTemp}
          onBlur={field.onBlur}
          ref={field.ref}
          initialSelectedItems={selectedItems}
          selectedItems={selectedItems}
          items={items}
          itemToString={itemToString}
          invalid={fieldState.invalid}
          invalidText={fieldState.error?.message}
          helperText={helperText}
          autoAlign={true}
          {...getFieldAttributes(
            { fieldType: 'MultiSelectFilterable', name, titleText, disabled, placeholder, infoText, required: processedRules.required, readOnly, size },
            t,
            control
          )}
          {...props}
        />
      ) : (
        <CDSMultiSelect
          id={id}
          name={field.name}
          onChange={onChangeTemp}
          onBlur={field.onBlur}
          ref={field.ref}
          items={items}
          itemToString={itemToString}
          invalid={fieldState.invalid}
          invalidText={fieldState.error?.message}
          selectedItems={selectedItems}
          helperText={helperText}
          autoAlign={true}
          {...getFieldAttributes(
            { fieldType: 'MultiSelect', name, label, titleText, disabled, placeholder, infoText, required: processedRules.required, readOnly, size },
            t,
            control
          )}
          {...props}
        />
      )}
    </>
  );
};

export default MultiSelect;

MultiSelect.propTypes = {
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
  /** Helper function to get selected value in specified way. Default is id. */
  getValue: PropTypes.func,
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

MultiSelect.defaultProps = {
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
