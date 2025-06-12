import {
  Checkbox,
  Chip,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { CustomButton, Radio } from 'components/common';
import Asterisk from 'components/common/asterisk';
import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useState
} from 'react';
import { useForm } from 'react-hook-form';
import styled, { css } from 'styled-components';
import {
  OrgRejectStatuses,
  OrgStatusId,
  ReviewOrgOtherErrMaxLength
} from 'utils';
import CloseIcon from '@mui/icons-material/Close';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { WhiteBox } from './style';
import { device } from 'styles/break-points';
import { stringify } from 'query-string';
import { useSelector } from 'react-redux';
import { getBlockOrgStatusColor } from '.';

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

const StyledBox = styled(WhiteBox)`
  max-width: calc(50% - 16px);
  width: 100%;

  ${device.down.lg`
    max-width: 100%;
  `}
`;

const defaultValues = {
  files: [],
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

const AttachmentInfo = forwardRef((props, ref) => {
  const {
    data = {},
    rejectErrors = [],
    onDeleteFile,
    setDisabledSubmit
  } = props;

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  const { attachments = {} } = data;

  const [disabledReviewInput, setDisableReviewInput] = useState(false);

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

  const otherErrorId = rejectErrors.find(i => i.is_other)?.id || -1;

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('error');
  const selectedOtherErrors = selectedRejectErrors[otherErrorId] || [];

  const statusColor = getBlockOrgStatusColor(attachments);

  const isUnlink = attachments.status_id === OrgStatusId.unlinked;
  const showReviewTextLink = hasEditRole && disabledReviewInput;

  useEffect(() => {
    if (data && self?.id > 0) {
      const formData = { ...attachments };
      formData.error = data.audit_error?.error?.attachment || {};

      // Xử lí is_rejected: nếu có error -> is_rejected = true.
      let is_rejected =
        typeof attachments.is_rejected === 'boolean'
          ? attachments.is_rejected
          : '';
      if (Object.keys(formData.error).length > 0) {
        is_rejected = true;
      }
      reset({ ...defaultValues, ...formData, is_rejected });

      // Check quyền sửa trước.
      if (!hasEditRole || isUnlink) {
        setDisableReviewInput(true);
      } else {
        // Disable input khi đã có trạng thái duyệt.
        const isDisabledReview =
          typeof attachments.is_rejected === 'boolean' ||
          Object.keys(formData.error).length > 0;
        setDisableReviewInput(isDisabledReview);
      }
    }
  }, [data, self]);

  const validateData = async () => {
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

  const files = watch('files');

  const getFormValues = () => {
    const values = getValues();
    return {
      attachments: {
        ...values,
        error: { attachment: values.error }
      }
    };
  };

  useImperativeHandle(ref, () => {
    return { validateData, getFormValues };
  });

  const onClickRemove = file => {
    if (onDeleteFile) {
      onDeleteFile(file);
    }
    setValue(
      'files',
      files.filter(i => file.id !== i.id)
    );
  };

  const onPreviewAll = () => {
    files?.forEach((file, index) => {
      window.open(getPreviewLink(file, index));
    });
  };

  const getFileTitle = (file, index) => `[File ${index + 1}] - ${file.title}`;

  const getPreviewLink = (file, index) => {
    const query = { ...file, title: getFileTitle(file, index) };
    return `/review-orgs/preview-attachment?${stringify(query)}`;
  };

  const onReviewRadioChange = v => {
    setValue('is_rejected', v === 'true', { shouldValidate: true });
    setDisabledSubmit(false);
  };

  return (
    <form onSubmit={e => e.preventDefault()}>
      <Stack direction="row" columnGap={4} rowGap={1} flexWrap="wrap">
        <StyledBox>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Giấy tờ xác thực
              </Typography>

              {attachments.status_id > 0 && (
                <Chip
                  label={attachments.status_name}
                  sx={{ backgroundColor: statusColor, color: '#fff' }}
                />
              )}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <span style={{ fontWeight: 700 }}>
                Giấy phép kinh doanh
                <Asterisk />
              </span>
            </Stack>

            <Stack direction="row" flexWrap="wrap" gap={2}>
              {files?.map((file, index) => (
                <Tooltip key={file.id} title={getFileTitle(file, index)}>
                  <FileWrapper>
                    <a href={getPreviewLink(file, index)} target="_blank">
                      {getFileTitle(file, index)}
                    </a>

                    {!disabledReviewInput && (
                      <CloseIcon
                        className="remove-button"
                        onClick={() => onClickRemove(file)}
                      />
                    )}
                  </FileWrapper>
                </Tooltip>
              ))}

              {files.length > 1 && (
                <CustomButton content="Xem tất cả" onClick={onPreviewAll} />
              )}
            </Stack>
          </Stack>
        </StyledBox>

        <StyledBox>
          <Stack spacing={2}>
            <Stack direction="row">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Duyệt giấy tờ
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
                value={watch('is_rejected')}
                onChange={onReviewRadioChange}
                options={OrgRejectStatuses}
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
                        {err.is_other && selectedOtherErrors.length > 0 && (
                          <TextField
                            label="Nhập lỗi vi phạm"
                            {...inputConfig}
                            inputProps={{
                              maxLength: ReviewOrgOtherErrMaxLength
                            }}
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
      </Stack>
    </form>
  );
});

AttachmentInfo.displayName = 'AttachmentInfo';

export default AttachmentInfo;
