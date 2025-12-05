import React, { useState, useEffect, useRef } from 'react';
import {
  Button,
  DataTable,
  DataTableSkeleton,
  OverflowMenu,
  OverflowMenuItem,
  Pagination,
  TableContainer,
  Table,
  TableHead,
  TableExpandHeader,
  TableRow,
  TableExpandRow,
  TableExpandedRow,
  TableHeader,
  TableBody,
  TableCell,
  TableToolbar,
  TableBatchActions,
  TableBatchAction,
  TableToolbarContent,
  TableToolbarSearch,
  TableToolbarMenu,
  TableToolbarAction,
  TableSelectAll,
  TableSelectRow,
  MenuButton,
  MenuItem
} from '@carbon/react';
import { Filter, Renew } from '@carbon/icons-react';
import { useTranslation } from 'react-i18next';
import DataTableFilter from './DataTableFilter';
import TransformTableData from './transform-table-data';
import { Grid, Column, Tag, Link } from '@carbon/react';
import { SFGEmptyState as EmptyState } from '../EmptyState/EmptyState';
import AppliedFilter from './AppliedFilter';
import DataTableUtil from './DataTableUtil';
import { ObjectUtil } from '../../core';
import PropTypes from 'prop-types';
// import { useResource } from '../../core/providers/ResourceProvider';
import './DataTable.scss';
import { useDatatable } from '../../core';
import { useSize } from '../../providers/size';

// const rowSelect = ['none', 'single', 'multiple', 'all'];

const columnClasses = {
  label: 'sfg--data-table--column-label',
  tooltip: 'sfg--data-table--column-tooltip',
  'label-icon': 'sfg--data-table--column-label-icon',
  'icon-label': 'sfg--data-table--column-icon-label',
  button: 'sfg--data-table--column-button',
  link: 'sfg--data-table--column-link',
  'link-icon': 'sfg--data-table--column-link-icon',
  'array-label': 'sfg--data-table--column-array-label',
  'tag-label': 'sfg--data-table--column-tag-label'
};

