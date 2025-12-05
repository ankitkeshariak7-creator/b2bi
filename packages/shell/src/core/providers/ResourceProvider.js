import React, { useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { ResourceMappingService } from '../services/ResourceMappingService';
import { useApplicationInfo } from './ApplicationInfoProvider';

const ResourceContext = React.createContext();

const ResourceProvider = ({ children, resourceMappings, features }) => {
  const { appConfig } = useApplicationInfo();
  const [customHandler, setCustomHandler] = useState();
  const [permissionList, setPermissionList] = useState(() => {
    const savedPermissionList = sessionStorage.getItem('permissionList');
    return savedPermissionList ? JSON.parse(savedPermissionList) : [];
  });
  const [roleList, setRoleList] = useState(() => {
    const savedRoleList = sessionStorage.getItem('roleList');
    return savedRoleList ? JSON.parse(savedRoleList) : [];
  });

  const [rms, setRms] = useState(() => {
    return new ResourceMappingService('', appConfig.application.env, resourceMappings, features, roleList, permissionList, customHandler);
  });
  const [resourceMappingUpdate, setResourceMappingUpdate] = useState(0);
  useEffect(() => {
    //if (permissionList.length > 0) {
      setRms(new ResourceMappingService('', appConfig.application.env, resourceMappings, features, roleList, permissionList, customHandler));
      setResourceMappingUpdate((state) => state + 1);
    //}
  }, [customHandler, resourceMappings, features, permissionList]);

  return (
    <ResourceContext.Provider
      value={{
        isEnabled: (key) => {
          return rms.isEnabled(key);
        },
        hasAccess: (key) => {
          return rms.hasAccess(key);
        },
        hasRoleAccess: (key) => {
          return rms.hasRoleAccess(key);
        },
        hasPermissionAccess: (key) => {
          return rms.hasPermissionAccess(key);
        },
        setPermissionList: (permissionList) => {
          window.sessionStorage.setItem('permissionList', JSON.stringify(permissionList));
          setPermissionList(permissionList);
        },
        setRoleList: (roleList) => {
          window.sessionStorage.setItem('roleList', JSON.stringify(roleList));
          setRoleList(roleList);
        },
        setCustomHandler,
        resourceMappingUpdate
      }}
    >
      {children}
    </ResourceContext.Provider>
  );
};

const useResource = () => {
  return React.useContext(ResourceContext);
};

export { ResourceContext, ResourceProvider, useResource };
