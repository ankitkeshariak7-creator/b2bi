import React, { useRef } from 'react';
import { Button as CDSButton } from '@carbon/react';
import PropTypes from 'prop-types';

const Button = ({ onClick, cooldown = 500, children, ...props }) => {
  const isCooldown = useRef(false);

  const handleClick = async (e) => {
    if (isCooldown.current) return;

    isCooldown.current = true;
    try {
      await onClick(e);
    } finally {
      setTimeout(() => {
        isCooldown.current = false;
      }, cooldown);
    }
  };

  return (
    <CDSButton onClick={handleClick} {...props}>
      {children}
    </CDSButton>
  );
};

Button.propTypes = {
  ...CDSButton.propTypes,
  /** The cooldown time for the onClick event */
  cooldown: PropTypes.number
};

Button.displayName = 'Button';

export default Button;
