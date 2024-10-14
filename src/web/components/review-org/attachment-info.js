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
import { Box } from 'components/layout/common';
import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useState
} from 'react';
import { useForm } from 'react-hook-form';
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

const FileWrapper = styled.div`
  padding: 4px;
  border: solid 1px #084ab9;
  border-radius: 4px;

  display: flex;
  align-items: center;
  gap: 8px;

  width: fit-content;

  a {
    max-width: 180px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  color: #084ab9;
  font-weight: 500;
  font-size: 14px;
  line-height: 21px;

  .remove-button {
    position: relative;
    cursor: pointer;
  }
`;

const getAttachmentStatus = (attachment = {}) => {
  if (attachment.is_rejected === null || attachment.is_rejected === undefined) {
    return { color: '#FFE880', value: 'Đang chờ duyệt' };
  }

  if (attachment.is_rejected === false) {
    return { color: '#B7EFC3', value: 'Đã xác thực' };
  }

  if (attachment.is_rejected === true) {
    return { color: 'red', value: 'Từ chối duyệt' };
  }

  return null;
};

const defaultValues = { files: [], is_rejected: '', errors: {} };

const schema = yup
  .object({
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const AttachmentInfo = forwardRef((props, ref) => {
  const { data = {}, rejectErrors = [] } = props;

  const { attachments = {}, differences = {} } = data;
  const attachmentStatus = getAttachmentStatus(attachments);

  const [disabledReview, setDisabledReview] = useState(false);

  const {
    reset,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    trigger,
    formState: { errors }
  } = useForm({ mode: 'onBlur', defaultValues, resolver: yupResolver(schema) });

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];

  useEffect(() => {
    if (data) {
      const formData = { ...attachments };
      formData.errors = data.audit_error?.error?.attachments || {};
      reset({ ...defaultValues, ...formData });

      if (
        !differences.attachments &&
        typeof attachments.is_rejected === 'boolean'
      ) {
        setDisabledReview(true);
      }
    }
  }, [data]);

  const validateData = async () => {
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

  const files = watch('files');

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
          <Stack spacing={2}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Giấy tờ xác thực
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <span style={{ fontWeight: 700 }}>
                Giấy phép kinh doanh
                <Asterisk />
              </span>
              {attachmentStatus && (
                <Chip
                  label={attachmentStatus.value}
                  sx={{
                    color: '#000',
                    backgroundColor: attachmentStatus.color
                  }}
                  size="small"
                />
              )}
            </Stack>

            <Stack direction="row" flexWrap="wrap" gap={2}>
              {files?.map(f => (
                <FileWrapper key={f.id}>
                  <a href={f.url} target="_blank">
                    {f.title}
                  </a>
                  {!disabledReview && (
                    <CloseIcon
                      className="remove-button"
                      onClick={() =>
                        setValue(
                          'files',
                          files.filter(i => f.id !== i.id)
                        )
                      }
                    />
                  )}
                </FileWrapper>
              ))}
            </Stack>
          </Stack>
        </Box>

        <Box width="50%" align="left">
          <Stack spacing={2}>
            <Stack direction="row">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Duyệt giấy tờ
              </Typography>
              {disabledReview && (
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

export default AttachmentInfo;
