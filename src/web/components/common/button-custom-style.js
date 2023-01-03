import React from 'react';
import CustomButton from './custom-button';

export default function ButtonMain(props) {
  return (
    <>
      <CustomButton
        {...props}
        sx={{ background: '#0096FF', width: 'fit-content' }}
      />
    </>
  );
}

const ButtonSecondary = props => {
  return (
    <>
      <CustomButton
        {...props}
        sx={{ background: '#47B5FF', width: 'fit-content' }}
      />
    </>
  );
};

export { ButtonMain, ButtonSecondary };
