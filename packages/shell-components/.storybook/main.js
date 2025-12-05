module.exports = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx})'], // Point to where your stories live
  addons: [
    '@storybook/addon-essentials', // Includes Docs, Controls, Actions, and Viewports
    '@storybook/addon-interactions', // For testing interactions in stories
    '@storybook/addon-a11y', // Accessibility checks
    //'@storybook/addon-docs',
    '@storybook/preset-create-react-app'
  ],
  framework: '@storybook/react-webpack5', // React framework
  core: {
    builder: 'webpack5'
  },
  docs: {
    defaultName: 'Documentation',
  },
  staticDirs: ['../locales'], 
  webpackFinal: async (config) => {
    config.module.rules.forEach((rule) => {
      if (rule.use) {
        rule.use.forEach((loader) => {
          if (loader.loader && loader.loader.includes('eslint-loader')) {
            loader.options = { ...loader.options, emitWarning: false, emitError: false };
          }
        });
      }
    });

    return config;
  }
  /*webpackFinal: async (config) => {
    config.module.rules.push({
      test: /\.(js|jsx|ts|tsx)$/,
      exclude: /node_modules/,
      use: [
        {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-react', '@babel/preset-env']
          }
        }
      ]
    });
    return config;
  }*/
};
