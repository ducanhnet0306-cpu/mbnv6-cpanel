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
import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useState
} from 'react';
import { Controller, useForm } from 'react-hook-form';
import styled, { css } from 'styled-components';
import {
  apiHelper,
  OrgEmailType,
  OrgStatusId,
  ReviewOrgOtherErrMaxLength
} from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { device } from 'styles/break-points';
import { WhiteBox } from './style';
import { useSelector } from 'react-redux';
import { getBlockOrgStatusColor } from '.';
import CloseIcon from '@mui/icons-material/Close';
import { orgServices } from 'services';

const reviewEmailValue = {
  personal_email: OrgEmailType.personal.toString(),
  org_email: OrgEmailType.org.toString(),
  rejected: '3'
};

const ReviewEmailOptions = [
  { label: 'Email cá nhân', value: reviewEmailValue.personal_email },
  { label: 'Email công ty', value: reviewEmailValue.org_email },
  { label: 'Không duyệt', value: reviewEmailValue.rejected }
];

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

  ${props =>
    props.isDisabled &&
    css`
      color: #b1b3b5;
      cursor: not-allowed;
    `}
`;

const StyledBox = styled(WhiteBox)`
  max-width: calc(50% - 16px);
  width: 100%;

  ${device.down.lg`
    max-width: 100%;
  `}
