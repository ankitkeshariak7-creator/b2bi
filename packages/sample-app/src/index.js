import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.scss';
import { initI18n } from '@b2bi/shell';
import App from './App';
import reportWebVitals from './reportWebVitals';
import i18nOptions from './i18n.config.json';

initI18n({
  ns: i18nOptions.ns.filter((item) => item.init === undefined || item.init).map((item) => item.namespace),
  defaultNS: i18nOptions.defaultNS,
  supportedLngs: i18nOptions.supportedLngs
});
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App></App>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
