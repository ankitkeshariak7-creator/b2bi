import React from 'react';
import { SFGEmptyState as EmptyState } from './EmptyState';

// Default export metadata
export default {
  title: 'Components/EmptyState', // Group and name for the component in Storybook
  component: EmptyState,
  argTypes: {
    
  },
};

// Template for creating stories
const Template = (args) => <EmptyState {...args} />;

// Individual stories
export const PageError = Template.bind({});
PageError.args = {
  title: 'Page Error',
  description: 'Page Error Description',
  type: 'page',
};

export const TableError = Template.bind({});
TableError.args = {
  title: 'Table Error',
  type: 'datatable',
};
