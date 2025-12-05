import React from 'react';
import { render, act } from '@testing-library/react';
import { ApplicationInfoProvider, useApplicationInfo } from './ApplicationInfoProvider';

describe('ApplicationInfoProvider', () => {
  it('should provide context values to its children', () => {
    let userDetails, setUserDetails, appDetails, setAppDetails, organizationDetails, setOrganizationDetails;

    const TestComponent = () => {
      ({ userDetails, setUserDetails, appDetails, setAppDetails, organizationDetails, setOrganizationDetails } = useApplicationInfo());

      return (
        <div>
          <span data-testid="user">{userDetails}</span>
          <span data-testid="app">{appDetails}</span>
          <span data-testid="organization">{organizationDetails}</span>
        </div>
      );
    };

    const { getByTestId } = render(
      <ApplicationInfoProvider>
        <TestComponent />
      </ApplicationInfoProvider>
    );

    // Initially, context values should be null
    expect(getByTestId('user').textContent).toBe('');
    expect(getByTestId('app').textContent).toBe('');
    expect(getByTestId('organization').textContent).toBe('');

    // Set context values
    act(() => {
      setUserDetails('User Details');
      setAppDetails('App Details');
      setOrganizationDetails('Organization Details');
    });

    // After setting context values, they should be retrieved correctly
    expect(getByTestId('user').textContent).toBe('User Details');
    expect(getByTestId('app').textContent).toBe('App Details');
    expect(getByTestId('organization').textContent).toBe('Organization Details');
  });
});
