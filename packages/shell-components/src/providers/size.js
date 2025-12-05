import PropTypes from 'prop-types';
import React, { createContext, useContext } from 'react';

const SizeContext = createContext();

const SizeProvider = ({ size = 'md', children }) => {
  const globalSize = size;
  /**
   * Resolves the size based on global size, component size, and component-supported sizes.
   * Ensures the resolved size is within the component's supported range.
   *
   * @param {string|null} componentSize - The explicitly set size for the component (e.g., "sm", "md"). Null if not set.
   * @param {string[]} componentSupportedSizes - The sizes supported by the component (e.g., ["sm", "md", "lg"]).
   * @returns {string} - The resolved size for the component.
   */
  const resolveSize = (componentSize, componentSupportedSizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']) => {
    const sizePriority = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

    // Determine the size to resolve: use componentSize if provided, otherwise globalSize
    const baseSize = componentSize || globalSize;

    // Get the index of the base size
    const baseIndex = sizePriority.indexOf(baseSize);

    // Get the index of the smallest and largest supported sizes
    const minSupportedIndex = sizePriority.indexOf(componentSupportedSizes[0]);
    const maxSupportedIndex = sizePriority.indexOf(componentSupportedSizes[componentSupportedSizes.length - 1]);

    // If the base size is smaller than the smallest supported size, return the smallest supported size
    if (baseIndex < minSupportedIndex) {
      return componentSupportedSizes[0];
    }

    // If the base size is larger than the largest supported size, return the largest supported size
    if (baseIndex > maxSupportedIndex) {
      return componentSupportedSizes[componentSupportedSizes.length - 1];
    }

    // If the base size is within the supported range, return it
    return baseSize;
  };

  const value = {
    size,
    resolveSize: resolveSize
  };
  return <SizeContext.Provider value={value}>{children}</SizeContext.Provider>;
};

const useSize = () => {
  const context = useContext(SizeContext);
  if (!context) {
    throw new Error('useSize must be used within a SizeProvider');
  }
  return context;
};

SizeProvider.propTypes = {
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', '2xl'])
};

SizeProvider.defaultProps = {
  size: 'md'
};

export { SizeProvider, useSize };
