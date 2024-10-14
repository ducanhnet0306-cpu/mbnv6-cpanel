import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton, Radio } from 'components/common';
import Asterisk from 'components/common/asterisk';
import { Fragment, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';
import { OrgRejectStatuses, ReviewOrgOtherErrMaxLength } from 'utils';
import CloseIcon from '@mui/icons-material/Close';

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

  border-color: ${props => (props.hightLight ? 'red' : '#ecedef')};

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

const Column = styled.div`
  width: 50%;
  max-width: 600px;
`;

const fieldNames = {
  tax_code: 'tax_code',
  name: 'name',
  org_size: 'org_size',
  industry_ids: 'industry_ids',
  address: 'address',
  site_url: 'site_url',
  about: 'about',
  logo: 'logo'
};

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

const ReSubmit = ({ data = {}, onSubmit, rejectErrors = [] }) => {
  const { jobConfig = {} } = useSelector(s => s.common);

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

  console.log(watch());
  console.log('errors :>> ', errors);

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];

  const newOrg = data.org || {};
  const differences = data.differences || {};
  const oldOrg = data.old_org || {};

  useEffect(() => {
    if (data) {
      const formValues = { ...newOrg };
      formValues.errors = data.audit_error?.error?.org || {};
      reset({ ...defaultValues, ...formValues });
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

  const renderTextInput = ({ name, label, required }) => (
    <Stack spacing={4} direction="row">
      <Column>
        <TextField
          name={name}
          label={
            <>
              {label}
              {required && <Asterisk />}
            </>
          }
          {...inputConfig}
          value={oldOrg[name]}
          disabled
        />
      </Column>

      <Column>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              {...inputConfig}
              error={!!errors[name] || isInputHightLight(name)}
              helperText={errors[name]?.message}
            />
          )}
        />
      </Column>
    </Stack>
  );

  const renderTextArea = ({ name, label, required }) => (
    <Stack spacing={4} direction="row">
      <Column>
        <TextField
          name={name}
          label={
            <>
              {label}
              {required && <Asterisk />}
            </>
          }
          {...inputConfig}
          value={oldOrg[name]}
          disabled
          multiline
          minRows={5}
        />
      </Column>

      <Column>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              {...inputConfig}
              error={!!errors[name] || isInputHightLight(name)}
              helperText={errors[name]?.message}
              multiline
              minRows={5}
            />
          )}
        />
      </Column>
    </Stack>
  );

  const renderSelect = ({ name, label, required, options = [] }) => (
    <Stack spacing={4} direction="row">
      <Column>
        <FormControl fullWidth {...inputConfig}>
          <InputLabel id={`label_${name}}`}>
            {label}
            {required && <Asterisk />}
          </InputLabel>
          <Select
            labelId={`label_${name}`}
            value={oldOrg[name]}
            label={
              <>
                {label}
                {required && <Asterisk />}
              </>
            }
            disabled
          >
            {options.map(option => (
              <MenuItem key={option.id} value={option.id}>
                {option.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Column>

      <Column>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <FormControl fullWidth {...inputConfig}>
              <InputLabel id={`label_${name}}`}>
                {label}
                {required && <Asterisk />}
              </InputLabel>
              <Select
                labelId={`label_${name}`}
                {...field}
                label={
                  <>
                    {label}
                    {required && <Asterisk />}
                  </>
                }
                error={!!errors[name] || isInputHightLight(name)}
              >
                {options.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </Select>

              {errors[name] && (
                <FormHelperText error>{errors[name].message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
      </Column>
    </Stack>
  );

  const renderMultiSelect = ({ name, label, required, options = [] }) => {
    const getValues = selectedIds =>
      options.filter(i => selectedIds.includes(i.id));

    const renderValue = selectedValues => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {getValues(selectedValues).map(value => (
          <Chip key={value.id} label={value.name} />
        ))}
      </Box>
    );

    return (
      <Stack spacing={4} direction="row">
        <Column>
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id={`label_${name}}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_${name}`}
              value={oldOrg[name]}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              disabled
              multiple
              renderValue={renderValue}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Column>

        <Column>
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <FormControl fullWidth {...inputConfig}>
                <InputLabel id={`label_${name}}`}>
                  {label}
                  {required && <Asterisk />}
                </InputLabel>
                <Select
                  labelId={`label_${name}`}
                  {...field}
                  label={
                    <>
                      {label}
                      {required && <Asterisk />}
                    </>
                  }
                  multiple
                  renderValue={renderValue}
                  error={!!errors[name] || isInputHightLight(name)}
                >
                  {options.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>

                {errors[name] && (
                  <FormHelperText error>{errors[name].message}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Column>
      </Stack>
    );
  };

  const renderLogo = ({ name, label }) => {
    return (
      <Stack spacing={4} direction="row">
        <Column>
          <Stack spacing={1}>
            <Typography
              sx={{ fontWeight: 700, fontSize: '13px' }}
              variant="subtitle2"
            >
              {label}
            </Typography>
            <LogoWrapper>
              <img alt="logo" src={oldOrg[name] || resources.icon.defaultOrg} />
            </LogoWrapper>
          </Stack>
        </Column>

        <Column>
          <Stack spacing={1}>
            <Typography
              sx={{ fontWeight: 700, fontSize: '13px' }}
              variant="subtitle2"
            >
              {label}
            </Typography>
            <LogoWrapper hightLight={isInputHightLight(name)}>
              <img alt="logo" src={watch(name) || resources.icon.defaultOrg} />

              {watch(name) && (
                <div
                  className="close-button"
                  onClick={() => setValue(name, '')}
                >
                  <CloseIcon />
                </div>
              )}
            </LogoWrapper>
          </Stack>
        </Column>
      </Stack>
    );
  };

  const isInputHightLight = name => differences[name] === true;

  return (
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

      <form onSubmit={handleSubmit(prepareSubmit)}>
        <Stack spacing={3}>
          {renderTextInput({
            name: fieldNames.tax_code,
            label: 'Mã số thuế doanh nghiệp',
            required: true
          })}

          {renderTextInput({
            name: fieldNames.name,
            label: 'Tên doanh nghiệp',
            required: true
          })}

          {renderSelect({
            name: fieldNames.org_size,
            label: 'Quy mô',
            required: true,
            options: jobConfig.org_sizes
          })}

          {renderMultiSelect({
            name: fieldNames.industry_ids,
            label: 'Lĩnh vực kinh doanh',
            required: true,
            options: jobConfig.org_industries
          })}

          {renderTextInput({
            name: fieldNames.address,
            label: 'Địa chỉ',
            required: true
          })}

          {renderTextInput({
            name: fieldNames.site_url,
            label: 'Website',
            required: false
          })}

          {renderTextArea({
            name: fieldNames.about,
            label: 'Mô tả thêm về doanh nghiệp của bạn',
            required: false
          })}

          {renderLogo({ name: fieldNames.logo, label: 'Logo' })}

          <Stack spacing={2} direction="row">
            <Stack spacing={4}></Stack>

            <Stack spacing={4}></Stack>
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

export default ReSubmit;
