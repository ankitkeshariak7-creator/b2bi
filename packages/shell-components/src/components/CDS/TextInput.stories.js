import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import TextInput from './TextInput';

const TextInputPO = {
  root: '',
  labelText: '',
  infoText: '',
  input: '',
  errorMessage: '',
  helpText: ''
};

// Default export metadata
export default {
  title: 'Components/Form/TextInput', // Group and name for the component in Storybook
  component: TextInput,
  argTypes: {},
  args: {
    name: 'testTextInput',
    labelText: 'Label',
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => <TextInput {...args} />;

// Individual stories
export const Basic = Template.bind({});
Basic.args = {
  name: 'testTextInput',
  labelText: 'Text input label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // 👇 Simulate interactions with the component
  await userEvent.type(canvas.getByTestId('storybook.testTextInput'), 'Sample Input');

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
  await userEvent.type(canvas.getByTestId('storybook.testTextInput'), 'Sample Input');
  await userEvent.clear(canvas.getByTestId('storybook.testTextInput'));
  //await expect(canvas.getByText('This field is required')).toBeInTheDocument();

  // 👇 Assert DOM structure
  // await expect(canvas.getByText('Everything is perfect. Your account is ready and we should probably get you started!')).toBeInTheDocument();
};

export const WithLayer = Template.bind({});
WithLayer.args = {
  labelText: 'Text input label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};
WithLayer.tags = ['withLayer'];
