import React from 'react';
import { userEvent, within } from '@storybook/test';
import { Select, SelectItem } from './Select';

// Default export metadata
export default {
  title: 'Components/Form/Select',
  component: Select,
  argTypes: {},
  args: {
    name: 'testSelect',
    labelText: 'Label',
    onChange: () => {},
    onBlur: () => {},
    children: [
      { value: 'option1', text: 'Option 1' },
      { value: 'option2', text: 'Option 2' },
      { value: 'option3', text: 'Option 3' }
    ]
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => (
  <Select {...args}>
    {args.children.map((option) => (
      <SelectItem key={option.value} value={option.value} text={option.text} />
    ))}
  </Select>
);

// Individual stories
export const Basic = Template.bind({});
Basic.args = {
  name: 'testSelect',
  labelText: 'Select label',
  placeholder: 'Placeholder text',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);

  await userEvent.selectOptions(canvas.getByTestId('storybook.testSelect'), 'option2');
};
