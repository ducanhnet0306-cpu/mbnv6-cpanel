import { Stack, Typography } from '@mui/material';
import { CustomButton } from 'components/common';
import styled from 'styled-components';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { WhiteBox } from './style';
import { device } from 'styles/break-points';
import { useSelector } from 'react-redux';
import { apiHelper } from 'utils';
import { orgServices } from 'services';
import { useEffect, useState } from 'react';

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
  const { log = [], totalLog = 0 } = data;

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  const [logs, setLogs] = useState({ items: log || [], total: totalLog });

  useEffect(() => {
    getInitLogs();
  }, [log]);

  const getInitLogs = async () => {
    const p = { offset: 0, limit: 5, id: data.id };
    const { response, success } = await apiHelper(orgServices.getAuditLogs, p);
    if (success && response) {
      setLogs([...response]);
    }
  };

  const getAllLogs = async () => {
    const p = { offset: 0, limit: 0, id: data.id };
    const { response, success } = await apiHelper(orgServices.getAuditLogs, p);
    if (success && response) {
      setLogs([...response]);
    }
  };

  return (
    <Stack direction="row" columnGap={4} rowGap={2} flexWrap="wrap">
      <StyledBox>
        <Stack spacing={2}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Log
          </Typography>

          <StyledList>
            {logs.items.map((logItem, index) => (
              <li key={index}>{logItem}</li>
            ))}

            {logs.items.length < logs.total && (
              <CustomButton content="Hiển thị tất cả" onClick={getAllLogs} />
            )}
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
