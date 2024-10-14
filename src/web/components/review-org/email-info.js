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
import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useState
} from 'react';
import { Controller, useForm } from 'react-hook-form';
import styled from 'styled-components';
import { OrgRejectStatuses, ReviewOrgOtherErrMaxLength } from 'utils';
import CloseIcon from '@mui/icons-material/Close';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

// sx checkbox/radio.
const formControlLabelSx = {
  width: 'fit-content'
};

const EditLink = styled.span`
  margin-left: auto;
  color: #084ab9;
  text-decoration: underline;
  cursor: pointer;
  text-underline-offset: 3px;
`;

const getEmailStatus = (email = {}) => {
  if (email.is_verified) {
    return { color: '#B7EFC3', value: 'Đã xác thực' };
  }

  return { color: '#FFE880', value: 'Đang chờ xác thực' };
};

const getOrgEmailStatus = (orgEmail = {}) => {
  if (!orgEmail.is_verified) {
    return { color: '#FFE880', value: 'Đang chờ xác thực' };
  }

  if (orgEmail.is_rejected === null || orgEmail.is_rejected === undefined) {
    return { color: '#FFE880', value: 'Đang chờ duyệt' };
  }

  if (orgEmail.is_rejected === false) {
    return { color: '#B7EFC3', value: 'Đã duyệt' };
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

const schema = yup
  .object({
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const EmailInfo = forwardRef((props, ref) => {
  const { data = {}, rejectErrors = [] } = props;

  const { email = {}, org_email = {}, differences = {} } = data;

  const emailStatus = getEmailStatus(email);
  const orgEmailStatus = getOrgEmailStatus(org_email);

  const [disabledReview, setDisabledReview] = useState(false);
  const [allowReview, setAllowReview] = useState(true);

  const {
    control,
    reset,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    trigger,
    formState: { errors }
  } = useForm({ mode: 'onBlur', defaultValues, resolver: yupResolver(schema) });

  console.log('errors :>> ', errors);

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

      const isOrgEmailChanged = differences.org_email;
      const isReviewed = typeof org_email.is_rejected === 'boolean';
      const isOrgEmailVerified = org_email.is_verified;
      if ((!isOrgEmailChanged && isReviewed) || !isOrgEmailVerified) {
        setDisabledReview(true);
      }

      if (!isOrgEmailVerified) {
        setAllowReview(false);
      }
    }
  }, [data]);

  const validateData = async () => {
    // Khi email doanh nghiệp chưa được xác thực thì bỏ qua phần validate form
    // do lúc này đã disable toàn bộ input (text, radio, ...).
    if (!allowReview) {
      return true;
    }

    if (false === (await trigger())) {
      return false;
    }

    const data = getValues();

    if (data.is_rejected && Object.keys(data.errors).length === 0) {
      setError('rejected_radio', {
        message: 'Cần chọn chi tiết lỗi khi Không duyệt'
      });
      return false;
    } else {
      clearErrors('rejected_radio');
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

  const getFormValues = () => {
    const values = getValues();
    // Convert error object sang array.
    const submitErrors = Object.entries(values.errors).map(
      ([key, value]) => value
    );
    return { ...values, errors: submitErrors };
  };

  useImperativeHandle(ref, () => {
    return { validateData, getFormValues };
  });

  return (
    <form onSubmit={e => e.preventDefault()}>
      <Stack direction="row" spacing={4}>
        <Box width="50%" align="left">
          <Stack spacing={4}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Email xác thực
            </Typography>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  disabled={disabledReview}
                  label={
                    <InputLabel label="Email cá nhân" status={emailStatus} />
                  }
                  {...field}
                  {...inputConfig}
                  InputProps={{
                    endAdornment: (
                      <>
                        {!disabledReview && (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="remove"
                              onClick={() => setValue('email', '')}
                            >
                              <CloseIcon />
                            </IconButton>
                          </InputAdornment>
                        )}
                      </>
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
                  disabled={disabledReview}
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
                      <>
                        {!disabledReview && (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="remove"
                              onClick={() => setValue('org_email', '')}
                            >
                              <CloseIcon />
                            </IconButton>
                          </InputAdornment>
                        )}
                      </>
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
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Duyệt email
              </Typography>
              {disabledReview && allowReview && (
                <EditLink onClick={onEnableReview}>Duyệt lại</EditLink>
              )}
            </Stack>

            <div>
              <Radio
                disabled={disabledReview}
                value={watch('is_rejected')}
                onChange={v =>
                  setValue('is_rejected', v === 'true', {
                    shouldValidate: true
                  })
                }
                options={OrgRejectStatuses}
                error={!!errors.is_rejected}
                errorMessage={errors.is_rejected?.message}
                formControlLabelSx={formControlLabelSx}
              />

              {is_rejected && (
                <FormGroup sx={{ marginLeft: 2.5 }}>
                  {rejectErrors.map(err => (
                    <Fragment key={err.id}>
                      <FormControlLabel
                        sx={formControlLabelSx}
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
                          inputProps={{ maxLength: ReviewOrgOtherErrMaxLength }}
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
                  {errors.rejected_radio && (
                    <FormHelperText error>
                      {errors.rejected_radio.message}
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
});

export default EmailInfo;
