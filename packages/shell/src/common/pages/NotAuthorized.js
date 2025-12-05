import React from 'react';
// import { SFGEmptyState } from '../../components/EmptyState/EmptyState';
import { EmptyState } from '@b2bi/components';
import { Warning_01 } from '@carbon/pictograms-react';

const NotAuthorized = (props) => {
  return (
    <EmptyState
      type="page"
      kind="error"
      title="shell:common.emptyState.notAuthorized.title"
      description="shell:common.emptyState.notAuthorized.description"
      image={<Warning_01 />}
    ></EmptyState>
  );
};

export { NotAuthorized };
