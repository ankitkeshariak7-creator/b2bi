import React, { useState } from 'react';
// import { SFGEmptyState } from '../components/EmptyState/EmptyState';
import { EmptyState } from '@b2bi/components';
import { Warning_01 } from '@carbon/pictograms-react';
import { useRouteError } from 'react-router-dom';
import { CodeSnippet, Layer, Link, Tile } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import './ErrorFallback.scss';

const ErrorMessage = ({ error }) => {
  const { t } = useTranslation();
  const [showInfo, setShowInfo] = useState(false);
  return (
    <Tile id="tile-1" className="b2bi--error-boundary">
      <Link className="sfg--emptystate-show-info-link" onClick={() => setShowInfo(!showInfo)}>
        {t(`shell:errorBoundary.${showInfo ? 'hideLogs' : 'viewLogs'}`)}
      </Link>
      {showInfo && (
        <>
          <br />
          <br />
          <div className="b2bi--error-boundary--label">{t('shell:errorBoundary.message')}</div>
          <Layer>
            <CodeSnippet type="single" feedback="Copied to clipboard">
              {error.message}
            </CodeSnippet>
          </Layer>
          <br />
          <div className="b2bi--error-boundary--label">{t('shell:errorBoundary.stack')}</div>
          <Layer>
            <CodeSnippet type="multi" feedback="Copied to clipboard">
              {error.stack}
            </CodeSnippet>
          </Layer>
        </>
      )}
    </Tile>
  );
};

function ErrorFallback() {
  const error = useRouteError();
  return (
    <EmptyState
      type="page"
      kind="error"
      title="shell:common.emptyState.errorBoundary.title"
      description="shell:common.emptyState.errorBoundary.description"
      additionalContent={<ErrorMessage error={error} />}
      image={<Warning_01 />}
      primaryAction="shell:common.emptyState.errorBoundary.primaryAction"
      onPrimaryAction={() => window.location.reload()}
      secondaryAction="shell:common.emptyState.errorBoundary.secondaryAction"
      onSecondaryAction={() => (window.location.href = window.location.pathname)}
    ></EmptyState>
  );
}

export default ErrorFallback;
