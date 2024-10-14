import { Stack, Typography } from '@mui/material';
import { CustomButton } from 'components/common';
import { Box } from 'components/layout/common';
import styled from 'styled-components';
import { defaultDateFormat, formatDateTime } from 'utils';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

const StyledList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;

  > li {
    margin-inline: 24px;
  }
`;

const submitBtnSx = {
  background: '#D14200',
  color: '#fff',
  '&:hover': { background: '#ce744e' }
};

const nextBtnSx = {
  backgroundColor: 'transparent',
  color: '#0671CA',
  '&:hover': {
    background: 'transparent',
    border: 'solid 1px #0671CA'
  }
};

const AuditInfo = ({ data, onSubmitReview, onGetNext }) => {
  const { audits = [] } = data;

  return (
    <Stack direction="row" spacing={4}>
      <Box width="50%" align="left">
        <Stack spacing={2}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Log
          </Typography>

          <StyledList>
            {audits.map(audit => (
              <li key={audit.id}>
                {audit.action} -{' '}
                {formatDateTime(audit.created, defaultDateFormat)} thực hiện bởi{' '}
                {audit.created_by}
              </li>
            ))}
          </StyledList>
        </Stack>
      </Box>
      <div style={{ width: '50%', marginBottom: 10, alignSelf: 'end' }}>
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Lưu thông tin"
            onClick={onSubmitReview}
            sx={submitBtnSx}
          />
          <CustomButton
            content="Kế tiếp"
            onClick={onGetNext}
            endIcon={<ArrowForwardIosIcon />}
            sx={nextBtnSx}
          />
        </Stack>
      </div>
    </Stack>
  );
};

export default AuditInfo;
