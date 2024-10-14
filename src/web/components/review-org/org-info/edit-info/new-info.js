import { yupResolver } from '@hookform/resolvers/yup';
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
import { CustomButton, Radio, SelectFilter, Textarea } from 'components/common';
import Asterisk from 'components/common/asterisk';
import { Fragment, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';
import CloseIcon from '@mui/icons-material/Close';
import { OrgRejectStatuses, ReviewOrgOtherErrMaxLength } from 'utils';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

// sx checkbox/radio.
const formControlLabelSx = {
  width: 'fit-content'
};

const LogoWrapper = styled.div`
  border: solid 1px #ecedef;
  border-radius: 8px;
  position: relative;
  width: 108px;
  height: 108px;
  padding: 8px;

  img {
    width: 100%;
    border-radius: 2px;
  }

  .close-button {
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;

    width: 24px;
    height: 24px;
    background-color: #fff;
    position: absolute;
    top: 2px;
    right: 2px;
    border-radius: 50%;
  }
`;

const schema = yup
  .object({
    tax_code: yup.string().required('Thiếu thông tin Mã số thuế doanh nghiệp'),
    name: yup.string().required('Thiếu thông tin Tên doanh nghiệp'),
    org_size: yup.number().typeError('Thiếu thông tin Quy mô'),
    industry_ids: yup.array().min(1, 'Thiếu thông tin Lĩnh vực kinh doanh'),
    address: yup.string().required('Thiếu thông tin Địa chỉ'),
    is_rejected: yup.bool().typeError('Thiếu thông tin Duyệt')
  })
  .required();

const defaultValues = {
  tax_code: '',
  name: '',
  org_size: '',
  industry_ids: [],
  address: '',
  site_url: '',
  about: '',
  is_rejected: '',
  logo: '',
  errors: {} // errors as object, dùng object vì tìm theo key dễ hơn. Cần convert sang mảng khi submit.
  // Ngược lại cần convert mảng sang object khi reset form.
};

const NewInfo = ({ data = {}, onSubmit, rejectErrors = [] }) => {
  const { jobConfig } = useSelector(s => s.common);

  const [loading, setLoading] = useState(false);

  const {
    control,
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

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];
  const logo = watch('logo');

  useEffect(() => {
    if (data) {
      const formData = { ...data.org };
      formData.errors = data.audit_error?.error?.org || {};
      reset({ ...defaultValues, ...formData });
    }
  }, [data]);

  const validateData = data => {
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
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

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
            name="site_url"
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

          <Stack spacing={1}>
            <Typography
              sx={{ fontWeight: 700, fontSize: '13px' }}
              variant="subtitle2"
            >
              Logo
            </Typography>
            <LogoWrapper>
              <img alt="logo" src={logo || resources.icon.defaultOrg} />
              {logo && (
                <div
                  className="close-button"
                  onClick={() => setValue('logo', '')}
                >
                  <CloseIcon />
                </div>
              )}
            </LogoWrapper>
          </Stack>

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

          <CustomButton type="submit" content="Cập nhật" loading={loading} />
        </Stack>
      </form>
    </Stack>
  );
};

export default NewInfo;
