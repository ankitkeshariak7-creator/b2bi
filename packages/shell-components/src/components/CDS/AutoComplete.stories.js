import React from 'react';
import { userEvent, within, expect, fn } from '@storybook/test';
import AutoComplete from './AutoComplete';

// Default export metadata
export default {
  title: 'Components/Form/Autocomplete', // Group and name for the component in Storybook
  component: AutoComplete,
  argTypes: {},
  args: {
    name: 'testAutocomplete',
    titleText: 'Label',
    items: [
      { id: 1, name: 'Morning' },
      { id: 2, name: 'Afternoon' },
      { id: 3, name: 'Evening' }
    ],
    itemToString: (item) => (item ? `${item.name}` : ''),
    controller: () => {},
    onChange: () => {},
    onBlur: () => {}
  },
  decorators: [],
  tags: ['autodocs', 'formField']
};
// Template for creating stories
const Template = (args) => <AutoComplete {...args} />;
export const Basic = Template.bind({});
