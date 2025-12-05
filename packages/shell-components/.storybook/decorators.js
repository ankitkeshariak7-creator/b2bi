import React, { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { GlobalTheme, Layer, Layout, Select, SelectItem, Theme } from '@carbon/react';
import i18n from './i18n';
import Form from '../src/components/CDS/Form';
import { useForm } from 'react-hook-form';
import { SizeProvider } from '../src/providers/size';

const FormWrapper = ({ name, children, ...rest }) => {
  const { control, register } = useForm({
    mode: 'onChange',
    defaultValues: {},
    name: name
  });

  return (
    <>
      {control && (
        <Form name={name} context={{ control, register }} showLabelSuffix={false} {...rest}>
          {children}
        </Form>
      )}
    </>
  );
};

const decorators = [
  (Story, context) => {
    // Check if the story is tagged as a formField
    const isFormField = context.tags?.includes('formField') || context.tags?.includes('form');

    if (isFormField) {
      return (
        <FormWrapper name="storybook">
          <div style={{ padding: '3em' }}>
            <Story />
          </div>
        </FormWrapper>
      );
    }
    // Default rendering for other stories
    return <Story />;
  },
  (Story, context) => {
    // Check if the story is tagged as a formField
    const withLayer = context.tags?.includes('withLayer');

    if (withLayer) {
      const [level, setLevel] = useState(0);
      return (
        <>
          {/*<Select
            id="selectLevel"
            labelText="Select Level"
            onChange={(event) => {
              setLevel(event.target.value);
            }}
          >
            <SelectItem value="1" text="Level 1" />
            <SelectItem value="2" text="Level 2" />
            <SelectItem value="3" text="Level 3" />
          </Select>

          <Layer level={level}>
            <div style={{ margin: '3em', backgroundColor: 'var(--cds-layer)' }}>
              <Layer level={level - 1}>
                <Story />
              </Layer>
            </div>
          </Layer>*/}
          <div style={{ margin: '3rem', backgroundColor: 'var(--cds-layer)' }}>
            <Layer>
              <Story />
              <div style={{ margin: '3rem', backgroundColor: 'var(--cds-layer)' }}>
                <Layer>
                  <Story />
                  <div style={{ margin: '3rem', backgroundColor: 'var(--cds-layer)' }}>
                    <Layer>
                      <Story />
                    </Layer>
                  </div>
                </Layer>
              </div>
            </Layer>
          </div>
        </>
      );
    }
    // Default rendering for other stories
    return <Story />;
  },
  (Story, context) => {
    const { locale } = context.globals;
    i18n.changeLanguage(locale); // Dynamically change language
    return (
      <I18nextProvider i18n={i18n} key={context.globals.locale}>
        <Story />
      </I18nextProvider>
    );
  },
  (Story, context) => {
    const { size } = context.globals; // Access the current size from globalTypes
    return (
      <SizeProvider size={size}>
        <Story />
      </SizeProvider>
    );
  },
  (Story, context) => (
    <Theme theme={context.globals.theme}>
      <Story />
    </Theme>
  )
];

export default decorators;
