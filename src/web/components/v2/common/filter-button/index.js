import React from 'react';
import V2CustomButton from '../custom-button';

const V2FilterButton = props => {
  const { onClick } = props;
  return (
    <>
      <V2CustomButton
        content="Lọc"
        theme="buttonFilterSm"
        onClick={onClick}
        sx={{
          background: 'white',
          color: 'black',
          border: '1px solid rgba(0, 0, 0, 0.23)',
          width: 'fit-content',
          minHeight: '40px',
          ':hover': {
            background: 'white',
            color: 'black'
          }
        }}
      />
    </>
  );
};

export { V2FilterButton };
