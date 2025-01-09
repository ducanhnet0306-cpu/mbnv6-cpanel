import NewOrg from './new-org';
import PropTypes from 'prop-types';
import CompareInfo from './compare-info';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import {
  BlockOrgStatusId,
  OrgRejectStatuses,
  OrgStatusId,
  ReviewOrgOtherErrMaxLength
} from 'utils';
import { Radio } from 'components/common';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { EditLink } from 'components/review-org/style';
import { OrgEditType } from '..';

// sx checkbox/radio.
const formControlLabelSx = {
  width: 'fit-content'
};

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

const schema = yup
  .object({
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const defaultValues = {
  is_rejected: '',

  /** Có dạng { id: [errors] }, trong đó errors là mảng string,
   * có 1 phần tử là error.name hoặc input other (case chọn lỗi Khác). */
  error: {}
};

/**
 * Chia ra 2 form, 1 form input thông tin DN, 1 form duyệt (Đồng ý, Từ chối duyệt).
 * Form input DN tùy trạng thái hiển thị khác nhau (Case tạo mới, case thay đổi thông tin, case submit trùng thông tin).
 * Form duyệt hiển thị giống nhau.
 */
const EditOrgInfo = forwardRef((props, ref) => {
  const {
    data = {},
    rejectErrors = [],
    onDeleteFile,
    setDisabledSubmit,
    editType,
    isClickEdit
  } = props;

  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  const {
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    getValues,
    trigger,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const otherErrorId = rejectErrors.find(i => i.is_other)?.id || -1;

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('error');
  const selectedOtherErrors = selectedRejectErrors[otherErrorId] || [];

  const [disableReviewInput, setDisableReviewInput] = useState(false);

  const isUnlink = data?.org?.status_id === OrgStatusId.unlinked;
  const showReviewTextLink = hasEditRole && disableReviewInput;

  /** edit form ref: dùng để active child's func từ parent's func thông qua `useImperativeHandle` hook.
   * Hiện tại sử dụng object
   * {
   *  validateData: callback validate form return bool,
   *  getFormValues: callback get form values return object,
   * }
   */
  const editFormRef = useRef(null);

  useEffect(() => {
    if (data && self?.id > 0) {
      const formData = { error: data.audit_error?.error?.org || {} };
      const { org = {} } = data;

      // Xử lí is_rejected: nếu có error -> is_rejected = true.
      let is_rejected =
        typeof org.is_rejected === 'boolean' ? org.is_rejected : '';
      if (Object.keys(formData.error).length > 0) {
        is_rejected = true;
      } else if (editType === OrgEditType.existedOrg) {
        // Case chỉnh sửa DN nếu k có trạng thái duyệt trước đó và k có lỗi => Đã được duyêt.
        if (typeof org.is_rejected !== 'boolean') {
          is_rejected = false;
        }
      }
      reset({ ...defaultValues, ...formData, is_rejected });

      // Check quyền sửa trước.
      if (!hasEditRole || isUnlink) {
        setDisableReviewInput(true);
      } else if (editType === OrgEditType.existedOrg) {
        // Case chỉnh sửa DN disable khi trạng thái chờ Duyệt.
        setDisableReviewInput(
          org.status_id === BlockOrgStatusId.wait_to_review
        );
      } else {
        // Chỉ disable case Từ chối duyệt + user có update thông tin.
        // Nếu từ chối duyệt mà user chưa update thì k vào form edit mà ở form view
        // khi đó useEffect này k chạy.
        const disableReviewRegion = is_rejected === true;
        setDisableReviewInput(disableReviewRegion);
      }
    }
  }, [data]);

  useEffect(() => {
    if (isClickEdit) setDisableReviewInput(false);
  }, [isClickEdit]);

  const renderEditForm = () => {
    if (editType === OrgEditType.newOrg) {
      return (
        <NewOrg
          data={data}
          ref={editFormRef}
          onDeleteFile={onDeleteFile}
          disableReviewInput={disableReviewInput}
          setDisabledSubmit={setDisabledSubmit}
        />
      );
    }

    if (editType === OrgEditType.existedOrg) {
      return (
        <CompareInfo
          data={data}
          ref={editFormRef}
          onDeleteFile={onDeleteFile}
          disableReviewInput={disableReviewInput}
          setDisabledSubmit={setDisabledSubmit}
          config={{
            newOrgKey: 'org',
            oldOrgKey: 'org_approved',
            diffKey: 'differences_approved',
            oldOrgTitle: 'Doanh nghiệp đang có',
            newOrgTitle: 'Thông tin điều chỉnh'
          }}
        />
      );
    }

    if (editType === OrgEditType.reSubmit) {
      return (
        <CompareInfo
          data={data}
          ref={editFormRef}
          onDeleteFile={onDeleteFile}
          disableReviewInput={disableReviewInput}
          setDisabledSubmit={setDisabledSubmit}
          config={{
            newOrgKey: 'org',
            oldOrgKey: 'org_old',
            diffKey: 'differences_old',
            oldOrgTitle: 'Thông tin cũ',
            newOrgTitle: 'Thông tin mới'
          }}
        />
      );
    }

    return null;
  };

  const validateReviewRegion = data => {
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

  const onChangeRejectError = (err, checked) => {
    const error = { ...selectedRejectErrors };
    if (checked) {
      error[err.id] = [err.is_other ? '' : err.name];
    } else {
      delete error[err.id];
    }
    setValue('error', error);
  };

  const validateReviewInfo = async () => {
    if (!editFormRef.current) {
      console.error('Không khởi tạo được ref edit form');
      return false;
    }

    if (!editFormRef.current.validateData) {
      console.error('Không nhận được "validateData" callback');
      return false;
    }

    // Trigger validate RHF trước.
    if (false === (await trigger())) {
      return false;
    }

    const data = getValues();

    const isReviewRegionValid = validateReviewRegion(data);
    const isEditFormValid = await editFormRef.current.validateData();
    return isReviewRegionValid && isEditFormValid;
  };

  const getFormValues = () => {
    if (!editFormRef.current) {
      console.error('Không khởi tạo được ref edit form');
      return;
    }

    if (!editFormRef.current.validateData) {
      console.error('Không nhận được "validateData" callback');
      return;
    }

    const data = getValues();
    // Convert data submit.
    const editFormData = editFormRef.current.getFormValues();
    return {
      org: {
        ...editFormData,
        error: { org: data.error },
        is_rejected: data.is_rejected
      }
    };
  };

  useImperativeHandle(ref, () => {
    return {
      validateData: validateReviewInfo,
      getFormValues
    };
  });

  const onReviewRadioChange = v => {
    setValue('is_rejected', v === 'true', { shouldValidate: true });
    setDisabledSubmit(false);
  };

  const onReReview = () => {
    if (!isUnlink) {
      setDisableReviewInput(false);
      setDisabledSubmit(false);
    }
  };

  return (
    <Stack spacing={2}>
      {renderEditForm()}

      <form id="review-info" onSubmit={e => e.preventDefault()}>
        <Stack direction="row">
          <Radio
            label={
              <Typography variant="h5" color="#000" sx={{ fontWeight: 700 }}>
                Duyệt thông tin doanh nghiệp
              </Typography>
            }
            value={watch('is_rejected')}
            onChange={onReviewRadioChange}
            options={OrgRejectStatuses}
            error={!!errors.is_rejected}
            errorMessage={errors.is_rejected?.message}
            formControlLabelSx={formControlLabelSx}
            disabled={disableReviewInput}
          />

          {showReviewTextLink && (
            <EditLink onClick={onReReview} isDisabled={isUnlink}>
              Duyệt lại
            </EditLink>
          )}
        </Stack>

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
                    disabled={disableReviewInput}
                    control={
                      <Checkbox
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
                      sx={inputConfig.sx}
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
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            {selectedOtherErrors[0]?.length || 0}/
                            {ReviewOrgOtherErrMaxLength}
                          </InputAdornment>
                        )
                      }}
                      disabled={disableReviewInput}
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
      </form>
    </Stack>
  );
});

EditOrgInfo.propsTypes = {
  data: PropTypes.object,
  rejectErrors: PropTypes.array
};

EditOrgInfo.defaultProps = {
  data: {},
  rejectErrors: []
};

EditOrgInfo.displayName = 'EditOrgInfo';

export default EditOrgInfo;
