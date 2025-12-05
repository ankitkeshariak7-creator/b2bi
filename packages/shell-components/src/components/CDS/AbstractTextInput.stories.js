import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import AbstractTextInput from './AbstractTextInput';

// Default export metadata
export default {
  title: 'Components/Form/Abstract TextInput', // Group and name for the component in Storybook
  component: AbstractTextInput,
  argTypes: {},
  args: {
    name: 'testAbstractTextInput',
    labelText: 'Label',
    abstractCompletions: [
      {
        trigger: '${',
        completions: ['Morning', 'Afternoon', 'Evening', 'Night'],
        closure: '}'
      }
    ],
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};
// Template for creating stories
const Template = (args) => <AbstractTextInput {...args} />;
export const Basic = Template.bind({});
