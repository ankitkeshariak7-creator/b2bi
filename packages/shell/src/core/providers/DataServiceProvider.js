import React, { useState, useEffect } from 'react';
import { DataService } from '../services/DataService';
import { useEnvironment } from './EnvironmentProvider';
import axios from 'axios';
import { useApplicationInfo } from './ApplicationInfoProvider';

const DataServiceContext = React.createContext();

const DataServiceProvider = (props) => {
  const { getEnvironmentValue } = useEnvironment();
  const [moduleDataConfig, setModuleDataConfig] = useState({});
  const [routePageDataConfig, setRoutePageDataConfig] = useState({});
  const [modalPageDataConfig, setModalPageDataConfig] = useState({});
  const [sidePageDataConfig, setSidePageDataConfig] = useState({});
  const [globalDataConfig, setGlobalDataConfig] = useState({});
  const [interceptors, setInterceptors] = useState({});
  const [interceptorInstance, setInterceptorInstance] = useState();
  const { appContext } = useApplicationInfo();
  const [interceptorResponseInstance, setInterceptorResponseInstance] = useState();

  const getDataLoaderConfig = (dataLoaderId, pageMode) => {
    const splitKeys = dataLoaderId.split('.');
    let value;
    switch (pageMode) {
      case 'ROUTE_PAGE':
        value = { ...globalDataConfig, ...moduleDataConfig, ...routePageDataConfig };
        break;
      case 'MODAL_PAGE':
        value = { ...globalDataConfig, ...moduleDataConfig, ...modalPageDataConfig };
        break;
      case 'SIDE_PAGE':
        value = { ...globalDataConfig, ...moduleDataConfig, ...sidePageDataConfig };
        break;
      default:
        value = { ...globalDataConfig, ...moduleDataConfig };
    }
    splitKeys.forEach((splitKey) => {
      value = value[splitKey];
      if (value === undefined) {
        console.error('dataloader is not configured for ' + dataLoaderId);
        throw new Error({ error: 'dataloader is not configured for ' + dataLoaderId });
      }
    });
    return value({ getEnvironmentValue: getEnvironmentValue, appContext: appContext });
  };

  useEffect(() => {
    if (interceptorInstance) {
      axios.interceptors.request.eject(interceptorInstance);
    }
    setInterceptorInstance(
      axios.interceptors.request.use(
        function (config) {
          Object.keys(interceptors).forEach((interceptor) => {
            interceptors[interceptor].request && interceptors[interceptor].request(config);
          });

          return config;
        },
        function (error) {
          return Promise.reject(error);
        }
      )
    );
    if (interceptorResponseInstance) {
      axios.interceptors.response.eject(interceptorResponseInstance);
    }
    setInterceptorResponseInstance(
      axios.interceptors.response.use(
        (response) => {
          Object.keys(interceptors).forEach((interceptor) => {
            interceptors[interceptor].response && interceptors[interceptor].response(response);
          });
          return response;
        },
        async (error) => {
          Object.keys(interceptors).forEach((interceptor) => {
            interceptors[interceptor].response && interceptors[interceptor].response(error);
          });
          return Promise.reject(error);
        }
      )
    );
  }, [interceptors, setInterceptorInstance]); /* eslint-disable-line */

  const setInterceptor = (interceptorName, interceptor) => {
    setInterceptors((prevValue) => {
      const clonedInterceptors = { ...prevValue };
      clonedInterceptors[interceptorName] = interceptor;
      return clonedInterceptors;
    });
  };

  const value = {
    // `setModuleDataConfig: (moduleName, config) => {
    //   moduleDataConfig[moduleName] = config;
    // },`
    DataService: new DataService(getDataLoaderConfig, axios),
    setModuleDataConfig,
    setRoutePageDataConfig,
    setModalPageDataConfig,
    setSidePageDataConfig,
    setGlobalDataConfig,
    getDataLoaderConfig: getDataLoaderConfig,
    setInterceptor,
    routePageDataConfig,
    modalPageDataConfig,
    sidePageDataConfig
  };
  return <DataServiceContext.Provider value={value}>{props.children}</DataServiceContext.Provider>;
};

const useDataService = () => {
  return React.useContext(DataServiceContext);
};

export { DataServiceContext, DataServiceProvider, useDataService };
