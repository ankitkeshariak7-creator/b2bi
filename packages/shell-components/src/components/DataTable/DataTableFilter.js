import React from 'react';
import { Button, Tag, Section, Popover, PopoverContent, Layer, Grid, Column } from '@carbon/react';
import { Filter } from '@carbon/icons-react';
import { useTranslation } from 'react-i18next';
import { useEffect, useState, useRef } from 'react';
import CDS from '../CDS';
import { useForm } from '../../core/hooks/form';

import './DataTableFilter.scss';

const DataTableFilter = ({ values = {}, defaultValues = {}, filterList = [], containerProperties = {}, onApply, onCancel, onClear, onChange, disabled }) => {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    watch,
    resetField,
    formState: { isDirty },
    reset,
    getValues,
    control,
    setValue
  } = useForm({ defaultValues: defaultValues }, 'filter');
  const [isOpen, setIsOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isChange, setIsChange] = useState(false);
  const [defaultFormValue, setDefaultFormValue] = useState({});
  const [filterListData, setFilterListData] = useState({});
  const [formFieldAttributes, setFormFieldAttributes] = useState({});
  const didInitApply = useRef(false);
  React.useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      const fieldsAttributes = {};
      let isFilterValueChanged = false;
      const currentFormValue = getValues();
      const newFormValue = {};
      filterList.forEach((filter) => {
        let fieldAttributes = {};
        if (filter.getAttributes) {
          fieldAttributes = filter.getAttributes(currentFormValue, filter.name);
        }
        if (fieldAttributes.hasOwnProperty('value')) {
          isFilterValueChanged = true;
          newFormValue[filter.name] = fieldAttributes.value;
          delete fieldAttributes.value;
        }
        fieldsAttributes[filter.name] = fieldAttributes;
      });
      setFormFieldAttributes(fieldsAttributes);
      if (isFilterValueChanged) {
        reset({ ...currentFormValue, newFormValue });
      }
      onChange && onChange(getValues(), { setValue });
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onReset = () => {
    const resetValues = { ...defaultValues };
    filterList.forEach((filter) => {
      if (filter.type === 'checkbox-group') {
        if (!resetValues[filter.name] || !Array.isArray(resetValues[filter.name])) {
          resetValues[filter.name] = [];
        }
      }
    });
    reset(resetValues);
    onClear();
  };
  const OnClose = (key) => {
    resetField(key, { defaultValue: [] });
    if (values[key]?.length) {
      setIsChange(true);
    }
  };
  const onSubmit = (data) => {
    onApply(data);
  };
  /*
  useEffect(() => {
    if (Object.entries(values).length) {
      const formValue = JSON.parse(JSON.stringify(values));
      reset(formValue);
    }
  }, [values]);*/

  // useEffect(() => {

  //   onApply(getValues(), false);
  // }, [isInitialized]);

  useEffect(() => {
    const formDefaultValue = {};
    const filterListDataTemp = {};
    filterList.forEach((filter) => {
      const hasFilterValue = values[filter.name] !== undefined;
      switch (filter.type) {
        case 'input':
        case 'date':
        case 'date-time':
        case 'toggle':
        case 'radio-group':
          formDefaultValue[filter.name] = hasFilterValue ? values[filter.name] : filter.defaultValue ? filter.defaultValue : '';
          break;
        case 'checkbox-group':
          formDefaultValue[filter.name] = hasFilterValue ? values[filter.name] : filter.defaultValue ? filter.defaultValue : [];
          break;
        case 'combobox':
          formDefaultValue[filter.name] = hasFilterValue ? values[filter.name] : filter.defaultValue ? filter.defaultValue : '';
          if (!filterListData[filter.name]) {
            filterListDataTemp[filter.name] = filter.getOptions ? filter.getOptions() : filter.options?.length ? filter.options : [];
          }
          if (formDefaultValue[filter.name] && filterListDataTemp[filter.name]) {
            const updatedValue = filterListDataTemp[filter.name].find((item) => item.id === formDefaultValue[filter.name].id);
            if (updatedValue) {
              formDefaultValue[filter.name] = updatedValue;
            }
          }
          break;
        case 'multiSelect':
          formDefaultValue[filter.name] = hasFilterValue ? values[filter.name] : filter.defaultValue ? filter.defaultValue : '';
          if (!filterListData[filter.name]) {
            filterListDataTemp[filter.name] = filter.getOptions ? filter.getOptions() : filter.options?.length ? filter.options : [];
          }
          if (formDefaultValue[filter.name] && filterListDataTemp[filter.name]) {
            const updatedValue = filterListDataTemp[filter.name].find((item) => item.id === formDefaultValue[filter.name].id);
            if (updatedValue) {
              formDefaultValue[filter.name] = updatedValue;
            }
          }
          break;

        case 'autocomplete':
          formDefaultValue[filter.name] = hasFilterValue ? values[filter.name] : filter.defaultValue ? filter.defaultValue : '';
          // if (!filterListData[filter.name]) {
          filterListDataTemp[filter.name] = filter.getOptions ? filter.getOptions() : filter.options?.length ? filter.options : [];
          // }
          if (formDefaultValue[filter.name] && filterListDataTemp[filter.name]) {
            const updatedValue = filterListDataTemp[filter.name].find((item) => item.id === formDefaultValue[filter.name].id);
            if (updatedValue) {
              formDefaultValue[filter.name] = updatedValue;
            }
          }
          break;
        default:
          formDefaultValue[filter.name] = values[filter.name] !== undefined ? values[filter.name] : filter.defaultValue ? filter.defaultValue : '';
      }
    });
    setFilterListData({
      ...filterListData,
      ...filterListDataTemp
    });
    setDefaultFormValue(formDefaultValue);
    // if (!isInitialized) {
    if (!didInitApply.current) {
      reset(formDefaultValue);

      onApply(formDefaultValue, false); // fire once, explicitly
      didInitApply.current = true;

      setIsInitialized(true);
    }
  }, [filterList]);

  const filterItems = (menu) => {
    return menu?.item?.toLowerCase().includes(menu?.inputValue?.toLowerCase());
  };

  const getFilterItems = (mode = 'default') => {
    return (
      isInitialized &&
      filterList
        .filter((item) => {
          return item.isVisible || item.isVisible === undefined;
        })
        .filter((item) => {
          if (mode === 'default') {
            return true;
          } else if (mode === 'hl') {
            return item?.isHighlighted;
          } else if (mode === 'non-hl') {
            return !item?.isHighlighted;
          }
          // return mode === 'default'?true:mode==='hl'?;
        })
        .map((item, i) => {
          let labelDetail = item?.additionalLabel ? (
            <div className="cds--filter-custom-label">
              <div>{t(item.label)}</div>
              <div>{item.additionalLabel}</div>
            </div>
          ) : (
            t(item.label)
          );
          let fieldAttributes = formFieldAttributes[item.name];
          if (item.type === 'input') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.TextInput className="sfg--filter-field" data-testid={item.id} id={item.id} key={item.name} type="text" name={item.name} labelText={labelDetail} />
              </Column>
            );
          }
          if (item.type === 'date') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.DateInput className="sfg--filter-field" data-testid={item.id} id={item.id} key={item.name} name={item.name} labelText={labelDetail} />
              </Column>
            );
          }
          if (item.type === 'time') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.TimeInput className="sfg--filter-field" data-testid={item.id} id={item.id} key={item.name} name={item.name} labelText={labelDetail} />
              </Column>
            );
          }
          if (item.type === 'date-time') {
            return (
              <Column key={i} className={`column`} data-order={i + 1}>
                <CDS.DateTimeInput className="sfg--filter-field" data-testid={item.id} id={item.id} key={item.name} name={item.name} labelText={labelDetail} {...fieldAttributes} />
              </Column>
            ); // TODO: Need to support setting required through configuration
          }
          if (item.type === 'combobox') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.ComboBox
                  className="sfg--filter-field"
                  data-testid={item.id}
                  id={item.id}
                  key={item.name}
                  items={filterListData[item.name] || []}
                  name={item.name}
                  itemToString={(dataItem) => (dataItem ? (item.displayValue ? dataItem[item.displayValue] : dataItem?.text) : '')}
                  getValue={(dataItem) => dataItem}
                  //selectedItem={getValues(item.name)}
                  //itemToElement={(item) => (item ? <span>{item.text}</span> : '')}
                  titleText={labelDetail}
                  onInputChange={(inputText) => {
                    if (item.getFilteredOptions && inputText.length > 2 /*|| inputText.length === 0*/) {
                      const data = {
                        ...filterListData
                      };
                      item.getFilteredOptions(inputText, item).then((filterList) => {
                        data[item.name] = filterList;
                        setFilterListData(data);
                      });
                    }
                  }}
                  {...fieldAttributes}
                  rules={{
                    onChange: (event) => {
                      if (item?.onChange) {
                        item.onChange(event.target.value);
                      }
                    }
                  }}
                  // shouldFilterItem={filterItems}
                ></CDS.ComboBox>
              </Column>
            );
          }
          if (item.type === 'autocomplete') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.AutoComplete
                  className="sfg--filter-field"
                  multiple={item.multiple}
                  data-testid={item.id}
                  id={item.id}
                  key={item.name}
                  items={filterListData[item.name] || []}
                  name={item.name}
                  itemToString={(dataItem) => (dataItem ? (item.displayValue ? dataItem[item.displayValue] : dataItem?.text) : '')}
                  getValue={(dataItem) => dataItem}
                  controller={item.controller}
                  titleText={labelDetail}
                  displayValue={item.displayValue}
                  searchParam={item.searchParam}
                  {...fieldAttributes}
                  rules={{
                    onChange: (event) => {
                      if (item?.onChange) {
                        item.onChange(event.target.value);
                      }
                    }
                  }}
                ></CDS.AutoComplete>
              </Column>
            );
          }
          if (item.type === 'checkbox-group') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.CheckboxGroup key={item.name} legendText={labelDetail} disabled={item.disabled} className="sfg--filter-field checkbox-group" {...fieldAttributes}>
                  {item.options.map((checkbox, j) => {
                    return (
                      <CDS.Checkbox
                        key={checkbox.name}
                        data-testid={checkbox.id}
                        value={checkbox.value}
                        labelText={item?.mode === 'STATIC' ? checkbox.label : t(checkbox.label)}
                        name={item.name}
                        disabled={checkbox.disabled}
                        id={'filter.' + checkbox.id + '.' + item.name + '.' + checkbox.value}
                      />
                    );
                  })}
                  {watch(item.name)?.length > 0 && (
                    <Tag size="sm" filter type="high-contrast" title={t('components:dataTable.filter.tooltips.clearFilter')} key={item.name + i} onClose={() => OnClose(item.name)}>
                      {watch(item.name).length}
                    </Tag>
                  )}
                </CDS.CheckboxGroup>
              </Column>
            );
          }
          if (item.type === 'radio-group') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.RadioButtonGroup
                  key={item.name}
                  name={item.name}
                  legendText={labelDetail}
                  valueSelected={getValues(item.name)}
                  className="sfg--filter-field radio-group"
                  orientation="vertical"
                >
                  {item.options.map((radio, j) => {
                    return <CDS.RadioButton key={radio.name} name={item.name} id={'filter.' + item.name + '.' + radio.value} labelText={t(radio.label)} value={radio.value} />;
                  })}
                </CDS.RadioButtonGroup>
              </Column>
            );
          }
          if (item.type === 'toggle') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.Toggle
                  key={item.name}
                  labelText={labelDetail}
                  labelA={t(item.labelA)}
                  labelB={t(item.labelB)}
                  name={item.name}
                  id={'filter.' + item.name}
                  className="sfg--filter-field"
                ></CDS.Toggle>
              </Column>
            );
          }
          if (item.type === 'select') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.Select labelText={labelDetail} name={item.name} defaultValue={item.defaultValue} className="sfg--filter-field">
                  {item?.selectValue && <CDS.SelectItem text={t(item.selectTitle)} value={item.selectValue}></CDS.SelectItem>}
                  {item.options.map((item) => (
                    <CDS.SelectItem text={item.label} value={item.id} key={item.id}></CDS.SelectItem>
                  ))}
                </CDS.Select>
              </Column>
            );
          }
          if (item.type === 'multiSelect') {
            return (
              <Column key={i} className="column" data-order={i + 1}>
                <CDS.MultiSelect
                  className="sfg--filter-field"
                  data-testid={item.id}
                  id={item.id}
                  key={item.name}
                  items={filterListData[item.name] || []}
                  name={item.name}
                  itemToString={(dataItem) => (dataItem ? (item.displayValue ? dataItem[item.displayValue] : dataItem?.text) : '')}
                  getValue={(dataItem) => dataItem}
                  //selectedItem={getValues(item.name)}
                  //itemToElement={(item) => (item ? <span>{item.text}</span> : '')}
                  titleText={t(item.label)}
                  {...fieldAttributes}
                  rules={{
                    onChange: (event) => {
                      if (item?.onChange) {
                        item.onChange(event.target.value);
                      }
                    }
                  }}
                  // shouldFilterItem={filterItems}
                ></CDS.MultiSelect>
              </Column>
            );
          }
        })
    );
  };

  // For adjusting column height, two column layout
  const containerRef = React.useRef(null);
  const gridWrapperRef = React.useRef(null);
  const [isTwoColumns, setIsTwoColumns] = useState(false);

  const maxHeight = window.innerHeight - 425; // Set your desired height limit

  const checkHeight = () => {
    if (gridWrapperRef.current && containerRef.current) {
      if (gridWrapperRef.current.offsetHeight > maxHeight) {
        setIsTwoColumns(true);
        containerRef.current.style.width = containerProperties?.highlightFirstColumn ? '675px' : '660px'; // Double the width
      } else {
        setIsTwoColumns(false);
        containerRef.current.style.width = '330px'; // Original width
      }
    }
  };

  useEffect(() => {
    window.addEventListener('resize', checkHeight);
    window.addEventListener('load', checkHeight);
    checkHeight(); // Initial check

    return () => {
      window.removeEventListener('resize', checkHeight);
      window.removeEventListener('load', checkHeight);
    };
  }, [isOpen]);

  return (
    <Layer>
      <Popover
        open={isOpen}
        isTabTip
        autoAlign
        //disabled due to inconsistent behaviour in latest version of carbon
        // onRequestClose={() => setIsOpen(false)}
        align={'bottom-end'}
      >
        <Button
          kind="ghost"
          data-testid="filtericon"
          name="filter"
          aria-label="filter-btn"
          disabled={disabled}
          aria-expanded={isOpen}
          hasIconOnly
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          iconDescription={t('components:dataTable.filter.iconDescription')}
          renderIcon={Filter}
        ></Button>
        <PopoverContent className={`cds-filter-block ${isTwoColumns ? 'cds-filter-block-two-columns' : ''}`}>
          <CDS.Form
            // usePageContainer={usePageContainer}
            className="sfg--filter-form"
            name="filter"
            context={{ register, handleSubmit, watch, resetField, formState: { isDirty }, reset, getValues, control }}
            showLabelSuffix={false}
          >
            <Section className="sfg--filter-header">
              <div className="sfg--filter-title"> {t('components:dataTable.filter.titles.filter')}</div>
              {/* <div>
                <Button kind="ghost" data-testid="filter-clear-btn" name="clear" onClick={() => onReset()} renderIcon={Close} type="reset">
                  {t('components:dataTable.filter.actions.clearFilter')}
                </Button>
              </div> */}
            </Section>
            <Section className="sfg--filter-field-container">
              <Layer level={0}>
                {isInitialized && (
                  <div className="filter-container" ref={containerRef}>
                    <div ref={gridWrapperRef}>
                      <Grid className={`${isTwoColumns ? 'two-columns' : ''} ${containerProperties?.highlightFirstColumn ? 'highlighted-column-filter' : ''}`}>
                        {containerProperties?.highlightFirstColumn ? (
                          <>
                            <Column className="highlighted-column">
                              <Layer>{getFilterItems('hl')}</Layer>
                            </Column>
                            <Column className="supporting-column">{getFilterItems('non-hl')}</Column>
                          </>
                        ) : (
                          getFilterItems()
                        )}
                      </Grid>
                    </div>
                  </div>
                )}
              </Layer>
            </Section>
            <Section className="sfg--fitler-footer">
              <Button
                kind="secondary"
                onClick={() => {
                  onReset();
                  setIsOpen(!isOpen);
                }}
                className=""
                name="cancel"
                data-testid="filter-cancel-btn"
              >
                {t('components:dataTable.filter.actions.resetFilters')}
              </Button>
              <Button type="button" className="" disabled={!isDirty && !isChange} onClick={handleSubmit(onSubmit)} name="apply" data-testid="filter-apply-btn">
                {t('components:dataTable.filter.actions.applyFilters')}
              </Button>
            </Section>
          </CDS.Form>
        </PopoverContent>
      </Popover>
    </Layer>
  );
};

export default DataTableFilter;
export { DataTableFilter };
