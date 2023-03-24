import React from 'react';
import CustomButton from './custom-button';

const FilterButton = props => {
  const { onClick } = props;
  return (
    <>
      <CustomButton
        content="Lọc"
        theme="buttonFilterSm"
        onClick={onClick}
        sx={{
          background: 'white',
          color: 'black',
          border: '1px solid rgba(0, 0, 0, 0.23)',
          width: 'fit-content',
          minHeight: '34px',
          ':hover': {
            background: 'white',
            color: 'black'
          }
        }}
      />
    </>
  );
};

export default FilterButton;
