import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import NumberInput from './NumberInput';

const TextInputPO = {
  root: '',
  label: '',
  infoText: '',
  input: '',
  errorMessage: '',
  helpText: ''
};

// Default export metadata
export default {
  title: 'Components/Form/NumberInput', // Group and name for the component in Storybook
  component: NumberInput,
  argTypes: {},
  args: {
    name: 'testNumberInput',
    label: 'NumberInput label',
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => <NumberInput {...args} />;

// Individual stories
export const Basic = Template.bind({});
Basic.args = {
  name: 'testNumberInput',
  label: 'NumberInput label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text'
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // 👇 Simulate interactions with the component
  await userEvent.type(canvas.getByTestId('storybook.testNumberInput'), 'NumberInput label');

  // 👇 Assert DOM structure
  // await expect(canvas.getByText('Everything is perfect. Your account is ready and we should probably get you started!')).toBeInTheDocument();
};

export const IsRequired = Template.bind({});
IsRequired.args = {
  required: true
};

IsRequired.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  console.log(canvasElement, canvas);
  // 👇 Simulate interactions with the component
  await userEvent.type(canvas.getByTestId('storybook.testNumberInput'), 'NumberInput label');
  await userEvent.clear(canvas.getByTestId('storybook.testNumberInput'));
  //await expect(canvas.getByText('This field is required')).toBeInTheDocument();

  // 👇 Assert DOM structure
  // await expect(canvas.getByText('Everything is perfect. Your account is ready and we should probably get you started!')).toBeInTheDocument();
};

export const WithLayer = Template.bind({});
WithLayer.args = {
  label: 'NumberInput label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};
WithLayer.tags = ['withLayer'];
