import React from 'react';
import { userEvent, within } from '@storybook/test';
import { Checkbox, CheckboxGroup } from './CheckBox';

export default {
  title: 'Components/Form/CheckboxGroup',
  component: CheckboxGroup,
  argTypes: {},
  args: {
    name: 'testCheckbox',
    legendText: 'Label',
    options: [
      { id: 1, name: 'testCheckbox', labelText: 'Checkbox1' },
      { id: 2, name: 'testCheckbox', labelText: 'Checkbox2' },
      { id: 3, name: 'testCheckbox', labelText: 'Checkbox3' }
    ]
  },
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => (
  <CheckboxGroup {...args}>
    {args.options.map((option) => (
      <Checkbox key={option.id} id={option.id} name={args.name} value={option.id} labelText={option.labelText} />
    ))}
  </CheckboxGroup>
);

// Individual stories for Checkbox
export const Basic = Template.bind({});
Basic.args = {
  name: 'textCheckbox',
  legendText: 'Checkbox Label',
  options: [
    { id: 1, name: 'testCheckbox', labelText: 'Checkbox1' },
    { id: 2, name: 'testCheckbox', labelText: 'Checkbox2' },
    { id: 3, name: 'testCheckbox', labelText: 'Checkbox3' }
  ]
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const checkbox = await canvas.findByTestId('storybook.testCheckbox', 'testCheckbox');
  await userEvent.click(checkbox);
};
