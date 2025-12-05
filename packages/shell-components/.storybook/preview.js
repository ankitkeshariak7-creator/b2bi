/** @type { import('@storybook/react').Preview } */
import './style.scss';
import { white, g10, g90, g100 } from '@carbon/themes';
import React from 'react';
import { breakpoints } from '@carbon/layout';

import decorators from './decorators';

const devTools = {
  layoutSize: {
    name: 'unstable__Layout size',
    description: "Set the layout context's size",
    defaultValue: false,
    toolbar: {
      showName: true,
      items: [
        {
          value: false,
          title: 'None'
        },
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
        '2xl'
      ]
    }
  },
  layoutDensity: {
    name: 'unstable__Layout density',
    description: "Set the layout context's density",
    defaultValue: false,
    toolbar: {
      showName: true,
      items: [
        {
          value: false,
          title: 'None'
        },
        'condensed',
        'normal'
      ]
    }
  }
};

export const globalTypes = {
  locale: {
    name: 'Locale',
    description: 'Set the localization for the storybook',
    defaultValue: 'en',
    toolbar: {
      icon: 'globe',
      items: [
        {
          right: '🇺🇸',
          title: 'English',
          value: 'en_US'
        },
        {
          right: '🇵🇸',
          title: 'Arabic',
          value: 'ar'
        },
        {
          right: 'FR',
          title: 'French',
          value: 'fr_FR'
        }
      ]
    }
  },
  theme: {
    name: 'Theme',
    description: 'Set the global theme for displaying components',
    defaultValue: 'white',
    toolbar: {
      icon: 'paintbrush',
      items: ['white', 'g10', 'g90', 'g100']
    }
  },
  size: {
    name: 'Layout Size',
    description: 'Global layout size for components',
    defaultValue: 'md', // Default value
    toolbar: {
      icon: 'grow', // Icon shown in the toolbar
      items: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'], // Available options
      showName: true // Show the name in the toolbar
    }
  },
  ...(process.env.NODE_ENV === 'development' ? devTools : {})
};

const preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    }
  },
  decorators: decorators
};

export const parameters = {
  docs: {
    source: {
      excludeDecorators: true
    }
  },
  controls: { disable: true }
};

export default preview;
