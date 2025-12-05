import React from 'react';
import { Warning_01 } from '@carbon/pictograms-react';
// import { SFGEmptyState } from '../../components/EmptyState/EmptyState';
import { EmptyState } from '@b2bi/components';

const PageNotFound = (props) => {
  return (
    <EmptyState
      type="page"
      kind="error"
      title="shell:common.emptyState.notFound.title"
      description="shell:common.emptyState.notFound.description"
      image={<Warning_01 />}
    ></EmptyState>
  );
};

export { PageNotFound };
