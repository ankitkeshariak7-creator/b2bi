import React from 'react';
import { Form as CDSForm } from '@carbon/react';
import { FormProvider } from 'react-hook-form';
// import { usePageContainer } from '../core';
import PropTypes from 'prop-types';

const Form = ({ name, context, requiredLabelSuffix = false, showLabelSuffix = true, children, ...props }) => {
  let formController;
  // if (!context) {
  //   const { pageController } = usePageContainer();
  //   formController = pageController?.form[name];
  // } else {
  formController = context;
  // }
  formController.control._options.requiredLabelSuffix = requiredLabelSuffix;
  formController.control._options.showLabelSuffix = showLabelSuffix;
  return (
    <>
      {formController && (
        <FormProvider {...formController}>
          <CDSForm name={name} {...props}>
            {children}
          </CDSForm>
        </FormProvider>
      )}
    </>
  );
};

export default Form;

Form.propTypes = {
  name: PropTypes.string,
  context: PropTypes.object
};
