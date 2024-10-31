import {
  Checkbox,
  Chip,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Radio } from 'components/common';
import Asterisk from 'components/common/asterisk';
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
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { device } from 'styles/break-points';
import { WhiteBox } from './style';
import { useSelector } from 'react-redux';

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

const StyledBox = styled(WhiteBox)`
  max-width: calc(50% - 16px);
  width: 100%;

  ${device.down.lg`
    max-width: 100%;
  `}
`;

const getEmailStatus = (email = {}) => {
  if (email.is_verified) {
    return { color: '#000', bgColor: '#B7EFC3', value: 'Đã xác thực' };
  }

  return { color: '#000', bgColor: '#FFE880', value: 'Đang chờ xác thực' };
};

const getOrgEmailStatus = (orgEmail = {}) => {
  if (!orgEmail.is_verified) {
    return { color: '#000', bgColor: '#FFE880', value: 'Đang chờ xác thực' };
  }

  if (orgEmail.is_rejected === null || orgEmail.is_rejected === undefined) {
    return { color: '#000', bgColor: '#FFE880', value: 'Đang chờ duyệt' };
  }

  if (orgEmail.is_rejected === false) {
    return { color: '#000', bgColor: '#B7EFC3', value: 'Đã được duyệt' };
  }

  if (orgEmail.is_rejected === true) {
    return { color: '#fff', bgColor: 'red', value: 'Từ chối duyệt' };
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
          color: status.color,
          backgroundColor: status.bgColor
        }}
        size="small"
      />
    )}
  </Stack>
);

const defaultValues = {
  email: '',
  org_email: '',
  is_rejected: '',

  /** Có dạng { id: [errors] }, trong đó errors là mảng string,
   * có 1 phần tử là error.name hoặc input other (case chọn lỗi Khác). */
  error: {}
};

const schema = yup
  .object({
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const EmailInfo = forwardRef((props, ref) => {
  const { data = {}, rejectErrors = [] } = props;

  const { email = {}, org_email = {} } = data;

  /** Không có email và org email thì return null, tuy nhiên vẫn để func (validateData, getFormValues, ...) để parent gọi được. */
  const showEmailContent =
    Object.keys(email).length > 0 || Object.keys(org_email).length > 0;
  const hasOrgEmail = Object.keys(org_email).length > 0;

  const emailStatus = getEmailStatus(email);
  const orgEmailStatus = getOrgEmailStatus(org_email);

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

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

  const otherErrorId = rejectErrors.find(i => i.is_other)?.id || -1;

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('error');
  const selectedOtherErrors = selectedRejectErrors[otherErrorId] || [];

  useEffect(() => {
    if (data) {
      const formData = {
        email: email.value || '',
        org_email: org_email.value || ''
      };
      formData.error = data.audit_error?.error?.org_email || {};

      // Xử lí is_rejected khi có org_email: nếu có error -> is_rejected = true.
      let is_rejected = '';
      if (hasOrgEmail) {
        is_rejected =
          typeof org_email.is_rejected === 'boolean'
            ? org_email.is_rejected
            : '';

        if (Object.keys(formData.error).length > 0) {
          is_rejected = true;
        }
      }

      reset({ ...defaultValues, ...formData, is_rejected });

      // Check quyền nhân viên trước.
      if (!hasEditRole) {
        setDisabledReview(true);
        setAllowReview(false);
      } else {
        // Khi có org_email, trạng thái = Duyệt/Từ chối nghĩa là user chưa update thông tin -> disabled input.
        if (hasOrgEmail) {
          const isDisabledReview =
            typeof org_email.is_rejected === 'boolean' ||
            !org_email.is_verified;
          setDisabledReview(isDisabledReview);

          setAllowReview(org_email.is_verified);
        }
      }
    }
  }, [data]);

  const validateData = async () => {
    // Không có orgEmail bỏ qua validate form.
    if (!hasOrgEmail) {
      return true;
    }

    // Khi email doanh nghiệp chưa được xác thực thì bỏ qua phần validate form
    // do lúc này đã disable toàn bộ input (text, radio, ...).
    if (!allowReview) {
      return true;
    }

    if (false === (await trigger())) {
      return false;
    }

    const data = getValues();

    if (data.is_rejected && Object.keys(data.error).length === 0) {
      setError('rejected_radio', {
        message: 'Cần chọn chi tiết lỗi khi Không duyệt'
      });
      return false;
    } else {
      clearErrors('rejected_radio');
    }

    if (data.is_rejected && Object.keys(data.error).length > 0) {
      if (
        selectedOtherErrors.length > 0 &&
        selectedOtherErrors[0].length === 0
      ) {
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
    const error = { ...selectedRejectErrors };
    if (checked) {
      error[err.id] = [err.is_other ? '' : err.name];
    } else {
      delete error[err.id];
    }
    setValue('error', error);
  };

  const getFormValues = () => {
    // Chỉ trả về form values khi có email DN, tránh submit thông tin k cần thiết.
    if (hasOrgEmail) {
      const values = getValues();
      // Nếu k cho duyệt email thì trạng thái duyệt sẽ là null (Chưa duyệt).
      const is_rejected = allowReview ? values.is_rejected : null;
      return {
        org_email: {
          ...org_email,
          error: { org_email: values.error },
          is_rejected
        }
      };
    }

    return {};
  };

  useImperativeHandle(ref, () => {
    return { validateData, getFormValues };
  });

  if (!showEmailContent) {
    return null;
  }

  const renderReviewEmail = () => (
    <StyledBox>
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
                        checked={selectedRejectErrors.hasOwnProperty(err.id)}
                        onChange={e =>
                          onChangeRejectError(err, e.target.checked)
                        }
                      />
                    }
                    label={err.name}
                  />

                  {/* Lỗi vi phạm Khác cần input field chi tiết. */}
                  {err.is_other && selectedOtherErrors.length > 0 && (
                    <TextField
                      label="Nhập lỗi vi phạm"
                      {...inputConfig}
                      inputProps={{ maxLength: ReviewOrgOtherErrMaxLength }}
                      value={selectedOtherErrors[0] || ''}
                      onChange={e =>
                        setValue('error', {
                          ...selectedRejectErrors,
                          [err.id]: [e.target.value]
                        })
                      }
                      error={!!errors.other_message}
                      helperText={errors.other_message?.message}
                      disabled={disabledReview}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            {selectedOtherErrors[0]?.length || 0}/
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
    </StyledBox>
  );

  return (
    <form onSubmit={e => e.preventDefault()}>
      <Stack direction="row" columnGap={4} rowGap={1} flexWrap="wrap">
        <StyledBox>
          <Stack spacing={4}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Email xác thực
            </Typography>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  disabled
                  label={
                    <InputLabel label="Email cá nhân" status={emailStatus} />
                  }
                  {...field}
                  {...inputConfig}
                />
              )}
            />

            {hasOrgEmail && (
              <Controller
                name="org_email"
                control={control}
                render={({ field }) => (
                  <TextField
                    disabled
                    label={
                      <InputLabel
                        label="Email doanh nghiệp"
                        status={orgEmailStatus}
                      />
                    }
                    {...field}
                    {...inputConfig}
                  />
                )}
              />
            )}
          </Stack>
        </StyledBox>

        {hasOrgEmail && renderReviewEmail()}
      </Stack>
    </form>
  );
});

EmailInfo.displayName = 'EmailInfo';

export default EmailInfo;
