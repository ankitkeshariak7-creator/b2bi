import React from 'react';
import { useResource } from '../../core/providers/ResourceProvider';
import { DataTable as ShellDataTable } from '@b2bi/components';

const SFGDataTable = React.memo(({ data, totalItems, controller, config, className, emptyState, loadingState, expandible, defaultExpandibleRows, ...props }) => {
  return (
    <ShellDataTable
      useResource={useResource}
      data={data}
      totalItems={totalItems}
      controller={controller}
      config={config}
      className={className}
      emptyState={emptyState}
      loadingState={loadingState}
      expandible={expandible}
      defaultExpandibleRows={defaultExpandibleRows}
      {...props}
    />
  );
});
export { SFGDataTable };
