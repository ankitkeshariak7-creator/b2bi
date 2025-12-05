import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import TextArea from './TextArea';

// Default export metadata
export default {
  title: 'Components/Form/TextArea', // Group and name for the component in Storybook
  component: TextArea,
  argTypes: {},
  args: {
    name: 'testTextAreaInput',
    labelText: 'Label',
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => <TextArea {...args} />;

// Individual stories
export const Basic = Template.bind({});
Basic.args = {
  name: 'testTextAreaInput',
  labelText: 'Text area label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  // 👇 Simulate interactions with the component
  await userEvent.type(canvas.getByTestId('storybook.testTextAreaInput'), 'Sample Input');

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
  await userEvent.type(canvas.getByTestId('storybook.testTextAreaInput'), 'Sample Input');
  await userEvent.clear(canvas.getByTestId('storybook.testTextAreaInput'));
  //await expect(canvas.getByText('This field is required')).toBeInTheDocument();

  // 👇 Assert DOM structure
  // await expect(canvas.getByText('Everything is perfect. Your account is ready and we should probably get you started!')).toBeInTheDocument();
};

export const WithLayer = Template.bind({});
WithLayer.args = {
  labelText: 'Text area label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};
WithLayer.tags = ['withLayer'];
