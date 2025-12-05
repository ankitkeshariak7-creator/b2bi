import React from 'react';
import { useResource } from '../../core/providers/ResourceProvider';
import { DataTableTreeView as ShellDataTableTreeView } from '@b2bi/components';

const DataTableTreeView = ({ ...props }) => {
  return <ShellDataTableTreeView useResource={useResource} {...props} />;
};

export { DataTableTreeView as default, DataTableTreeView };