const SFGDataTable = React.memo(
  ({
    name,
    useResource,
    data,
    totalItems,
    controller: pController,
    config,
    className,
    emptyState,
    loadingState,
    expandible,
    defaultExpandibleRows,
    getProcessListInput,
    getListData,
    getListItemDetails,
    ...props
  }) => {
    const [isFilterEnabled, setIsFilterEnabled] = useState(false);
    const { t, i18n } = useTranslation();
    const { hasAccess } = useResource();
    const [rows, setRows] = useState([]);
    const [rowObj, setRowObj] = useState({});
    const [colObj, setColObj] = useState({});
    const [headerData, setHeaderData] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedRowDetails, setSelectedRowDetails] = useState({});
    /*const [controller, setController] = useState(() => {
      const datatableController = useDatatable({
        processListInput: getProcessListInput,
        getListData,
        getListItemDetails
      });

      return datatableController;
    });
    */

    const controller =
      pController ||
      useDatatable({
        processListInput: getProcessListInput,
        getListData,
        getListItemDetails
      });

    const size = useSize().resolveSize(props.size, ['xs', 'sm', 'md', 'lg', 'xl']);

    const isLTR = document.documentElement.getAttribute('dir') === 'ltr' || !document.documentElement.getAttribute('dir');

    useEffect(() => {
      controller.setDefaultFilter(config?.filterConfig?.defaultValues || {});
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      setRowObj(ObjectUtil.arrayToObject(data, 'id'));
      if (config.paginationConfig?.mode === 'client' || config.paginationConfig?.mode === undefined) {
        setRows(DataTableUtil.paginate(TransformTableData(data, config.columnConfig, t, i18n.language), controller.paginationState));
      } else if (config.paginationConfig?.mode === 'server' || config.paginationConfig?.mode === 'mixed') {
        setRows(TransformTableData(data, config.columnConfig, t, i18n.language));
      }
      setSelectedRows([]);
    }, [data, loadingState]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      if (controller.paginationState) {
        if (config.paginationConfig?.mode === 'client' || config.paginationConfig?.mode === undefined) {
          setRows(DataTableUtil.paginate(TransformTableData(data, config.columnConfig, t, i18n.language), controller.paginationState));
        } else if (config.paginationConfig?.mode === 'server') {
          //controller.paginationChange({ page: controller.paginationState.page - 1, pageSize: controller.paginationState.pageSize });
        } else if (config.paginationConfig?.mode === 'mixed') {
          //controller.paginationChange({ page: controller.paginationState.page - 1, pageSize: controller.paginationState.pageSize });
        }
      }
    }, [controller.paginationState]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      setHeaderData(
        config.columnConfig
          .filter((column) => column.isVisible || column.isVisible === undefined)
          .map((column) => {
            return {
              header: column.label ? t(column.label) : '',
              key: column.value,
              isSortable: column.isSortable
            };
          })
      );
      setColObj(ObjectUtil.arrayToObject(config.columnConfig, 'value'));

      if (config.actionsConfig.shouldShowRowActions === undefined) {
        config.actionsConfig.shouldShowRowActions = true;
      }

      if (config?.filterConfig?.fields) {
        const visilbleFields = config.filterConfig.fields.filter((field) => field.isVisible || field.isVisible === undefined);
        setIsFilterEnabled(visilbleFields.length > 0);
      }
    }, [config]); // eslint-disable-line react-hooks/exhaustive-deps

    const customfilterTagController = () => {
      const filterValue = {};
      config.filterConfig.fields.forEach((field) => {
        if (field?.resetValue) {
          (filterValue.name = field.name), (filterValue.value = field.resetValue);
        }
      });
      return filterValue;
    };
    const onRemoveAppliedFilter = (key) => {
      const filters = { ...controller?.filterState, [key]: '' };
      if (key.includes('customTag')) {
        const customfield = customfilterTagController();
        filters[customfield.name] = customfield.value;
      }
      controller.applyFilter(filters);
    };

    const onClearApplierFilter = () => {
      controller.clearFilter(config?.filterConfig?.defaultValues);
    };

    useEffect(() => {
      controller.paginationChange({
        page: 0,
        pageSize: config.paginationConfig?.pageSize || 20
      });

      controller && controller.applyFilter(config?.filterConfig?.defaultValues || {}, false);
    }, []);

    const handleRowSelection = (row, checked) => {
      if (config?.rowConfig?.select === 'single') {
        setSelectedRows((prevSelectedRows) => [row.id]);
      } else {
        if (checked) {
          setSelectedRows((prevSelectedRows) => [...prevSelectedRows, row.id]);
        } else {
          setSelectedRows((prevSelectedRows) => prevSelectedRows.filter((selectedRow) => selectedRow !== row.id));
        }
      }
    };

    const handleSelectAll = (checked) => {
      if (checked) {
        setSelectedRows(rows.map((row) => row.id));
      } else {
        setSelectedRows([]);
      }
    };

    const onRowExpand = (selectedRow) => {
      if (!selectedRow.isExpanded) {
        controller.loadRowDetails(selectedRow.id).then((data) => {
          setSelectedRowDetails((prev) => {
            return {
              ...prev,
              [selectedRow.id]: data.data
            };
          });
        });
      }
    };
    const renderToolbarActions = (toolbarAction) => {
      if (toolbarAction.type === 'menuButton') {
        const { label, menuItems, size, kind, menuAlignment } = toolbarAction;
        return (
          <MenuButton
            className={'sfg--table-toolbar-menu-button'}
            label={t(label)}
            id={toolbarAction.id}
            name={`${props?.['data-testid'] || 'datatable'}--menu-button-${toolbarAction.id}`}
            data-testid={`${props?.['data-testid'] || 'datatable'}--menu-button-${toolbarAction.id}`}
            size={size ?? 'md'}
            disabled={toolbarAction.disabled}
            kind={kind ?? 'ghost'}
            menuAlignment={menuAlignment ?? 'bottom-end'}
          >
            {menuItems
              ?.filter((ele) => hasAccess(ele.resourceKey))
              ?.filter((ele) => ele.isVisible ?? true)
              ?.map((ele, index) => {
                return (
                  <MenuItem
                    label={t(ele.label)}
                    id={ele.id}
                    data-testid={`${props?.['data-testid'] || 'datatable'}--menu-item-${ele.id}`}
                    name={`${props?.['data-testid'] || 'datatable'}--menu-item-${ele.id}`}
                    kind={ele.kind ?? 'tertiary'}
                    size={ele.size ?? 'md'}
                    renderIcon={ele.icon}
                    disabled={ele.disabled}
                    onClick={() => {
                      ele.onAction();
                    }}
                  />
                );
              })}
          </MenuButton>
        );
      } else {
        return (
          <Button
            key={toolbarAction.id}
            id={toolbarAction.id}
            data-testid={toolbarAction.id}
            name={toolbarAction.id}
            aria-label={toolbarAction.id}
            onClick={() => toolbarAction.onAction()}
            renderIcon={toolbarAction.icon}
            isSelected={toolbarAction.isSelected}
            iconDescription={t(toolbarAction.label)}
            hasIconOnly={toolbarAction.iconOnly}
            // size="sm"
            disabled={toolbarAction.disabled}
            kind={toolbarAction.kind}
          >
            {!toolbarAction.iconOnly && t(toolbarAction.label)}
          </Button>
        );
      }
    };
    const onCancelBatchAction = () => {
      setSelectedRows([]);
    };
    useEffect(() => {
      config?.rowConfig?.onSelectionChange?.(selectedRows);
    }, [selectedRows]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      rows?.forEach((data, index) => {
        if (defaultExpandibleRows?.includes(index)) {
          rows[index].isExpanded = true;
        }
      });
    }, [rows]);

    const canExpandRow = (row) => {
      return config?.rowConfig?.isExpandable ? config?.rowConfig?.isExpandable?.(row) : true;
    };

    const SelectTableRowType = ({ children, row, headers, rowRawData, ...props }) => {
      if (expandible) {
        let headersLength = headers.length + 1;
        if (['single', 'multiple', 'all'].includes(config.rowConfig?.select)) {
          headersLength++;
        }
        if (config?.actionsConfig?.rowActions?.filter((rowAction) => hasAccess(rowAction.resourceKey))?.length) {
          headersLength++;
        }

        return (
          <>
            <TableExpandRow
              {...props}
              onClick={(event) => {
                event.stopPropagation();
                canExpandRow(rowRawData);
                if (config.expandedRowConfig?.mode !== 'client') {
                  onRowExpand(row);
                }
              }}
              isExpanded={props.isExpanded}
              className={!canExpandRow(rowRawData) ? 'cds-hide-datatable-expand-icon' : ''}
            >
              {children}
            </TableExpandRow>
            <TableExpandedRow colSpan={headersLength}>{config.expandedRowConfig.getExpandedData(row, selectedRowDetails[row.id])}</TableExpandedRow>
          </>
        );
      } else {
        return <TableRow {...props}>{children}</TableRow>;
      }
    };

    const isRowSelectionDisabled = (row, mode) => {
      if (config?.rowConfig?.isRowSelectionDisabled) {
        return config?.rowConfig?.isRowSelectionDisabled(row);
      } else if (config?.rowConfig?.isRowCheckboxDisabled && mode === 'checkbox') {
        return config?.rowConfig?.isRowCheckboxDisabled(row);
      } else {
        return false;
      }
    };

    //support for infinite scroll
    if (config.paginationConfig?.type === 'infinite') {
      const container = document.getElementById(`${props?.['data-testid'] || 'default'}-cds-datatable`);
      // Find the inner div by class name (e.g., 'scrollable-content')
      if (container) {
        const scrollableDiv = container.querySelector('.cds--data-table-content');
        scrollableDiv.addEventListener('scroll', () => {
          let paginationState = controller.paginationState;
          let pageNumber = paginationState?.page + 1;
          if (scrollableDiv.scrollTop + scrollableDiv.clientHeight >= scrollableDiv.scrollHeight - 10 && pageNumber * paginationState?.pageSize < totalItems) {
            controller.paginationChange({ page: pageNumber, pageSize: paginationState?.pageSize });
          }
        });
      }
    }

    const batchActionsTranslateWithId = (messageId, args = { totalSelected: 0, totalCount: 0 }) => {
      const { totalSelected, totalCount } = args;
      return t(`components:${messageId}`, { totalSelected, totalCount });
    };

    return (
      <>
        {loadingState ? (
          <DataTableSkeleton columnCount={headerData.length} showHeader={config.title ? true : false} rowCount={20}></DataTableSkeleton>
        ) : (
          <>
            {controller.paginationState && (
              <DataTable
                rows={rows}
                headers={headerData}
                data-testid="data-table"
                filterRows={
                  config.filterConfig?.onFilterRows
                    ? (data) => {
                        config.filterConfig.onFilterRows(data);
                      }
                    : undefined
                }
                radio={config?.rowConfig?.select === 'single' ? true : false}
                size={size}
              >
                {({
                  rows,
                  headers,
                  getTableContainerProps,
                  getTableProps,
                  getToolbarProps,
                  getHeaderProps,
                  getRowProps,
                  getSelectionProps,
                  getBatchActionProps,
                  onInputChange,
                  selectedRows
                }) => (
                  <TableContainer
                    {...getTableContainerProps()}
                    title={config.title ? config.title : ''}
                    description={config.description ? config.description : ''}
                    className={'sfg--table-container ' + className}
                  >
                    {(config.showToolbar || config.showToolbar === undefined) && (
                      <TableToolbar {...getToolbarProps()} aria-label={props?.toolbarText ? `table-toolbar-${props.toolbarText}` : 'table-toolbar'}>
                        <TableBatchActions
                          {...getBatchActionProps()}
                          data-testid="batchAction"
                          translateWithId={batchActionsTranslateWithId}
                          onCancel={(event) => {
                            getBatchActionProps().onCancel();
                            onCancelBatchAction();
                          }}
                        >
                          {config.actionsConfig.batchActions &&
                            selectedRows.length > 0 &&
                            DataTableUtil.filterActions(
                              DataTableUtil.getSelectedRowData(selectedRows, rowObj),
                              config.actionsConfig.batchActions,
                              config.actionsConfig.filterBatchActions
                            )
                              .filter((batchAction) => hasAccess(batchAction.resourceKey))
                              .filter((batchAction) => batchAction.shouldShow)
                              .map((batchAction) => (
                                <TableBatchAction
                                  key={batchAction.label}
                                  data-testid={batchAction.id}
                                  tabIndex={getBatchActionProps().shouldShowBatchActions ? 0 : -1}
                                  renderIcon={batchAction.icon}
                                  onClick={async () => {
                                    const actionState = await batchAction.onAction(selectedRows);
                                    if (actionState) {
                                      getBatchActionProps().onCancel();
                                      onCancelBatchAction();
                                    }
                                  }}
                                  disabled={batchAction.disabled}
                                >
                                  {t(batchAction.label)}
                                </TableBatchAction>
                              ))}
                        </TableBatchActions>

                        {config?.actionsConfig?.search && (
                          <TableToolbarSearch
                            data-testid="toolbarsreach"
                            placeholder={t(config.actionsConfig.search.label)}
                            tabIndex={getBatchActionProps().shouldShowBatchActions ? -1 : 0}
                            defaultValue={controller.searchTextState}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                if (config.actionsConfig.search.onAction !== undefined) {
                                  config.actionsConfig.search.onAction(event.target?.value);
                                  if (controller.searchTextState !== event.target?.value) {
                                    controller.search(event.target?.value);
                                  }
                                } else {
                                  onInputChange(event);
                                }
                              }
                            }}
                            onClear={() => {
                              controller.clearSearch();
                            }}
                            onChange={(...args) => {
                              // if (config.paginationConfig?.mode !== 'client') {
                              onInputChange(args);
                              // }
                            }}
                            persistent
                          />
                        )}
                        <TableToolbarContent className="sfg--table-toolbar">
                          {isFilterEnabled && (
                            <DataTableFilter
                              containerProperties={config?.filterConfig?.containerProperties}
                              defaultValues={config?.filterConfig?.defaultValues}
                              filterList={config?.filterConfig?.fields}
                              key={name + '-filter'}
                              values={controller?.filterState}
                              onApply={(data, reload) => {
                                controller.applyFilter(data, reload);
                              }}
                              onCancel={() => {}}
                              onClear={() => {
                                controller.clearFilter(config?.filterConfig?.defaultValues);
                              }}
                              onChange={(...args) => {
                                return config?.filterConfig?.onChange?.(...args);
                              }}
                              disabled={config.filterConfig.disabled}
                            ></DataTableFilter>
                          )}
                          {config.showRefresh && (
                            <Button
                              kind="ghost"
                              name="refresh"
                              aria-label=""
                              renderIcon={Renew}
                              iconDescription={t('components:common.actions.refresh')}
                              onClick={() => controller.refresh()}
                            ></Button>
                          )}
                          {config.toolbarMenu ? (
                            <TableToolbarMenu tabIndex={getBatchActionProps().shouldShowBatchActions ? -1 : 0}>
                              {config.toolbarMenu.map((menuItem, index) => (
                                <TableToolbarAction key={index} primaryFocus={index === 0} onClick={() => menuItem.onAction(selectedRows)}>
                                  {menuItem.label}
                                </TableToolbarAction>
                              ))}
                            </TableToolbarMenu>
                          ) : (
                            <></>
                          )}
                          {config.actionsConfig?.toolbarActions &&
                            config.actionsConfig?.toolbarActions
                              .filter((toolbarAction) => toolbarAction.isVisible || toolbarAction.isVisible === undefined)
                              .filter((toolbarAction) => hasAccess(toolbarAction.resourceKey))
                              .map((toolbarAction, index) => renderToolbarActions(toolbarAction))}

                          {config.actionsConfig.primary &&
                            (config.actionsConfig.primary?.isVisible === undefined || config.actionsConfig.primary?.isVisible) &&
                            hasAccess(config.actionsConfig.primary.resourceKey) && (
                              <Button
                                data-testid={config.actionsConfig.primary.id}
                                name={config.actionsConfig.primary.id}
                                tabIndex={getBatchActionProps().shouldShowBatchActions ? -1 : 0}
                                onClick={() => config.actionsConfig.primary.onAction()}
                                renderIcon={config.actionsConfig.primary.icon}
                                disabled={config?.actionsConfig?.primary?.disabled}
                                // size="sm"
                                kind={config.actionsConfig.primary.kind}
                              >
                                {t(config.actionsConfig.primary.label)}
                              </Button>
                            )}
                        </TableToolbarContent>
                      </TableToolbar>
                    )}
                    <Grid fullWidth className="sfg--datatable-container-grid">
                      <Column className="sfg--datatable-container-grid-col sfg--datatable-right-section" lg={16} md={16} sm={16} xs={16}>
                        <div className="sfg--datatable-applied-filters-section">
                          {controller?.filterState && (
                            <AppliedFilter
                              appliedFilter={controller?.filterState}
                              filterConfig={config.filterConfig}
                              onRemoveFilter={onRemoveAppliedFilter}
                              onClearFilter={onClearApplierFilter}
                            />
                          )}
                        </div>
                        <div
                          id={`${props?.['data-testid'] || 'default'}-cds-datatable`}
                          className={
                            emptyState !== undefined && config.emptyStateConfig !== undefined ? 'sfg--datatable-table-section has-emptystate' : 'sfg--datatable-table-section'
                          }
                        >
                          <Table {...getTableProps()}>
                            <TableHead className="cds--datatable-header">
                              <TableRow>
                                {expandible && <TableExpandHeader />}
                                {config?.rowConfig?.select !== 'none' &&
                                  (['all'].includes(config?.rowConfig?.select) ? (
                                    <TableSelectAll {...getSelectionProps()} onChange={(checked) => handleSelectAll(checked)} data-testid="row-selection" />
                                  ) : (
                                    <th scope="col" data-testid="row-selection"></th>
                                  ))}
                                {headers.map((header, index) => (
                                  <TableHeader
                                    key={index}
                                    data-testid={header.key}
                                    {...getHeaderProps({
                                      header,
                                      isSortable: header.isSortable,
                                      onClick: (event) => {
                                        event.stopPropagation();
                                        controller.toggleSort(header.key);
                                      }
                                    })}
                                    isSortHeader={controller.sortState[header.key] !== 'NONE' && controller.sortState[header.key] !== undefined}
                                    sortDirection={controller.sortState[header.key]}
                                    className={columnClasses[colObj[header.key]?.displayType] + ' ' + colObj[header.key]?.className}
                                  >
                                    {header.header}
                                  </TableHeader>
                                ))}
                                {config?.actionsConfig?.shouldShowRowActions &&
                                  config?.actionsConfig?.rowActions?.filter((rowAction) => rowAction.type === 'button')?.length > 0 && (
                                    <TableHeader data-testid="single-row-action-buttons" />
                                  )}
                                {config?.actionsConfig?.shouldShowRowActions &&
                                  config?.actionsConfig?.rowActions
                                    ?.filter((rowAction) => rowAction.type === 'row')
                                    ?.filter((rowAction) => hasAccess(rowAction.resourceKey))
                                    ?.filter((rowAction) => rowAction.isVisible || rowAction.isVisible === undefined).length > 0 && <TableHeader data-testid="row-actions" />}
                              </TableRow>
                            </TableHead>
                            {!(emptyState !== undefined && config.emptyStateConfig !== undefined) && (
                              <TableBody>
                                {rows.map((row, i, items) => (
                                  <SelectTableRowType key={i} {...getRowProps({ row })} data-testid={'row-' + i} row={row} headers={headers} rowRawData={data[i]}>
                                    {['multiple', 'all', 'single'].includes(config?.rowConfig?.select) && (
                                      <TableSelectRow
                                        data-testid="row-selection"
                                        {...getSelectionProps({ row })}
                                        onChange={(checked) => handleRowSelection(row, checked)}
                                        disabled={isRowSelectionDisabled(row, 'checkbox')}
                                      />
                                    )}

                                    {row.cells.map((cell) => (
                                      <TableCell
                                        key={cell.id}
                                        data-testid={cell.id}
                                        className={`${columnClasses[colObj[cell.info.header]?.displayType]} ${colObj[cell.info.header]?.className} ${
                                          isRowSelectionDisabled(row, 'row') ? 'cds--disabled-selection-row' : ''
                                        }`}
                                      >
                                        {cell.value}
                                      </TableCell>
                                    ))}
                                    {config?.actionsConfig?.shouldShowRowActions &&
                                      config?.actionsConfig?.rowActions?.filter((rowAction) => rowAction.type === 'button')?.length > 0 && (
                                        <TableCell data-testid="row-actions" className="sfg--datatable--row-actions">
                                          <div className="sfg-datatable-row-buttonset">
                                            {config?.actionsConfig?.rowActions
                                              .filter((rowAction) => rowAction.type === 'button')
                                              .map((rowAction) => {
                                                return (
                                                  <Button
                                                    data-testid={rowAction.id}
                                                    key={rowAction.id}
                                                    hasIconOnly
                                                    renderIcon={rowAction?.icon}
                                                    iconDescription={t(rowAction?.label)}
                                                    kind={'ghost'}
                                                    onClick={(event) => {
                                                      event.stopPropagation();
                                                      return rowAction?.onAction({ id: row.id }, rowObj[row.id]);
                                                    }}
                                                    disabled={rowAction?.disabled}
                                                    {...(rowAction.getAttributes ? rowAction.getAttributes({ id: row.id }, rowObj[row.id]) : {})}
                                                  />
                                                );
                                              })}
                                          </div>
                                        </TableCell>
                                      )}
                                    {config?.actionsConfig?.shouldShowRowActions &&
                                      config?.actionsConfig?.rowActions
                                        ?.filter((rowAction) => rowAction.type === 'row')
                                        ?.filter((rowAction) => hasAccess(rowAction.resourceKey))
                                        ?.filter((rowAction) => rowAction.isVisible || rowAction.isVisible === undefined)?.length > 0 && (
                                        <TableCell data-testid="row-actions" className="sfg--datatable--row-actions">
                                          {' '}
                                          {/* className="cds--table-column-menu" */}
                                          {/* // TODO: Should update the below condition check logic */}
                                          {/* {(config?.actionsConfig?.shouldShowRowActions && config?.actionsConfig?.shouldShowRowActions(getSelectedRowData([row], rowObj)[0]) ) && ( */}
                                          <OverflowMenu
                                            size="sm"
                                            flipped={isLTR}
                                            // align="end"
                                            align={isLTR ? 'top-right' : 'top-left'}
                                            iconDescription={t('components:overflowMenu.iconDescription')}
                                            data-testid={'overflow-' + i}
                                            direction={i > items.length - 5 && i > items.length / 2 && i > (config.pageSize || 20) - 5 ? 'top' : 'bottom'}
                                          >
                                            {DataTableUtil.filterActions(
                                              DataTableUtil.getSelectedRowData([row], rowObj),
                                              config.actionsConfig.rowActions,
                                              config.actionsConfig.filterRowActions
                                            )
                                              //.filter((rowAction) => rowAction.shouldShow)
                                              .filter((rowAction) => rowAction.isVisible || rowAction.isVisible === undefined)
                                              .filter((rowAction) => hasAccess(rowAction.resourceKey))
                                              .filter((rowAction) => rowAction.type === 'row')
                                              .map((rowAction) => (
                                                <OverflowMenuItem
                                                  data-testid={rowAction.id}
                                                  key={rowAction.id}
                                                  itemText={t(rowAction.label)}
                                                  title={t(rowAction.label)}
                                                  requireTitle={true}
                                                  disabled={typeof rowAction.disabled === 'function' ? rowAction.disabled({ id: row.id }, rowObj[row.id]) : rowAction.disabled}
                                                  {...rowAction.attributes}
                                                  // disabled={config?.actionsConfig.shouldShowRowAction(getSelectedRowData([row], rowObj)[0])}
                                                  onClick={(event) => {
                                                    event.stopPropagation();
                                                    return rowAction.onAction({ id: row.id }, rowObj[row.id]);
                                                  }}
                                                />
                                              ))}
                                          </OverflowMenu>
                                          {/* )} */}
                                        </TableCell>
                                      )}
                                  </SelectTableRowType>
                                ))}
                              </TableBody>
                            )}
                          </Table>
                          {emptyState !== undefined && config.emptyStateConfig !== undefined && <EmptyState type="datatable" {...config.emptyStateConfig[emptyState]}></EmptyState>}
                        </div>
                        {config.paginationConfig &&
                          !(emptyState !== undefined && config.emptyStateConfig !== undefined) &&
                          config.paginationConfig?.type !== 'hidden' &&
                          config.paginationConfig?.type !== 'infinite' && (
                            <Pagination
                              data-testid="table-pagination"
                              backwardText={t('components:dataTable.pagination.backwardText')}
                              forwardText={t('components:dataTable.pagination.forwardText')}
                              itemsPerPageText={t('components:dataTable.pagination.itemsPerPageText')}
                              itemRangeText={(min, max, total) => t('components:dataTable.pagination.itemRangeText', { min, max, total })}
                              itemText={(min, max) => t('components:dataTable.pagination.itemText', { min, max })}
                              pageRangeText={(_current, total) => t('components:dataTable.pagination.pageRangeText', { _current, total, count: total })}
                              pageText={(page) => t('components:dataTable.pagination.pageText', { page })}
                              onChange={({ page, pageSize }) => {
                                controller.paginationChange({ page: page - 1, pageSize });
                              }}
                              page={controller.paginationState?.page + 1}
                              pageNumberText={t('components:dataTable.pagination.pageNumberText')}
                              pageSize={controller.paginationState?.pageSize}
                              pageSizes={config.paginationConfig?.pageSizes || [5, 10, 20, 40, 50]}
                              totalItems={totalItems || data.length}
                              size={size}
                            />
                          )}
                      </Column>
                    </Grid>
                  </TableContainer>
                )}
              </DataTable>
            )}
          </>
        )}
      </>
    );
  }
);

SFGDataTable.displayName = 'DataTable';

SFGDataTable.propTypes = {
  name: PropTypes.string.isRequired,
  useResource: PropTypes.func.isRequired,
  data: PropTypes.array.isRequired,
  totalItems: PropTypes.number.isRequired,
  controller: PropTypes.object.isRequired,
  config: PropTypes.object.isRequired,
  className: PropTypes.string,
  emptyState: PropTypes.string,
  loadingState: PropTypes.bool,
  expandible: PropTypes.bool,
  defaultExpandibleRows: PropTypes.bool,
  getProcessListInput: PropTypes.func,
  getListData: PropTypes.func.isRequired,
  getListItemDetails: PropTypes.func
};

SFGDataTable.defaultProps = {};

export { SFGDataTable };
