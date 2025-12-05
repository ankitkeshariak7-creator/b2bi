import React from 'react';
import { userEvent, within } from '@storybook/test';
import { RadioButton, RadioButtonGroup } from './RadioButton';

// Default export metadata
export default {
  title: 'Components/Form/RadioButtonGroup',
  component: RadioButtonGroup,
  argTypes: {},
  args: {
    name: 'testRadioButtonGroup',
    labelText: 'Label',
    children: [
      { id: 1, name: 'option1', value: 'option1', labelText: 'Option 1' },
      { id: 2, name: 'option2', value: 'option2', labelText: 'Option 2' },
      { id: 3, name: 'option3', value: 'option3', labelText: 'Option 3' }
    ]
  },
  tags: ['autodocs', 'formField']
};

// Template for creating stories
const Template = (args) => (
  <RadioButtonGroup {...args}>
    {args.children.map((option) => (
      <RadioButton key={option.id} data-testid={option.name} value={option.value} name={option.name} labelText={option.labelText} />
    ))}
  </RadioButtonGroup>
);

// Individual stories for RadioButton
export const Basic = Template.bind({});
Basic.args = {
  labelText: 'RadioGroup Label',
  helperText: 'Optional help text',
  infoText: 'Optional tooltip text'
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const radioButton = await canvas.findByTestId('storybook.testRadioButtonGroup', 'option2');
  await userEvent.click(radioButton);
};
