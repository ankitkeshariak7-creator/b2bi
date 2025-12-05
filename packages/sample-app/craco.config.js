const { getCracoConfigFn } = require('@b2bi/build/tasks/craco');
const i18nOptions = require('./src/i18n.config.json');

const packageAlias = [
  {
    folderPath: '../shell',
    packageName: '@b2bi/shell'
  },
  {
    folderPath: '../shell-components',
    packageName: '@b2bi/components'
  },
  {
    folderPath: '../styles',
    packageName: '@b2bi/styles'
  },
  {
    folderPath: '../utils',
    packageName: '@b2bi/utils'
  }
  
];

const fn = getCracoConfigFn({ packageAlias, i18nOptions, appPrefix: 'b2bi' });

module.exports = fn;
