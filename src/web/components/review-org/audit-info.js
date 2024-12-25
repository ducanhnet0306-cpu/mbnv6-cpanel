import { Stack, Typography } from '@mui/material';
import { CustomButton } from 'components/common';
import styled from 'styled-components';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { WhiteBox } from './style';
import { device } from 'styles/break-points';
import { useSelector } from 'react-redux';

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
  '&:hover': { background: '#ce744e' },
  '&:disabled': { opacity: 0.4, color: '#fff' }
};

const nextBtnSx = {
  backgroundColor: 'transparent',
  color: '#0671CA',
  '&:hover': {
    background: 'transparent',
    border: 'solid 1px #0671CA'
  }
};

const StyledBox = styled(WhiteBox)`
  max-width: calc(50% - 16px);
  width: 100%;

  ${device.down.lg`
    max-width: 100%;
  `}
`;

const AuditInfo = ({
  data,
  onSubmit,
  onGetNext,
  disabledSubmit,
  loadingSubmit
}) => {
  const { log = [] } = data;

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  return (
    <Stack direction="row" columnGap={4} rowGap={2} flexWrap="wrap">
      <StyledBox>
        <Stack spacing={2}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Log
          </Typography>

          <StyledList>
            {log.map((logItem, index) => (
              <li key={index}>{logItem}</li>
            ))}
          </StyledList>
        </Stack>
      </StyledBox>

      <div style={{ alignSelf: 'end' }}>
        <Stack direction="row" spacing={2}>
          {hasEditRole && (
            <>
              <CustomButton
                content="Lưu thông tin"
                onClick={onSubmit}
                sx={submitBtnSx}
                disabled={disabledSubmit || loadingSubmit}
                loading={loadingSubmit}
              />
              <CustomButton
                content="Kế tiếp"
                onClick={onGetNext}
                endIcon={<ArrowForwardIosIcon />}
                sx={nextBtnSx}
              />
            </>
          )}
        </Stack>
      </div>
    </Stack>
  );
};

export default AuditInfo;
