import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import DateTimeInput from './DateTimeInput';

// Default export metadata
export default {
  title: 'Components/Form/DateTimeInput', // Group and name for the component in Storybook
  component: DateTimeInput,
  argTypes: {
    maxDate: {
      control: false
    },
    minDate: {
      control: false
    }
  },
  args: {
    name: 'testDateTimeInput',
    labelText: 'Label',
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};
// Template for creating stories
const Template = (args) => <DateTimeInput {...args} />;
export const Basic = Template.bind({});
