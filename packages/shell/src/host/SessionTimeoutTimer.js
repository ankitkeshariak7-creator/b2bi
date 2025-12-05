import React, { useState, useEffect } from 'react';
import { ActionableNotification } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { useIdleTimer } from 'react-idle-timer';
import { useApplicationInfo, useAuth } from '../core';

const SessionTimeoutTimer = () => {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { userContext } = useApplicationInfo();
  const sessionTimeoutDuration = 30;

  const [timeLeft, setTimeLeft] = useState(sessionTimeoutDuration);

  const onIdle = () => {
    logout();
  };

  const { getRemainingTime, isPrompted, activate } = useIdleTimer({
    onIdle,   
    timeout: (userContext?.sessionTimeout || sessionTimeoutDuration) * 1000 * 60,
    promptBeforeIdle: 2 * 1000 * 60,
    throttle: 500
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(Math.ceil(getRemainingTime() / 1000));
    }, 500);

    return () => {
      clearInterval(interval);
    };
  });

  return (
    <>
      {isPrompted() === true ? (
        <ActionableNotification
          actionButtonLabel="Yes"
          aria-label={t('shell:common.ariaLabel.sessionTimeout')}
          kind="info"
          lowContrast
          inline
          hideCloseButton
          hasFocus={false}
          onActionButtonClick={() => {
            activate();
          }}
          onClose={function noRefCheck() {}}
          onCloseButtonClick={function noRefCheck() {}}
          statusIconDescription={t('shell:common.ariaLabel.sessionTimeout_icon')}
          subtitle=""
          title={t('shell:common.messages.sessionTimeout', { timeLeft })}
        />
      ) : (
        <></>
      )}
    </>
  );
};

export default React.memo(SessionTimeoutTimer);
