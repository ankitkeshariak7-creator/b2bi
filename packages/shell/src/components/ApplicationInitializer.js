import React, { useEffect, useState } from 'react';
import { useApplicationInfo } from '../core';

const ApplicationInitializer = ({ children, initializer, ...props }) => {
  const [isInitailized, setIsInitialized] = useState();
  const { appConfig, setAppConfig } = useApplicationInfo();

  useEffect(() => {
    if (!isInitailized && initializer) {
      initializer()
        .initialize()
        .then((data) => {
          setIsInitialized(true);
          setAppConfig(data);
        })
        .catch((err) => {});
    }
  }, []);

  return <>{isInitailized && appConfig && children}</>;
};

export default ApplicationInitializer;
export { ApplicationInitializer };
