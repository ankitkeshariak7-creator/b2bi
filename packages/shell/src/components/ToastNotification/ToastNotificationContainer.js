import React from 'react';
import { useNotification } from '../../core';
import { ToastNotificationContainer as ShellToastNotificationContainer } from '@b2bi/components';

const ToastNotificationContainer = () => {
  return (
    <>
      <ShellToastNotificationContainer useNotification={useNotification} />
    </>
  );
};

export default ToastNotificationContainer;