`;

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
  org_email: '',
  is_rejected: '',
  review_option: '',
  org_email_type: '',

  /** Có dạng { id: [errors] }, trong đó errors là mảng string,
   * có 1 phần tử là error.name hoặc input other (case chọn lỗi Khác). */
  error: {}
};

const schema = yup
  .object({
    org_email: yup
      .string()
      .required('Thiếu thông tin Email')
      .email('Email không đúng định dạng'),
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const EmailInfo = forwardRef((props, ref) => {
  const { data = {}, rejectErrors = [], setDisabledSubmit } = props;

  const { org_email = {} } = data;

  /** Không có email và org email thì return null, tuy nhiên vẫn để func (validateData, getFormValues, ...) để parent gọi được. */
  const showEmailContent = Object.keys(org_email).length > 0;

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  const [disabledReviewInput, setDisableReviewInput] = useState(false);
  const [emailApiError, setEmailApiError] = useState('');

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
  const emailInputValue = watch('org_email');
  const selectedOtherErrors = selectedRejectErrors[otherErrorId] || [];

  const isUnlink = org_email.status_id === OrgStatusId.unlinked;
  const showReviewTextLink = hasEditRole && disabledReviewInput;

  useEffect(() => {
    if (data) {
      const formData = {
        org_email: org_email.value || '',
        org_email_type: org_email.org_email_type || ''
      };
      formData.error = data.audit_error?.error?.org_email || {};

      // Xử lí is_rejected khi có org_email: nếu có error -> is_rejected = true.
      let is_rejected = '';
      is_rejected =
        typeof org_email.is_rejected === 'boolean' ? org_email.is_rejected : '';

      if (Object.keys(formData.error).length > 0) {
        is_rejected = true;
      }

      let review_option = '';
      // Chỉ xử lí radio option khi is_rejected có giá trị (true/false).
      if (typeof is_rejected === 'boolean') {
        if (is_rejected) {
          review_option = reviewEmailValue.rejected;
        } else if (org_email.org_email_type === OrgEmailType.org) {
          review_option = reviewEmailValue.org_email;
        } else if (org_email.org_email_type === OrgEmailType.personal) {
          review_option = reviewEmailValue.personal_email;
        }
      }

      reset({ ...defaultValues, ...formData, is_rejected, review_option });
      setEmailApiError('');

      // Check quyền nhân viên trước.
      if (!hasEditRole || isUnlink) {
        setDisableReviewInput(true);
      } else {
        // Disable email khi chưa Xác thực hoặc đã có trạng thái duyệt trước đó.
        const isDisabledReview =
          typeof org_email.is_rejected === 'boolean' ||
          Object.keys(formData.error).length > 0 ||
          !org_email.is_verified;
        setDisableReviewInput(isDisabledReview);
      }
    }
  }, [data]);

  useEffect(() => {
    if (emailInputValue && emailInputValue !== org_email.value) {
      setDisabledSubmit(true);

      const timeoutFunc = () => {
        // Kiểm tra định dạng trước khi gọi api vì yup validate mode đang là onBlur, k phải onChange.
        trigger('org_email').then(isValid => {
          if (isValid) {
            validateEmail(emailInputValue);
          }
        });
      };

      const timeout = 2 * 1000;
      const tid = setTimeout(timeoutFunc, timeout);

      return () => clearTimeout(tid);
    }
  }, [emailInputValue]);

  const validateEmail = async email => {
    const { response } = await apiHelper(orgServices.validateEmail, {
      email
    });
    if (response.code === 'success') {
      setEmailApiError('');
      clearErrors('org_email');
    } else {
      setEmailApiError(response.message);
      setError('org_email', { type: 'custom', message: response.message });
    }

    setDisabledSubmit(false);
  };

  const validateData = async () => {
    if (!showEmailContent) {
      return true;
    }

    if (emailApiError) {
      return false;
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
    if (!isUnlink) {
      setDisableReviewInput(false);
      setDisabledSubmit(false);
    }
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
    if (!showEmailContent) {
      return { org_email: {} };
    }

    const values = getValues();

    return {
      org_email: {
        ...org_email,
        value: values.org_email,
        error: { org_email: values.error },
        is_rejected: values.is_rejected,
        org_email_type: values.org_email_type
      }
    };
  };

  useImperativeHandle(ref, () => {
    return { validateData, getFormValues };
  });

  if (!showEmailContent) {
    return null;
  }

  const onReviewRadioChange = value => {
    setValue('review_option', value);

    const is_rejected = value === reviewEmailValue.rejected;
    setValue('is_rejected', is_rejected, {
      shouldValidate: true
    });

    const org_email_type = is_rejected ? org_email.org_email_type : +value;

    setValue('org_email_type', org_email_type);
    setDisabledSubmit(false);
  };

  const renderReviewEmail = () => (
    <StyledBox>
      <Stack spacing={2}>
        <Stack direction="row">
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Duyệt email
          </Typography>
          {showReviewTextLink && (
            <EditLink onClick={onEnableReview} isDisabled={isUnlink}>
              Duyệt lại
            </EditLink>
          )}
        </Stack>

        <div>
          <Radio
            disabled={disabledReviewInput}
            value={watch('review_option')}
            onChange={onReviewRadioChange}
            options={ReviewEmailOptions}
            error={!!errors.is_rejected}
            errorMessage={errors.is_rejected?.message}
            formControlLabelSx={formControlLabelSx}
          />

          {is_rejected && (
            <>
              <Typography
                variant="subtitle1"
                sx={{ mt: 1, fontSize: 14, fontWeight: 700 }}
              >
                Chọn lỗi vi phạm
              </Typography>

              <FormGroup>
                {rejectErrors.map(err => (
                  <Fragment key={err.id}>
                    <FormControlLabel
                      sx={formControlLabelSx}
                      control={
                        <Checkbox
                          disabled={disabledReviewInput}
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
                        disabled={disabledReviewInput}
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
            </>
          )}
        </div>
      </Stack>
    </StyledBox>
  );

  const onResetEmail = () => {
    setValue('org_email', '', { shouldValidate: true });
  };

  const statusColor = getBlockOrgStatusColor(org_email);

  return (
    <form onSubmit={e => e.preventDefault()}>
      <Stack direction="row" columnGap={4} rowGap={1} flexWrap="wrap">
        <StyledBox>
          <Stack spacing={4}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Email xác thực
              </Typography>

              {org_email.status_id > 0 && (
                <Chip
                  label={org_email.status_name}
                  sx={{ backgroundColor: statusColor, color: '#fff' }}
                />
              )}
            </Stack>

            <Controller
              name="org_email"
              control={control}
              render={({ field }) => (
                <TextField
                  disabled={disabledReviewInput}
                  label={<InputLabel label="Email" />}
                  error={!!errors.org_email || !!emailApiError}
                  helperText={errors.org_email?.message || emailApiError}
                  InputProps={{
                    endAdornment: (
                      <>
                        {!disabledReviewInput &&
                          getValues('org_email').length > 0 && (
                            <InputAdornment position="end">
                              <IconButton onClick={onResetEmail} edge="end">
                                <CloseIcon />
                              </IconButton>
                            </InputAdornment>
                          )}
                      </>
                    )
                  }}
                  {...field}
                  {...inputConfig}
                />
              )}
            />
          </Stack>
        </StyledBox>

        {renderReviewEmail()}
      </Stack>
    </form>
  );
});

EmailInfo.displayName = 'EmailInfo';

export default EmailInfo;
