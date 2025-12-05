import { SFGDataTable as DataTable } from './DataTable';
import { useDatatable } from './data-table';
import { Add } from '@carbon/icons-react';
import { AddDocument, Warning_01 } from '@carbon/pictograms-react';

const defaultDataTableConfig = {
  rowConfig: { select: 'none', onSort: null, onSelect: null },
  columnConfig: [
    {
      id: 'username',
      label: 'User Name',
      value: 'name',
      isSortable: false,
      displayType: 'link',
      onAction: (...args) => {}
    },
    {
      id: 'email',
      label: 'Email',
      value: 'email',
      isSortable: false,
      displayType: 'label'
    }
  ],

  filterConfig: {
    onChange: (...args) => {},
    fields: [
      {
        type: 'combobox',
        label: 'mod-community:list.filters.configuration.label',
        name: 'configuration',
        param: 'configuration',
        id: 'configuration',
        displayValue: 'name',
        options: []
      }
    ]
  },

  actionsConfig: {
    rowActions: [
      {
        id: 'edit',
        label: 'shell:common.actions.edit',
        type: 'row',
        onAction: (...args) => {},
        resourceKey: 'COMMUNITY.EDIT'
      },
      {
        id: 'delete',
        label: 'shell:common.actions.delete',
        type: 'row',
        attributes: {
          hasDivider: true,
          isDelete: true
        },
        onAction: (...args) => {},
        resourceKey: 'COMMUNITY.DELETE',
        disabled: true
      }
    ],
    search: {
      id: 'search',
      label: 'mod-community:list.actions.search',
      type: 'search',
      onAction: (...args) => {},
      resourceKey: ''
    },
    primary: {
      id: 'add',
      label: 'Add',
      kind: 'primary',
      icon: Add,
      onAction: (...args) => {},
      resourceKey: 'COMMUNITY.ADD'
    }
  },
  paginationConfig: {
    type: 'simple',
    mode: 'server',
    pageSize: 20,
    pageSizes: [5, 10, 20, 50],
    onChange: (...args) => {}
  },

  emptyStateConfig: {
    filterSearchNoData: {
      name: 'shell:common.emptyState.no_result_found',
      image: '',
      title: 'shell:common.emptyState.no_result_found',
      description: 'shell:common.emptyState.message',
      secondaryAction: 'shell:common.emptyState.reset_filters',
      onSecondaryAction: (...args) => {}
    },
    initNoData: {
      name: 'noRecordsInit',
      image: <AddDocument size="80" />,
      title: 'mod-community:list.emptyStates.initNoRecords.title'
    },
    dataFetchFailed: {
      name: 'shell:common.emptyState.apiError.title',
      image: <Warning_01 size="80" className="sfg--table-empty-state-error" />,
      title: 'shell:common.emptyState.apiError.title',
      titleClass: 'sfg--table-empty-state-error',
      description: 'shell:common.emptyState.apiError.description',
      secondaryAction: 'shell:common.emptyState.apiError.retry',
      onSecondaryAction: (...args) => {}
    }
  }
};

// Default export metadata
export default {
  title: 'Components/DataTable', // Group and name for the component in Storybook
  component: DataTable,
  argTypes: {},
  args: {
    name: 'testDataTable',
    useResource: () => {
      return {
        hasAccess: () => {
          return true;
        }
      };
    },
    controller: {},
    data: [{ id: 1 }, { id: 2 }],
    totalItems: 0,
    config: defaultDataTableConfig
  },
  decorators: [
    (Story, context) => {
      const { args } = context;
      args.controller = useDatatable(args.config);
      return (
        <div style={{ height: '500px', padding: '3rem' }}>
          <Story />
        </div>
      );
    }
  ],
  tags: ['autodocs']
};

// Template for creating stories
const Template = (args) => <DataTable {...args} />;

// Individual stories
export const Basic = Template.bind({});
Basic.args = {
  name: 'basicDataTable'
};
