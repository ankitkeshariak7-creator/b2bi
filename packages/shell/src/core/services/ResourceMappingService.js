export class ResourceMappingService {
  resourceMappings;
  _flattenedResourceMappings = {};
  roles;
  permissions;
  customHandler;

  constructor(app, env, resourceMappings, features, roles, permissions, handler) {
    this.resourceMappings = resourceMappings;
    this.roles = roles;
    this.permissions = permissions;
    this.features = this._getAppFeature(this._generateAppFeatures(resourceMappings), env);
    this.customHandler = handler;
    this._flatten(resourceMappings, app);
  }

  _flatten(resourceMappings, path) {
    for (let resourceMapKey in resourceMappings) {
      if (Object.hasOwn(resourceMappings[resourceMapKey], 'enabled')) {
        this._flattenedResourceMappings[path ? path + '.' + resourceMapKey : resourceMapKey] = resourceMappings[resourceMapKey];
        this._flattenedResourceMappings[path ? path + '.' + resourceMapKey : resourceMapKey].status = this.checkIfResourceHasAccess(
          resourceMappings[resourceMapKey],
          path,
          resourceMapKey
        );
      } else {
        this._flatten(resourceMappings[resourceMapKey], path ? path + '.' + resourceMapKey : resourceMapKey);
      }
    }
  }

  checkIfResourceHasAccess(resourceMapping, path, resourceMapKey) {
    let isEnabled = false;
    let hasRoleAccess = false;
    let hasPermissionAccess = false;
    const context = {};
    if (this.roles && this.roles.length > 0 && resourceMapping?.roles && resourceMapping.roles.length > 0) {
      for (const checkRole of resourceMapping.roles) {
        hasRoleAccess = this.roles.includes(checkRole);
        if (hasRoleAccess) {
          break;
        }
      }
    } else {
      hasRoleAccess = true;
    }
    if (this.permissions && this.permissions.length > 0 && resourceMapping?.permissions && resourceMapping.permissions.length > 0) {
      for (const checkPermission of resourceMapping.permissions) {
        hasPermissionAccess = this.permissions.find((permission) => permission.id === checkPermission) !== undefined;

        if (this.customHandler) {
          hasPermissionAccess = this.customHandler.hasPermissionAccess(this.permissions, checkPermission);
          this.customHandler.setContext(context, this.permissions, checkPermission);
        } else {
          this.permissions.forEach((permission) => {
            if (permission.id === checkPermission) {
              context[permission.organizationKey] = true;
            }
          });
        }

        if (hasPermissionAccess) {
          break;
        }
      }
    } else {
      hasPermissionAccess = true;
      if (this.customHandler) {
        this.customHandler.setContext(context, this.permissions, '');
      } else {
        context['default'] = true;
      }
    }
    if (this.features && Object.hasOwn(this.features, [path ? path + '.' + resourceMapKey : resourceMapKey])) {
      isEnabled = this.features[path ? path + '.' + resourceMapKey : resourceMapKey];
    } else {
      isEnabled = true;
    }
    return {
      roleAccess: hasRoleAccess,
      permissionAccess: hasPermissionAccess,
      enabled: isEnabled,
      access: /*hasRoleAccess && */ hasPermissionAccess,
      context
    };
  }

  hasAccess(resourceKey) {
    if (this.customHandler) {
      return this.customHandler.hasAccess(resourceKey, this._flattenedResourceMappings);
    } else {
      const [resource, context] = (resourceKey || '').split('|');
      if (!resource || !this._flattenedResourceMappings[resource]) {
        //|| !this._flattenedResourceMappings[resourceKey]
        return true;
      }
      // return this.isEnabled(resourceKey) && this._flattenedResourceMappings[resourceKey].status.access;

      if (context) {
        return this.isEnabled(resource) && this._flattenedResourceMappings[resource].status.context[context];
      } else {
        return this.isEnabled(resource) && this._flattenedResourceMappings[resource].status.access;
      }
    }
  }

  hasRoleAccess(resourceKey) {
    if (!resourceKey || !this._flattenedResourceMappings[resourceKey]) {
      return true;
    }
    return this.isEnabled(resourceKey) && this._flattenedResourceMappings[resourceKey].status.roleAccess;
  }

  hasPermissionAccess(resourceKey) {
    if (!resourceKey || !this._flattenedResourceMappings[resourceKey]) {
      return true;
    }
    return this.isEnabled(resourceKey) && this._flattenedResourceMappings[resourceKey].status.permissionAccess;
  }
  isEnabled(resourceKey) {
    return !this._flattenedResourceMappings[resourceKey] || (this._flattenedResourceMappings[resourceKey] && this._flattenedResourceMappings[resourceKey].status.enabled);
  }

  _generateAppFeatures(mapping, parentKey = '') {
    const features = {};

    for (const key in mapping) {
      const currentKey = parentKey ? `${parentKey}.${key}` : key;

      if (typeof mapping[key] === 'object' && mapping[key].enabled) {
        features[currentKey] = mapping[key].enabled;
      } else if (typeof mapping[key] === 'object') {
        const nestedFeatures = this._generateAppFeatures(mapping[key], currentKey);
        Object.assign(features, nestedFeatures);
      }
    }

    return features;
  }

  _getAppFeature(features, env) {
    const result = {};
    for (const key in features) {
      if (features[key].hasOwnProperty(env)) {
        result[key] = features[key][env];
      }
    }
    return result;
  }
}
