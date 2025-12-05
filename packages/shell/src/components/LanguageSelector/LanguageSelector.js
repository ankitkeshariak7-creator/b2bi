import React from 'react';
import { useConfiguration } from '../../core/providers/ConfigurationProvider';
import { LanguageSelector as ShellLanguageSelector } from '@b2bi/components';

const LanguageSelector = (props) => {
  return <ShellLanguageSelector useConfiguration={useConfiguration}></ShellLanguageSelector>;
};

export { LanguageSelector };
