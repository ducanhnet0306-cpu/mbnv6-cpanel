import ExistedOrg from './existed-org';
import NewOrg from './new-org';
import PropTypes from 'prop-types';
import ReSubmit from './re-submit';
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
import { Fragment, useEffect, useRef, useState } from 'react';
import { OrgRejectStatuses, ReviewOrgOtherErrMaxLength } from 'utils';
import { CustomButton, Radio } from 'components/common';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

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
  errors: {} // errors as object, dùng object vì tìm theo key dễ hơn. Cần convert sang mảng khi submit.
  // Ngược lại cần convert mảng sang object khi reset form.
};

/**
 * Chia ra 2 form, 1 form input thông tin DN, 1 form duyệt (Đồng ý, Từ chối duyệt).
 * Form input DN tùy trạng thái hiển thị khác nhau.
 * Form duyệt hiển thị giống nhau.
 */
const EditOrgInfo = props => {
  const { data = {}, rejectErrors = [], onSubmit } = props;

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const [loading, setLoading] = useState(false);
  const [disabledSubmit, setDisabledSubmit] = useState(false);

  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues,
    resolver: yupResolver(schema)
  });

  /** edit form ref: dùng để active child's func từ parent's func thông qua `useImperativeHandle` hook.
   * Hiện tại sử dụng object
   * {
   *  validateData: callback validate form return bool,
   *  getFormValues: callback get form values return object,
   *  checkDisabledSubmit: callback check disable submit button (hiện chỉ dùng case tồn tại DN) return bool.
   * }
   */
  const editFormRef = useRef(null);

  useEffect(() => {
    if (data) {
      const formData = { is_rejected: data.org.is_rejected };
      formData.errors = data.audit_error?.error?.org || {};
      reset({ ...defaultValues, ...formData });
    }
  }, [data]);

  const renderEditForm = () => {
    const isNewOrg =
      (!data.org_approved || Object.keys(data.org_approved).length === 0) &&
      (!data.old_org || Object.keys(data.old_org) === 0);
    if (isNewOrg) {
      return <NewOrg data={data} ref={editFormRef} />;
    }

    const isChangeExistedOrg = data.org_approved && data.org_approved.id > 0;
    if (isChangeExistedOrg) {
      return (
        <ExistedOrg
          data={data}
          ref={editFormRef}
          onValuesChanged={onValuesChanged}
        />
      );
    }

    const isReSubmit = data.org && data.old_org;
    if (isReSubmit) {
      return <ReSubmit data={data} ref={editFormRef} />;
    }

    return null;
  };

  /** form value change cần check disable submit. Hiện tại chỉ check disable với case đã tồn tại DN. */
  const onValuesChanged = () => {
    if (editFormRef.current?.checkDisabledSubmit) {
      setDisabledSubmit(editFormRef.current.checkDisabledSubmit());
    } else {
      setDisabledSubmit(false);
    }
  };

  const validateInput = data => {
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

  const onChangeRejectError = (err, checked) => {
    const errors = { ...selectedRejectErrors };
    if (checked) {
      errors[err.id] = { ...err };
    } else {
      delete errors[err.id];
    }
    setValue('errors', errors);
  };

  const validateReviewInfo = async data => {
    const isInputValid = validateInput(data);
    const isEditFormValid = await editFormRef.current.validateData();
    return isInputValid && isEditFormValid;
  };

  const onSubmitReviewInfo = async data => {
    console.log('onSubmitReviewInfo data :>> ', data);

    if (!editFormRef.current) {
      console.error('Không khởi tạo được ref edit form');
      return;
    }

    if (!editFormRef.current.validateData) {
      console.error('Không nhận được "validateData" callback');
      return;
    }

    setLoading(true);

    if (await validateReviewInfo(data)) {
      const submitErrors = Object.entries(data.errors).map(
        ([key, value]) => value
      );
      const formData = editFormRef.current.getFormValues();
      const submitData = { ...formData, ...data, errors: submitErrors };
      await onSubmit(submitData);
    }

    setLoading(false);
  };

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];

  return (
    <Stack spacing={2}>
      {renderEditForm()}

      <form id="review-info" onSubmit={handleSubmit(onSubmitReviewInfo)}>
        <Stack spacing={2}>
          <div>
            <Radio
              label={
                <Typography variant="h5" color="#000" sx={{ fontWeight: 700 }}>
                  Duyệt thông tin doanh nghiệp
                </Typography>
              }
              value={watch('is_rejected')}
              onChange={v =>
                setValue('is_rejected', v === 'true', { shouldValidate: true })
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
                          checked={selectedRejectErrors.hasOwnProperty(err.id)}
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
                        sx={{ ...inputConfig.sx, marginLeft: 3 }}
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

          <CustomButton
            content="Cập nhật"
            type="submit"
            loading={loading}
            disabled={disabledSubmit}
          />
        </Stack>
      </form>
    </Stack>
  );
};

EditOrgInfo.propsTypes = {
  data: PropTypes.object,
  onSubmit: PropTypes.func,
  rejectErrors: PropTypes.array
};

EditOrgInfo.defaultProps = {
  data: {},
  onSubmit: () => void 0,
  rejectErrors: []
};

export default EditOrgInfo;
