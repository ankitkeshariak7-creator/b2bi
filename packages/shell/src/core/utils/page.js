import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { ModalUtil } from './modal';
import { NotificationUtil } from './notification';
import { useResource } from '../providers/ResourceProvider';
import { useSidePage } from '../../components';
import { ObjectUtil } from './object.util';
import { usePageContainer } from '../providers/PageContainerProvider';
import { useConfiguration } from '../providers';

const PageUtil = () => {
  const { t } = useTranslation();
  const modalUtil = ModalUtil();
  const notificationUtil = NotificationUtil();
  const { hasAccess } = useResource();
  const pageParams = useParams();
  const { setSidePageConfig } = useSidePage();
  const pageContainerProvider = usePageContainer();
  const { handleAppRouteFn } = useConfiguration();

  t.optional = (...args) => {
    const value = t(...args);
    return t('shell:form.labels.optional', { value: value });
  };

  const callPageMethod = function (page, methodName, args) {
    if (typeof page[methodName] === 'function') {
      return page[methodName].apply(page, args);
    } else {
      return;
    }
  };

  const showStoredMessage = function (key) {
    const storedValue = localStorage.getItem(key);
    if (storedValue !== null) {
      const parsedValue = JSON.parse(storedValue);
      notificationUtil.showNotificationMessage('banner', parsedValue?.kind, parsedValue.message);
      localStorage.removeItem(key);
    }
  };

  const setStoredMessage = function (key, message) {
    localStorage.setItem(key, JSON.stringify(message));
  };

  const getSubsetJson = function (object, attributes) {
    function extractAttributes(obj, attrs) {
      const subset = {};
      for (const key in attrs) {
        if (attrs.hasOwnProperty(key)) {
          if (typeof attrs[key] === 'object' && !Array.isArray(attrs[key])) {
            if (obj && obj.hasOwnProperty(key)) {
              subset[key] = extractAttributes(obj[key], attrs[key]);
            }
          } else if (Array.isArray(attrs[key]) && attrs[key].length === 0) {
            if (obj && Array.isArray(obj[key])) {
              subset[key] = obj[key];
            }
          } else {
            if (obj && obj.hasOwnProperty(key)) {
              subset[key] = obj[key];
            }
          }
        }
      }
      return subset;
    }

    return extractAttributes(object, attributes);
  };

  const generateUniqueId = function (length = 16) {
    const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      id += characters[randomIndex];
    }
    return Date.now().toString(16) + id;
  };
  const showSidePage = (sidePage, data) => {
    return new Promise(function (sidePageResolve, sidePageReject) {
      setSidePageConfig({
        sidePage,
        data,
        onAction: (actionType, data) => {
          if (actionType === 'submit' || (actionType === 'cancel' && !ObjectUtil.isEmpty(data))) {
            pageContainerProvider.setIsPageDirty(true);
          }
          setSidePageConfig(undefined);
          sidePageResolve({ actionType, data });
        }
      });
    });
  };

  //For Hiding the the Side Page
  const hideSidePage = () => {
    setSidePageConfig(undefined);
  };

  const useCustomNavigate = () => {
    const navigate = useNavigate();

    const customNavigate = (pathOrSteps) => {
      if (typeof pathOrSteps === 'string') {
        setTimeout(() => {
          navigate(handleAppRouteFn ? handleAppRouteFn(pathOrSteps) : pathOrSteps);
        }, 100);
      } else if (typeof pathOrSteps === 'number') {
        navigate(handleAppRouteFn ? handleAppRouteFn(pathOrSteps) : pathOrSteps);
      }
    };

    return customNavigate;
  };

  const getBidiContent = (ltrContent, rtlContent) => {
    const isLTR = document.documentElement.getAttribute('dir') === 'ltr' || !document.documentElement.getAttribute('dir');

    return isLTR ? ltrContent : rtlContent;
  };

  return {
    t: t,
    navigate: useCustomNavigate(),
    pageParams: pageParams,
    hasAccess,
    callPageMethod,
    showStoredMessage,
    setStoredMessage,
    getSubsetJson,
    removeEmptyAttributes: ObjectUtil.removeEmptyAttributes,
    generateUniqueId,
    showSidePage,
    hideSidePage,
    getBidiContent,
    ...modalUtil,
    ...notificationUtil
  };
};

export { PageUtil };
