import React from 'react';
import { ProgressIndicator, ProgressStep, Button, ButtonSet, InlineNotification } from '@carbon/react';
import PropTypes from 'prop-types';
import './Wizard.scss';
import { useTranslation } from 'react-i18next';
import { useWizard, WizardProvider } from './WizardContext';
import { PageContainerProvider, PageProvider, usePageContainer } from '../../core';
import { PageContainer } from '../PageContainer/PageContainer';

const WizardContainer = ({ resourceKey }) => {
  const { t } = useTranslation();
  const { pageMode } = usePageContainer();

  const { currentIndex, wizardSteps, wizardActions, wizardData, wizardStepErrors } = useWizard();

  return (
    <div className="shell-wizard">
      <div className="shell-wizard-progressbar">
        <ProgressIndicator currentIndex={currentIndex} spaceEqually={true} vertical={true} onChange={() => {}}>
          {wizardSteps.map((step, index) => (
            <ProgressStep
              key={index}
              name={step.name}
              index={index}
              label={t(step.label)}
              secondaryLabel={t(step.secondaryLabel)}
              description={t(step.description)}
              onClick={step.onClick}
              disabled={step.disabled}
              complete={step.complete}
              current={step.current}
              invalid={step.invalid}
              className={currentIndex === index ? 'sfg--progress-step--current' : ''}
            ></ProgressStep>
          ))}
        </ProgressIndicator>
      </div>
      <div className="shell-wizard-step">
        {wizardSteps[currentIndex]?.showNotificationMessage?.length > 0 && (
          <InlineNotification
            aria-label={t('shell:notification.close_aria')}
            className="sfg--page-notification"
            kind="error"
            lowContrast
            title={wizardStepErrors[currentIndex]?.showNotificationMessage}
          />
        )}
        <div className="shell-wizard-step-content">
          <PageProvider>
            <PageContainerProvider>
              <PageContainer mode={pageMode} isChildPage={true} key={wizardSteps[currentIndex]?.id} resourceKey={resourceKey}>
                {wizardSteps && currentIndex > -1 && wizardSteps[currentIndex]?.element}
              </PageContainer>
            </PageContainerProvider>
          </PageProvider>
        </div>
        <div className="shell-wizard-actions">
          <ButtonSet>
            {wizardActions.map((action) => (
              <Button key={action.id} {...action.props} onClick={action.onAction}>
                {t(action.label)}
              </Button>
            ))}
          </ButtonSet>
        </div>
      </div>
    </div>
  );
};

const SFGWizard = ({
  mode,
  children,
  currentStep,
  stepsStatus,
  onControllerInit,
  onContextDataChange,
  onInit,
  onFinish,
  onSave,
  onCancel,
  onClose,
  onNext,
  data,
  resourceKey,
  ...rest
}) => {
  return (
    <>
      <WizardProvider
        mode={mode}
        steps={children}
        currentStep={currentStep}
        stepsStatus={stepsStatus}
        onInit={onInit}
        onControllerInit={onControllerInit}
        onContextDataChange={onContextDataChange}
        onFinish={onFinish}
        onSave={onSave}
        onCancel={onCancel}
        onClose={onClose}
        data={data}
      >
        <WizardContainer resourceKey={resourceKey}></WizardContainer>
      </WizardProvider>
    </>
  );
};

SFGWizard.propTypes = {
  /**
   * Specify the children of the Wizard
   */
  children: PropTypes.node,
  /**
   * Specify the type of the wizard
   */
  type: PropTypes.string,
  /**
   * Specify the name of the wizard
   */
  name: PropTypes.string,
  /**
   * Specify whether or not the Progress Indicator should be hidden
   */
  hideProgressIndicator: PropTypes.bool
};

export { SFGWizard };
