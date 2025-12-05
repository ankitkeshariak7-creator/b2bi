import React, { useState, useEffect } from 'react';

const WizardContext = React.createContext();

const WizardProvider = ({ mode, children, steps, currentStep, stepsStatus = {}, onInit, onControllerInit, onFinish, onSave, onCancel, onClose, onContextDataChange, data }) => {
  const [wizardPage, setWizardPage] = useState();
  const [wizardData, setWizardData] = useState({ context: data || {} });
  const [wizardContextData, setWizardContextData] = useState(data || {});
  const [wizardAction, setWizardAction] = useState();
  const [wizardConfig, setWizardConfig] = useState();
  const [wizardStepErrors, setWizardStepErrors] = useState({});

  const [currentIndex, setCurrentIndex] = useState(-1);
  const [wizardSteps, setWizardSteps] = useState([]);
  const [wizardActions, setWizardActions] = useState([]);
  const [wizardStepsStatus, setWizardStepsStatus] = useState(stepsStatus);
  const [currentStepWizardNavigation, setCurrentStepWizardNavigation] = useState({});
  const stepHandler = React.useRef(() => {});
  const initHandler = React.useRef(onInit);
  const finishHandler = React.useRef(onFinish);

  const setWizardStepStatus = (action, currentIndex) => {
    setWizardSteps((prevSteps) => {
      if (action === 'INIT') {
        prevSteps[currentIndex] = { ...prevSteps[currentIndex], ...{ current: true } };
      } else if (action === 'NEXT') {
        prevSteps[currentIndex] = { ...prevSteps[currentIndex], ...{ current: false, ...(mode !== 'DETAILS' ? { complete: true, invalid: false } : {}) } };
        prevSteps[currentIndex + 1] = { ...prevSteps[currentIndex + 1], ...{ current: true } };
      } else if (action === 'PREV') {
        prevSteps[currentIndex] = { ...prevSteps[currentIndex], ...{ current: false } };
        prevSteps[currentIndex - 1] = { ...prevSteps[currentIndex - 1], ...{ current: true } };
      } else if (action === 'ERROR') {
        prevSteps[currentIndex] = { ...prevSteps[currentIndex], ...{ complete: false, invalid: true } };
      }

      return [...prevSteps];
    });
  };

  useEffect(() => {
    const stepsArray = [];
    steps?.forEach((step) => {
      stepsArray.push({
        id: step.props.id,
        label: step.props.label,
        path: step.props.path,
        secondaryLabel: step.props.secondaryLabel,
        invalid: step.props.invalid,
        complete: step.props.complete,
        element: step.props.element,
        ...(wizardStepsStatus[step.props.id] || {})
      });
    });
    const handleInit = async () => {
      if (initHandler.current) {
        await initHandler.current();
      }
    };
    handleInit();
    setWizardSteps(stepsArray);
  }, [steps, wizardStepsStatus]);

  useEffect(() => {
    setWizardStepStatus('INIT', 0);
    setCurrentIndex(0);
    onControllerInit && onControllerInit({ stepHandler });
  }, []);

  useEffect(() => {
    const navigationItems = {
      close: {
        label: 'shell:wizard.actions.close',
        props: {
          kind: 'tertiary',
          disabled: false
        },
        isVisible: (currentStepWizardNavigation.close !== undefined && currentStepWizardNavigation.close.isVisible) || mode === 'DETAILS',
        onAction: () => {
          onClose && onClose();
        }
      },
      cancel: {
        label: 'shell:wizard.actions.cancel',
        props: {
          kind: 'tertiary',
          disabled: false
        },
        isVisible: (currentStepWizardNavigation.cancel === undefined || currentStepWizardNavigation.cancel.isVisible) && mode !== 'DETAILS',
        onAction: () => {
          onCancel && onCancel();
        }
      },
      save: {
        label: 'shell:wizard.actions.saveAndClose',
        props: {
          kind: 'tertiary',
          disabled: false
        },
        isVisible: (currentStepWizardNavigation.save === undefined || currentStepWizardNavigation.save.isVisible) && mode !== 'DETAILS',
        onAction: () => {
          onSave && onSave(wizardContextData);
        }
      },
      previous: {
        label: 'shell:wizard.actions.previous',
        props: {
          kind: 'secondary',
          disabled: currentIndex < 1
        },
        isVisible: currentStepWizardNavigation.previous === undefined || currentStepWizardNavigation.previous.isVisible,
        onAction: () => {
          onPrevious();
        }
      },
      next: {
        label: 'shell:wizard.actions.next',
        props: {
          kind: 'primary',
          disabled: false
        },
        isVisible: (currentStepWizardNavigation.next === undefined || currentStepWizardNavigation.next.isVisible) && currentIndex !== wizardSteps.length - 1,
        onAction: () => {
          onNext();
        }
      }
      // submit: {
      //   label: 'shell:wizard.actions.submit',
      //   props: {
      //     kind: 'primary',
      //     disabled: false
      //   },
      //   isVisible:
      //     mode !== 'DETAILS' && (currentStepWizardNavigation.submit === undefined || currentStepWizardNavigation.submit.isVisible) && currentIndex === wizardSteps.length - 1,
      //   onAction: () => {
      //     onNext();
      //   }
      // }
    };

    if (currentStepWizardNavigation.custom) {
      navigationItems.custom = {
        label: currentStepWizardNavigation.custom.label,
        props: {
          kind: 'primary',
          disabled: currentStepWizardNavigation.custom.disabled
        },
        isVisible: currentStepWizardNavigation.custom !== undefined && currentStepWizardNavigation.custom.isVisible,
        onAction: async () => {
          try {
            if (currentStepWizardNavigation.custom.actionType === 'save') {
              currentStepWizardNavigation.custom.onAction && currentStepWizardNavigation.custom.onAction();
            }
            // await stepHandler.current.custom(currentStepWizardNavigation.custom.actionType); // TODO: handle when no set
          } catch (err) {
            // throw err;
            // TODO: Show some notification about the error
          }
        }
      };
    }

    const filteredItems = Object.entries(navigationItems)
      .map(([key, value]) => ({
        id: key,
        ...value
      }))
      .filter((navItem) => navItem.isVisible);
    if (filteredItems.length === 1) {
      filteredItems[0].props.kind = 'primary';
    }
    setWizardActions(filteredItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, wizardSteps.length, currentStepWizardNavigation]);

  useEffect(() => {
    onContextDataChange && onContextDataChange(wizardContextData);
  }, [wizardContextData, onContextDataChange]);

  const onPrevious = async () => {
    setWizardStepStatus('PREV', currentIndex);
    setCurrentIndex(currentIndex - 1);
    //navigate(wizardSteps[currentIndex - 1].path);
    setCurrentStepWizardNavigation({});
  };
  const onNext = async () => {
    let shouldGoToNext = false;
    if (stepHandler.current && mode !== 'DETAILS') {
      try {
        shouldGoToNext = await stepHandler.current.next();
      } catch (err) {
        // throw err;
        // TODO: Show some notification about the error
      }
    } else if (mode === 'DETAILS') {
      shouldGoToNext = true;
    }
    if (shouldGoToNext) {
      if (currentIndex < wizardSteps.length - 1) {
        setWizardStepStatus('NEXT', currentIndex);
        setCurrentIndex(currentIndex + 1);
        setCurrentStepWizardNavigation({});
      } else if (finishHandler.current) {
        try {
          await finishHandler.current();
        } catch (err) {
          // throw err;
          // TODO: Show some notification about the error
          wizardSteps[currentIndex]['showNotificationMessage'] = err.message;
        }
      }
    } else {
      // TODO: Whenever the form has the errors then we need to throw the invalid condition
      // setWizardStepErrors()
      setWizardStepStatus('ERROR', currentIndex);
    }

    //navigate(wizardSteps[currentIndex + 1].path);
  };

  const handleStep = (handler) => {
    stepHandler.current = handler;
  };

  const setWizardPageData = (wizardPageData) => {
    setWizardData({ ...wizardData, [wizardSteps[currentIndex].id]: wizardPageData });
  };

  const getWizardPageData = (wizardPageId) => {
    return wizardData[wizardPageId];
  };

  return (
    <WizardContext.Provider
      value={{
        getWizardPageConfig: (key) => {
          return steps.find((item) => {
            return item.page === key;
          });
        },
        wizardPage,
        setWizardPage,
        wizardData,
        setWizardData,
        wizardActions,
        wizardAction,
        setWizardAction,
        wizardConfig,
        setWizardConfig,
        currentIndex,
        wizardSteps,
        onPrevious,
        onNext,
        handleStep,
        stepHandler,
        wizardStepErrors,
        setWizardStepErrors,
        onSave,
        onCancel,
        setWizardPageData,
        getWizardPageData,
        setWizardContextData,
        wizardContextData,
        setCurrentStepWizardNavigation,
        setWizardStepsStatus
      }}
    >
      {/*children({ currentIndex, wizardSteps, wizardActions, wizardData, wizardStepErrors })*/ children}
    </WizardContext.Provider>
  );
};

const useWizard = () => {
  return React.useContext(WizardContext);
};

export { WizardContext, WizardProvider, useWizard };
