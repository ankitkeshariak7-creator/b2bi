import React from 'react';
import { userEvent, within } from '@storybook/test';
import Button from './Button';

export default {
  title: 'Components/Button',
  component: Button,
  argTypes: {},
  args: {
    name: 'testButton',
    onClick: () => {
      console.log('Button clicked');
    }
  },
  tags: ['autodocs']
};

// Template for creating stories
const Template = (args) => (
  <Button id={args.name} {...args}>
    Cooldown Button
  </Button>
);

// Individual stories for Checkbox
export const Basic = Template.bind({});
Basic.args = {
  name: 'testButton',
  onClick: () => {
    console.log('Button clicked');
  },
  cooldown: 1000
};

Basic.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const button = await canvas.findByTestId('storybook.testButton', 'testButton');
  await userEvent.click(button);
};
