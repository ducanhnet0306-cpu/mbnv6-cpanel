import { StepLabel } from '@mui/material';

const CustomStepLabel = ({
  content,
  customIcon,
  optional,
  labelProps,
  error
}) => {
  const colorIcon = {
    '& .MuiStepIcon-root.Mui-completed': {
      color: '#28a745'
    }
  };
  return (
    <StepLabel
      sx={colorIcon}
      StepIconComponent={customIcon}
      optional={optional}
      {...labelProps}
      error={error}
    >
      {content}
    </StepLabel>
  );
};

export default CustomStepLabel;
