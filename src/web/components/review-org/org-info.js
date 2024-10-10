import { yupResolver } from '@hookform/resolvers/yup';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton, Radio, SelectFilter, Textarea } from 'components/common';
import Asterisk from 'components/common/asterisk';
import { Box } from 'components/layout/common';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';

const rejectStatuses = [
  { label: 'Được duyệt', value: 'false' }, // cờ is_rejected nên value ngược với title.
  { label: 'Không duyệt', value: 'true' }
];

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

const schema = yup
  .object({
    tax_code: yup.string().required('Thiếu thông tin Mã số thuế doanh nghiệp'),
    name: yup.string().required('Thiếu thông tin Tên doanh nghiệp'),
    org_size: yup.number().moreThan(0, 'Thiếu thông tin Quy mô'),
    industry_ids: yup.array().required('Thiếu thông tin Lĩnh vực kinh doanh'),
    address: yup.string().required('Thiếu thông tin Địa chỉ')
  })
  .required();

const defaultValues = {
  tax_code: '',
  name: '',
  org_size: '',
  industry_ids: [],
  address: '',
  website: '',
  about: '',
  is_rejected: '',
  errors: {} // errors as object, dùng object vì tìm theo key dễ hơn. Cần convert sang mảng khi submit.
  // Ngược lại cần convert mảng sang object khi reset form.
};

/** Id mã lỗi `Khác` của Info.  */
const InfoOtherError = 2;

const EditOrgInfo = ({ data, onSubmit, reviewErrors }) => {
  const { jobConfig } = useSelector(s => s.common);

  const [loading, setLoading] = useState(false);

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
  } = useForm({
    mode: 'onBlur',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const is_rejected = watch('is_rejected');
  const selectedReviewErrors = watch('errors');
  const selectedOtherError = selectedReviewErrors[InfoOtherError];

  console.log('errors :>> ', errors);

  useEffect(() => {
    const formData = { ...data };
    // Convert error từ array sang object để dễ xử lí.
    formData.errors = data.errors.reduce((prev, current) => {
      prev[current.id] = current;
      return prev;
    }, {});
    reset({ ...defaultValues, ...formData });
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

  const prepareSubmit = async data => {
    setLoading(true);

    if (validateData(data)) {
      // Chỉ convert error từ object sang array sau khi validate.
      const submitErrors = Object.entries(data.errors).map(
        ([key, value]) => value
      );
      const submitData = { ...data, errors: submitErrors };
      await onSubmit(submitData);
    }

    setLoading(false);
  };

  const onChangeRejectError = (id, checked) => {
    const errors = { ...selectedReviewErrors };
    if (checked) {
      errors[id] = { id };
    } else {
      delete errors[id];
    }
    setValue('errors', errors);
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Thông tin doanh nghiệp</Typography>

      <form onSubmit={handleSubmit(prepareSubmit)}>
        <Stack spacing={2} sx={{ width: '100%', maxWidth: '600px' }}>
          <Controller
            name="tax_code"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={
                  <>
                    Mã số thuế doanh nghiệp
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.tax_code}
                helperText={errors.tax_code?.message}
              />
            )}
          />

          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={
                  <>
                    Tên doanh nghiệp
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />

          <SelectFilter
            label="Quy mô"
            value={watch('org_size')}
            onChange={v => setValue('org_size', v)}
            dataSource={jobConfig.org_sizes || []}
            attribute={{ label: 'name', value: 'id' }}
            {...inputConfig}
            error={!!errors.org_size}
            errorMessage={errors.org_size?.message}
            required
          />

          <SelectFilter
            label="Lĩnh vực kinh doanh"
            value={watch('industry_ids')}
            onChange={v => setValue('industry_ids', v)}
            dataSource={jobConfig.org_industries || []}
            attribute={{ label: 'name', value: 'id' }}
            {...inputConfig}
            multiple
            required
            error={!!errors.industry_ids}
            errorMessage={errors.industry_ids?.message}
          />

          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={
                  <>
                    Địa chỉ
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.address}
                helperText={errors.address?.message}
              />
            )}
          />

          <Controller
            name="website"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Website" {...inputConfig} />
            )}
          />

          <Controller
            name="about"
            control={control}
            render={({ field }) => (
              <Textarea
                {...field}
                label="Mô tả về doanh nghiệp"
                width={inputConfig.sx.maxWidth}
              />
            )}
          />

          <div>
            <Radio
              label={
                <Typography variant="h5" color="#000">
                  Duyệt thông tin doanh nghiệp
                </Typography>
              }
              value={watch('is_rejected')}
              onChange={v => setValue('is_rejected', v === 'true')}
              options={rejectStatuses}
            />

            {is_rejected && (
              <FormGroup sx={{ marginLeft: 2.5 }}>
                {reviewErrors.map(err => (
                  <>
                    <FormControlLabel
                      key={err.id}
                      control={
                        <Checkbox
                          checked={selectedReviewErrors.hasOwnProperty(err.id)}
                          onChange={e =>
                            onChangeRejectError(err.id, e.target.checked)
                          }
                        />
                      }
                      label={err.name}
                    />

                    {/* Lỗi vi phạm Khác cần input field chi tiết. */}
                    {err.id === InfoOtherError && selectedOtherError && (
                      <TextField
                        label="Nhập lỗi vi phạm"
                        {...inputConfig}
                        value={selectedOtherError.message || ''}
                        onChange={e =>
                          setValue('errors', {
                            ...selectedReviewErrors,
                            [selectedOtherError.id]: {
                              id: selectedOtherError.id,
                              message: e.target.value
                            }
                          })
                        }
                        error={!!errors.other_message}
                        helperText={errors.other_message?.message}
                      />
                    )}
                  </>
                ))}
                {errors.is_rejected && (
                  <FormHelperText error>
                    {errors.is_rejected.message}
                  </FormHelperText>
                )}
              </FormGroup>
            )}
          </div>

          <CustomButton type="submit" content="Tạo mới" loading={loading} />
        </Stack>
      </form>
    </Stack>
  );
};

const OrgInfo = ({ reviewErrors = [], data, onSubmit }) => {
  const isEdit = data.is_rejected === null || data.is_rejected === undefined;

  return (
    <Box fullWidth>
      {isEdit ? (
        <EditOrgInfo
          data={data}
          onSubmit={onSubmit}
          reviewErrors={reviewErrors}
        />
      ) : null}
    </Box>
  );
};

export default OrgInfo;
