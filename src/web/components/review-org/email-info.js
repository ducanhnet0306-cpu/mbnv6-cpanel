import {
  Checkbox,
  Chip,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Radio } from 'components/common';
import Asterisk from 'components/common/asterisk';
import { Box } from 'components/layout/common';
import { Fragment, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import styled from 'styled-components';
import { OrgRejectStatuses, ReviewOrgOtherErrMaxLength } from 'utils';
import CloseIcon from '@mui/icons-material/Close';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

const EditLink = styled.span`
  margin-left: auto;
  color: #084ab9;
  text-decoration: underline;
  cursor: pointer;
  text-underline-offset: 3px;
`;

const getEmailStatus = (email = {}) => {
  if (email.is_verify) {
    return { color: '#B7EFC3', value: 'Đã xác thực' };
  }

  return { color: '#FFE880', value: 'Đang chờ xác thực' };
};

const getOrgEmailStatus = (orgEmail = {}) => {
  if (!orgEmail.is_verify) {
    return { color: '#FFE880', value: 'Đang chờ xác thực' };
  }

  if (orgEmail.is_rejected === null || orgEmail.is_rejected === undefined) {
    return { color: '#FFE880', value: 'Đang chờ duyệt' };
  }

  if (orgEmail.is_rejected === false) {
    return { color: '#B7EFC3', value: 'Đã xác thực' };
  }

  return null;
};

const InputLabel = ({ label, status }) => (
  <Stack direction="row" spacing={1} alignItems="center">
    <span style={{ fontWeight: 700 }}>
      {label}
      <Asterisk />
    </span>
    {status && (
      <Chip
        label={status.value}
        sx={{
          color: '#000',
          backgroundColor: status.color
        }}
        size="small"
      />
    )}
  </Stack>
);

const defaultValues = { email: '', org_email: '', is_rejected: '', errors: {} };

const EmailInfo = ({ data = {}, rejectErrors = [] }) => {
  const { email = {}, org_email = {} } = data;
  const emailStatus = getEmailStatus(email);
  const orgEmailStatus = getOrgEmailStatus(org_email);

  const [disabledReview, setDisabledReview] = useState(false);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({ mode: 'onBlur', defaultValues });

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];

  useEffect(() => {
    if (data) {
      const formData = {
        email: email.value,
        org_email: org_email.value,
        is_rejected: org_email.is_rejected
      };
      formData.errors = data.audit_error?.error?.email || {};
      reset({ ...defaultValues, ...formData });
    }
  }, [data]);

  const validateData = data => {
    if (data.is_rejected && Object.keys(data.errors).length === 0) {
      setError('is_rejected', { message: 'Thiếu thông chi tiết lỗi' });
      return false;
    } else {
      clearErrors('is_rejected');
    }

    if (data.is_rejected && Object.keys(data.errors).length > 0) {
      if (selectedOtherError && !selectedOtherError?.message) {
        setError('other_message', { message: 'Cần mô tả rõ hơn chi tiết lỗi' });
        return false;
      } else {
        clearErrors('other_message');
      }
    }

    return true;
  };

  const onEnableReview = () => {
    setDisabledReview(false);
  };

  const onChangeRejectError = (err, checked) => {
    const errors = { ...selectedRejectErrors };
    if (checked) {
      errors[err.id] = { ...err };
    } else {
      delete errors[err.id];
    }
    setValue('errors', errors);
  };

  return (
    <form onSubmit={e => e.preventDefault()}>
      <Stack direction="row" spacing={4}>
        <Box width="50%" align="left">
          <Stack spacing={2}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Email xác thực
            </Typography>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  label={
                    <InputLabel label="Email cá nhân" status={emailStatus} />
                  }
                  {...field}
                  {...inputConfig}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="remove"
                          onClick={() => setValue('email', '')}
                        >
                          <CloseIcon />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />

            <Controller
              name="org_email"
              control={control}
              render={({ field }) => (
                <TextField
                  label={
                    <InputLabel
                      label="Email doanh nghiệp"
                      status={orgEmailStatus}
                    />
                  }
                  {...field}
                  {...inputConfig}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="remove"
                          onClick={() => setValue('org_email', '')}
                        >
                          <CloseIcon />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </Stack>
        </Box>

        <Box width="50%" align="left">
          <Stack spacing={2}>
            <Stack direction="row">
              <Typography variant="h5">Duyệt email</Typography>
              <EditLink onClick={onEnableReview}>Duyệt lại</EditLink>
            </Stack>

            <div>
              <Radio
                disabled={disabledReview}
                value={watch('is_rejected')}
                onChange={v => setValue('is_rejected', v === 'true')}
                options={OrgRejectStatuses}
              />

              {is_rejected && (
                <FormGroup sx={{ marginLeft: 2.5 }}>
                  {rejectErrors.map(err => (
                    <Fragment key={err.id}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            disabled={disabledReview}
                            checked={selectedRejectErrors.hasOwnProperty(
                              err.id
                            )}
                            onChange={e =>
                              onChangeRejectError(err, e.target.checked)
                            }
                          />
                        }
                        label={err.name}
                      />

                      {/* Lỗi vi phạm Khác cần input field chi tiết. */}
                      {err.is_other && selectedOtherError && (
                        <TextField
                          label="Nhập lỗi vi phạm"
                          {...inputConfig}
                          inputProps={{ maxlength: ReviewOrgOtherErrMaxLength }}
                          value={selectedOtherError?.message || ''}
                          onChange={e =>
                            setValue('errors', {
                              ...selectedRejectErrors,
                              [selectedOtherError.id]: {
                                id: selectedOtherError.id,
                                message: e.target.value
                              }
                            })
                          }
                          error={!!errors.other_message}
                          helperText={errors.other_message?.message}
                          disabled={disabledReview}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                {selectedOtherError?.message?.length || 0}/
                                {ReviewOrgOtherErrMaxLength}
                              </InputAdornment>
                            )
                          }}
                        />
                      )}
                    </Fragment>
                  ))}
                  {errors.is_rejected && (
                    <FormHelperText error>
                      {errors.is_rejected.message}
                    </FormHelperText>
                  )}
                </FormGroup>
              )}
            </div>
          </Stack>
        </Box>
      </Stack>
    </form>
  );
};

export default EmailInfo;
