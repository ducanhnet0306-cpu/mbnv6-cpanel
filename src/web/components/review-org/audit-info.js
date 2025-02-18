import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography
} from '@mui/material';
import { CustomButton } from 'components/common';
import styled from 'styled-components';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { WhiteBox } from './style';
import { device } from 'styles/break-points';
import { useDispatch, useSelector } from 'react-redux';
import { apiHelper } from 'utils';
import { orgServices } from 'services';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { userCpanelAction } from 'redux/actions';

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
  '&:disabled': { opacity: 0.4, color: '#fff' },
  width: {
    xs: 'auto',
    lg: '240px'
  }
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
  loadingSubmit,
  setIsPartner,
  setDisabledSubmit
}) => {
  // Dùng _id vì khi hủy liên kết id = 0.
  const recruiter_id = data?._id;
  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  const [logs, setLogs] = useState({ log: [], has_more: false });

  const { control, watch } = useForm({
    mode: 'onBlur',
    defaultValues: {
      is_partner: data?.org?.is_partner
    }
  });

  useEffect(() => {
    if (recruiter_id) {
      getInitLogs();
    }
  }, [data?._v]);

  useEffect(() => {
    setIsPartner(watch('is_partner'));
    if (disabledSubmit && watch('is_partner') !== data?.org?.is_partner) {
      setDisabledSubmit(false);
    }
  }, [watch('is_partner')]);

  const getInitLogs = async () => {
    const p = { offset: 0, limit: 5, id: recruiter_id };
    const { response, success } = await apiHelper(orgServices.getAuditLogs, p);
    if (success && response) {
      setLogs({ ...response });
    }
  };

  const getAllLogs = async () => {
    const p = { offset: 0, limit: 0, id: recruiter_id };
    const { response, success } = await apiHelper(orgServices.getAuditLogs, p);
    if (success && response) {
      setLogs({ ...response, has_more: false });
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
            {logs.log?.map((logItem, index) => (
              <li key={index}>{logItem}</li>
            ))}

            {logs.has_more && (
              <CustomButton content="Hiển thị tất cả" onClick={getAllLogs} />
            )}
          </StyledList>
        </Stack>
      </StyledBox>

      <div style={{ alignSelf: 'end' }}>
        <Stack spacing={2}>
          {/* function for admin */}
          {hasEditRole && data?.org_level >= 2 && (
            <Controller
              name="is_partner"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={
                          field?.value?.toString() == 'true' ? true : false
                        }
                      />
                    }
                    label="Công ty Đối tác"
                  />
                </FormGroup>
              )}
            />
          )}

          {hasEditRole && (
            <Stack spacing={2} direction="row">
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
            </Stack>
          )}
        </Stack>
      </div>
    </Stack>
  );
};

export default AuditInfo;
