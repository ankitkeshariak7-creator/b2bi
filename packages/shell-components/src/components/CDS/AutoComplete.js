import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useFormContext, useController } from 'react-hook-form';
import { FilterableMultiSelect as CDSFilterableMultiSelect, ComboBox as CDSComboBox, InlineLoading } from '@carbon/react';
import { processRules, getFieldAttributes, hasFormFieldValueChanged } from './FormUtils';
import { useTranslation } from 'react-i18next';

const AutoComplete = ({
  name,
  className,
  titleText,
  placeholder,
  validate,
  infoText,
  required,
  readOnly,
  items,
  rules,
  disabled,
  itemToString,
  getValue,
  controller,
  multiple = false,
  initialSelectedValue = null,
  onChange,
  onBlur,
  itemsPerFetch = 20,
  mode = 'default',
  displayValue = 'name',
  searchParam = 'name',
  deps,
  size,
  ...props
}) => {
  let autocompleteController = controller;
  let inv = initialSelectedValue ? (Array.isArray(initialSelectedValue) ? initialSelectedValue : [initialSelectedValue]) : [];

  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, validate, disabled, onChange, onBlur, deps });
  const { control } = useFormContext();
  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });

  const [focused, setFocused] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [dropdownOptions, setDropdownOptions] = useState(inv);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState('inactive');

  const addEnterButton = async () => {
    const toggleInput = await document
      ?.getElementById(`cds--autocomplete-component-${name}`)
      ?.querySelector('.cds--autocomplete')
      ?.querySelector('.cds--list-box__field')
      ?.querySelector('.cds--list-box__menu-icon');
    toggleInput.style.display = 'none';

    const lazyIconInput = await document?.getElementById(`cds--autocomplete-component-${name}`)?.querySelector('.cds--autocomplete')?.querySelector('.cds--list-box__field');
    let a = document.createElement('button');
    a.id = `cds--autocomplete-enter-${name}`;
    a.className = 'cds--list-box__menu-icon cds--autocomplete-enter-disabled';
    a.type = 'button';
    a.role = 'button';
    a.tabIndex = '-1';
    a.ariaLabel = t('components:common.ariaLabel.autocompleteRightArrow');
    a.onclick = function () {
      onSearchClick();
    };

    a.innerHTML =
      '<svg focusable="false" preserveAspectRatio="xMidYMid meet" fill="currentColor" width="16" height="16" viewBox="0 0 32 32" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M28 6H30V26H28zM17 6L15.57 7.393 23.15 15 2 15 2 17 23.15 17 15.57 24.573 17 26 27 16 17 6z"></path></svg>';

    lazyIconInput.appendChild(a);
  };

  const updateEnterButtonState = (state) => {
    const lazyInput = document?.getElementById(`cds--autocomplete-enter-${name}`);
    if (lazyInput) {
      if (state) {
        lazyInput.className = 'cds--list-box__menu-icon cds--autocomplete-enter-disabled';
      } else {
        lazyInput.className = 'cds--list-box__menu-icon';
      }

      lazyInput.disabled = state;
    }
  };

  const onSearchClick = () => {
    const formName = control?._options?.name;
    const lazyInput = document?.getElementById(props?.id ? props.id : multiple ? `${formName + '.' + name + '-input'}` : `${formName + '.' + name}`);
    let enterEvent = new KeyboardEvent('keyup', {
      key: 'Enter',
      keyCode: 13,
      which: 13
    });
    lazyInput.dispatchEvent(enterEvent);
  };

  const updateDropdownOptions = (data) => {
    let tempDropdownList = dropdownOptions.concat(data);
    if (pageCount + 1 < totalPages) {
      tempDropdownList.push({
        id: 'load-more',
        [displayValue]: t('shell:common.actions.loadMore'),
        disabled: true,
        onClick: () => {
          setPageCount((count) => count + 1);
        }
      });
    } else {
      tempDropdownList = tempDropdownList.filter((item) => item.id !== 'load-more');
    }

    const arrayUniqueByKey = [...new Map(tempDropdownList.map((item) => [item['id'], item])).values()];
    arrayUniqueByKey.push(
      arrayUniqueByKey.splice(
        arrayUniqueByKey.findIndex((v) => v.id === 'load-more'),
        1
      )[0]
    );

    setDropdownOptions(arrayUniqueByKey);
  };

  const getDropdownList = async (pageCount, search) => {
    setLoading('active');
    const res = await autocompleteController({ page: pageCount, size: itemsPerFetch, ...(search && { [searchParam]: search }) });
    setTotalPages(res?.data?.meta?.totalPages);
    setLoading('finished');
    setTimeout(() => {
      setLoading('inactive');
    }, 1500);
  };

  const getDropdownSearchList = async (search) => {
    setLoading('active');
    const res = await autocompleteController({ [searchParam]: search, page: pageCount, size: itemsPerFetch });
    setTotalPages(res?.data?.meta?.totalPages);
    setLoading('finished');
    setTimeout(() => {
      setLoading('inactive');
    }, 1500);
  };

  const onInputBoxChange = (value) => {
    setDropdownSearch(value);
    updateEnterButtonState(value ? false : true);
    if (value.length < dropdownSearch.length && !value) {
      setPageCount(0);
      getDropdownList(0, value);
    }
  };

  useEffect(() => {
    if (focused && mode == 'default') getDropdownList(pageCount, dropdownSearch);
  }, [pageCount, focused]);

  useEffect(() => {
    if (items && items.length > 0) {
      updateDropdownOptions(items);
    }
  }, [items]);

  useEffect(() => {
    setFocused(true);
  }, []);

  useEffect(() => {
    if (focused) {
      addEnterButton();
    }
  }, [focused]);

  const eventDef = (event) => {
    if (event.key === 'Enter') {
      getDropdownSearchList(dropdownSearch);
    }
  };

  useEffect(() => {
    if (focused) {
      const formName = control?._options?.name;
      const lazyInput = document?.getElementById(props?.id ? props.id : multiple ? `${formName + '.' + name + '-input'}` : `${formName + '.' + name}`);

      lazyInput?.addEventListener('keyup', eventDef);
      return () => lazyInput.removeEventListener('keyup', eventDef);
    }
  }, [dropdownSearch]);

  //methods

  //for single select
  const onChangeTemp = async (val) => {
    if (val?.inputValue) {
      return;
    }

    if (val?.selectedItem === null) {
      field.onChange(null);
      // updateEnterButtonState(false);
    } else {
      const event = {
        type: 'onChange',
        target: {
          name: field.name,
          type: '',
          value: getValue !== undefined ? getValue(val.selectedItem) : val.selectedItem?.id === undefined ? null : val.selectedItem?.id
        }
      };
      hasFormFieldValueChanged('Combobox', event.target.value, field.value) && field.onChange(event);
      // updateEnterButtonState(true);
    }
  };

  const selectedItem =
    !multiple &&
    dropdownOptions &&
    field.value &&
    dropdownOptions.filter((item) => {
      if (typeof field.value === 'object') {
        return item.id === field.value.id;
      }
      return item.id === field.value;
    })?.[0];

  //for multiselect
  const onChangeTempMS = (val) => {
    if (val?.selectedItem === null) {
      field.onChange(null);
    } else {
      field.onChange(getValue !== undefined ? val.selectedItems.map((selectedItem) => getValue(selectedItem)) : val.selectedItems.map((selectedItem) => selectedItem.id));
    }
  };

  const selectedItems =
    multiple &&
    dropdownOptions.filter((item) =>
      field.value?.find((selectedItem) => {
        if (typeof selectedItem === 'object') {
          return item.id === selectedItem.id;
        }
        return item.id === selectedItem;
      })
    );

  itemToString = itemToString ? itemToString : (item) => (item ? item[displayValue] : '');
  const filterItems = (menu) => {
    if (
      menu?.item?.id === 'load-more' &&
      pageCount + 1 < totalPages &&
      dropdownOptions.filter((option) => option[displayValue]?.toLowerCase().includes(menu?.inputValue?.toLowerCase())).length > 0
    ) {
      return true;
    }
    return menu?.item[displayValue]?.toLowerCase().includes(menu?.inputValue?.toLowerCase());
  };

  const id = control?._options.name ? control._options.name + '.' + field.name : field.name;

  return (
    <div id={`cds--autocomplete-component-${field.name}`} key={field.value + props?.key}>
      {multiple ? (
        <CDSFilterableMultiSelect
          className={`cds--autocomplete ${className}`}
          titleText={titleText}
          placeholder={placeholder}
          id={id}
          name={field.name}
          onChange={onChangeTempMS}
          onBlur={field.onBlur}
          disabled={disabled}
          ref={field.ref}
          initialSelectedItems={selectedItems}
          selectedItems={selectedItems}
          items={dropdownOptions}
          itemToString={itemToString}
          invalid={fieldState.invalid}
          invalidText={fieldState.error?.message}
          selectionFeedback="top-after-reopen"
          autoAlign={true}
          onInputValueChange={(searchText) => {
            onInputBoxChange(searchText);
          }}
          // compareItems={() => {}}
          {...getFieldAttributes({ fieldType: 'Autocomplete', name, titleText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
          {...props}
          itemToElement={(item) => {
            if (item?.id === 'load-more') {
              return (
                <div className="sfg--autocomplete--load-more" onClick={item?.onClick}>
                  {loading !== 'inactive' ? (
                    <InlineLoading status={loading} description={loading === 'finished' ? t('shell:common.actions.done') : t('shell:common.actions.loading')} />
                  ) : (
                    item?.[displayValue]
                  )}
                </div>
              );
            } else {
              return props?.itemToElement ? props?.itemToElement(item) : item?.[displayValue];
            }
          }}
        />
      ) : (
        <>
          <CDSComboBox
            allowCustomValue
            className={`cds--autocomplete ${className}`}
            titleText={titleText}
            placeholder={placeholder}
            id={id}
            name={field.name}
            onChange={onChangeTemp}
            onBlur={field.onBlur}
            disabled={disabled}
            ref={field.ref}
            selectedItem={selectedItem}
            items={dropdownOptions}
            itemToString={itemToString}
            invalid={fieldState.invalid}
            invalidText={fieldState.error?.message}
            shouldFilterItem={filterItems}
            autoAlign={true}
            onInputChange={(searchText) => {
              // setDropdownSearch(searchText);
              onInputBoxChange(searchText);
            }}
            {...getFieldAttributes({ fieldType: 'Autocomplete', name, titleText, placeholder, infoText, required: processedRules.required, readOnly, disabled, size }, t, control)}
            {...props}
            itemToElement={(item) => {
              if (item?.id === 'load-more') {
                return (
                  <div className="sfg--autocomplete--load-more" onClick={item?.onClick}>
                    {loading !== 'inactive' ? (
                      <InlineLoading status={loading} description={loading === 'finished' ? t('shell:common.actions.done') : t('shell:common.actions.loading')} />
                    ) : (
                      item?.[displayValue]
                    )}
                  </div>
                );
              } else {
                return props?.itemToElement ? props?.itemToElement(item) : item?.[displayValue];
              }
            }}
          />
        </>
      )}
    </div>
  );
};

export default AutoComplete;

AutoComplete.propTypes = {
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
  /** Array containing items to be part on initial component load. */
  initialSelectedValue: PropTypes.array,
  /** Helper function dedicated to fetch new items for dropdown. It will be called when component loaded initially, clicked on "Load more..." or while searching. */
  controller: PropTypes.func,
  /** Allow multiselect. Default is `false` */
  multiple: PropTypes.bool,
  /** Number of items fetched on initial load and when clicked on "Load more...". Default is 20 */
  itemsPerFetch: PropTypes.number,
  /** Modes support. "default" for load and search items, "search" for search only mode. */
  mode: PropTypes.string,
  /** Key which will be picked for displaying the items. Default is "name" */
  displayValue: PropTypes.string,
  /** Parameter against which search string will be assigned. Default is "name" */
  searchParam: PropTypes.string,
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

AutoComplete.defaultProps = {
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
