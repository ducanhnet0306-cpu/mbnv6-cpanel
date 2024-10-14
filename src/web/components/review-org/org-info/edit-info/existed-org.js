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
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';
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

  > .checkbox {
    position: absolute;
    top: 0;
    right: 2px;
    background-color: #fff;
    padding: 4px;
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

const ExistedOrg = ({ data = {}, onSubmit, rejectErrors = [] }) => {
  const { jobConfig = {} } = useSelector(s => s.common);

  const [loading, setLoading] = useState(false);

  // Object 'name' được check (trái-phải), có dạng { [input_name]: bool }.
  const [leftCheckeds, setLeftCheckeds] = useState({});
  const [rightCheckeds, setRightCheckeds] = useState({});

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

  console.log(watch());

  const otherErrorId = rejectErrors.find(i => i.is_other);

  const is_rejected = watch('is_rejected');
  const selectedRejectErrors = watch('errors');
  const selectedOtherError = selectedRejectErrors[otherErrorId?.id];

  const existedOrg = data.org_approved || {};
  const newOrg = data.org || {};
  const differences = data.differences || {};

  useEffect(() => {
    if (data) {
      const formValues = {};
      formValues.errors = data.audit_error?.error?.org || {};
      // Xử lí case giá trị giống nhau (org cũ, mới) thì set giá trị vào form.
      for (const key in fieldNames) {
        if (!differences[fieldNames[key]]) {
          formValues[key] = existedOrg[key] || '';
        }
      }

      reset({ ...defaultValues, ...formValues });
      setLeftCheckeds({});
      setRightCheckeds({});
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

  const onSelectLeft = (e, name) => {
    const { checked } = e.target;
    toggleLeftSide(checked, name);

    if (checked) {
      setValue(name, existedOrg[name]);
      toggleRightSide(false, name);
    } else {
      setValue(name, '');
    }
  };

  const toggleLeftSide = (checked, name) => {
    setLeftCheckeds({ ...leftCheckeds, [name]: checked });
  };

  const isLeftChecked = name => leftCheckeds[name] === true;

  const onSelectRight = (e, name) => {
    const { checked } = e.target;
    toggleRightSide(checked, name);

    if (checked) {
      setValue(name, newOrg[name]);
      toggleLeftSide(false, name);
    } else {
      setValue(name, '');
    }
  };

  const toggleRightSide = (checked, name) => {
    setRightCheckeds({ ...rightCheckeds, [name]: checked });
  };

  const isRightChecked = name => rightCheckeds[name] === true;

  /** Disable input khi khác nhau và chưa chọn checkbox. */
  const checkIsDisabled = (name, isSelected) =>
    differences[name] === true ? !isSelected : false;

  const renderTextInput = ({
    originData,
    name,
    label,
    required,
    isSelected,
    onSelect
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);

    return (
      <TextField
        name={name}
        label={
          <>
            {label}
            {required && <Asterisk />}
          </>
        }
        {...inputConfig}
        error={!!errors[name] || isSelected}
        helperText={errors[name]?.message}
        value={value}
        onChange={e => setValue(name, e.target.value)}
        InputProps={{
          endAdornment: (
            <>
              {isDifferent && (
                <InputAdornment position="end">
                  <Checkbox
                    checked={isSelected}
                    onChange={e => onSelect(e, name)}
                  />
                </InputAdornment>
              )}
            </>
          )
        }}
        disabled={checkIsDisabled(name, isSelected)}
      />
    );
  };

  const renderTextArea = ({
    originData,
    name,
    label,
    required,
    isSelected,
    onSelect
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);

    return (
      <TextField
        multiline
        name={name}
        label={
          <>
            {label}
            {required && <Asterisk />}
          </>
        }
        {...inputConfig}
        error={!!errors[name] || isSelected}
        helperText={errors[name]?.message}
        value={value}
        onChange={e => setValue(name, e.target.value)}
        InputProps={{
          endAdornment: (
            <>
              {isDifferent && (
                <InputAdornment position="end">
                  <Checkbox
                    checked={isSelected}
                    onChange={e => onSelect(e, name)}
                  />
                </InputAdornment>
              )}
            </>
          )
        }}
        disabled={checkIsDisabled(name, isSelected)}
        minRows={5}
      />
    );
  };

  const renderSelect = ({
    originData,
    name,
    label,
    required,
    options = [],
    isSelected,
    onSelect
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);

    return (
      <div>
        <div style={{ position: 'relative' }}>
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id={`label_${name}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_${name}`}
              value={value}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              onChange={e => setValue(name, e.target.value)}
              disabled={checkIsDisabled(name, isSelected)}
              error={!!errors[name] || isSelected}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {isDifferent && (
            <Checkbox
              sx={{
                position: 'absolute',
                top: '50%',
                right: '16px',
                transform: 'translateY(-50%)'
              }}
              checked={isSelected}
              onChange={e => onSelect(e, name)}
            />
          )}
        </div>

        {errors[name] && (
          <FormHelperText error>{errors[name].message}</FormHelperText>
        )}
      </div>
    );
  };

  const renderMultiSelect = ({
    originData,
    name,
    label,
    required,
    options = [],
    isSelected,
    onSelect
  }) => {
    const isDifferent = differences[name] === true;

    const selectedValues =
      (isDifferent
        ? isSelected
          ? watch(name)
          : originData[name]
        : watch(name)) || [];
    const displayValues = options.filter(i => selectedValues.includes(i.id));

    return (
      <div>
        <div style={{ position: 'relative' }}>
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id={`label_${name}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_${name}`}
              value={selectedValues}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              onChange={e => setValue(name, e.target.value)}
              disabled={checkIsDisabled(name, isSelected)}
              error={!!errors[name] || isSelected}
              multiple
              renderValue={() => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {displayValues.map(value => (
                    <Chip key={value.id} label={value.name} />
                  ))}
                </Box>
              )}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {isDifferent && (
            <Checkbox
              sx={{
                position: 'absolute',
                top: '50%',
                right: '16px',
                transform: 'translateY(-50%)'
              }}
              checked={isSelected}
              onChange={e => onSelect(e, name)}
            />
          )}
        </div>

        {errors[name] && (
          <FormHelperText error>{errors[name].message}</FormHelperText>
        )}
      </div>
    );
  };

  const renderLogo = ({ originData, name, isSelected, onSelect }) => {
    const isDifferent = differences[name] === true;
    const value =
      (isDifferent
        ? isSelected
          ? watch(name)
          : originData[name]
        : watch(name)) || resources.icon.defaultOrg;

    return (
      <Stack spacing={1}>
        <Typography
          sx={{ fontWeight: 700, fontSize: '13px' }}
          variant="subtitle2"
        >
          Logo
        </Typography>
        <LogoWrapper>
          <img alt="logo" src={value} />

          {isDifferent && (
            <Checkbox
              className="checkbox"
              checked={isSelected}
              onChange={e => onSelect(e, name)}
            />
          )}
        </LogoWrapper>
      </Stack>
    );
  };

  // Disable submit button khi có field chưa được chọn.
  const formValues = watch();
  const disabledSubmit = () => {
    for (const key in fieldNames) {
      if (!formValues[fieldNames[key]]) {
        return true;
      }
    }
    return false;
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

      <form onSubmit={handleSubmit(prepareSubmit)}>
        <Stack spacing={3}>
          <Stack spacing={4} direction="row">
            <Column>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Doanh nghiệp đã có
              </Typography>
            </Column>

            <Column>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Doanh nghiệp trùng lặp
              </Typography>
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.tax_code,
                label: 'Mã số thuế doanh nghiệp',
                required: true,
                isSelected: isLeftChecked(fieldNames.tax_code),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.tax_code,
                label: 'Mã số thuế doanh nghiệp',
                required: true,
                isSelected: isRightChecked(fieldNames.tax_code),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.name,
                label: 'Tên doanh nghiệp',
                required: true,
                isSelected: isLeftChecked(fieldNames.name),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.name,
                label: 'Tên doanh nghiệp',
                required: true,
                isSelected: isRightChecked(fieldNames.name),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderSelect({
                originData: existedOrg,
                name: fieldNames.org_size,
                label: 'Quy mô',
                required: true,
                options: jobConfig.org_sizes,
                isSelected: isLeftChecked(fieldNames.org_size),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderSelect({
                originData: newOrg,
                name: fieldNames.org_size,
                label: 'Quy mô',
                required: true,
                options: jobConfig.org_sizes,
                isSelected: isRightChecked(fieldNames.org_size),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderMultiSelect({
                originData: existedOrg,
                name: fieldNames.industry_ids,
                label: 'Lĩnh vực kinh doanh',
                required: true,
                options: jobConfig.org_industries,
                isSelected: isLeftChecked(fieldNames.industry_ids),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderMultiSelect({
                originData: newOrg,
                name: fieldNames.industry_ids,
                label: 'Lĩnh vực kinh doanh',
                required: true,
                options: jobConfig.org_industries,
                isSelected: isRightChecked(fieldNames.industry_ids),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.address,
                label: 'Địa chỉ',
                required: true,
                isSelected: isLeftChecked(fieldNames.address),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.address,
                label: 'Địa chỉ',
                required: true,
                isSelected: isRightChecked(fieldNames.address),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.site_url,
                label: 'Website',
                required: false,
                isSelected: isLeftChecked(fieldNames.site_url),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.site_url,
                label: 'Website',
                required: false,
                isSelected: isRightChecked(fieldNames.site_url),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextArea({
                originData: existedOrg,
                name: fieldNames.about,
                label: 'Mô tả về doanh nghiệp',
                required: false,
                isSelected: isLeftChecked(fieldNames.about),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextArea({
                originData: newOrg,
                name: fieldNames.about,
                label: 'Mô tả về doanh nghiệp',
                required: false,
                isSelected: isRightChecked(fieldNames.about),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderLogo({
                originData: existedOrg,
                name: fieldNames.logo,
                isSelected: isLeftChecked(fieldNames.logo),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderLogo({
                originData: newOrg,
                name: fieldNames.logo,
                isSelected: isRightChecked(fieldNames.logo),
                onSelect: onSelectRight
              })}
            </Column>
          </Stack>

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

          <CustomButton
            type="submit"
            content="Cập nhật"
            loading={loading}
            disabled={disabledSubmit()}
          />
        </Stack>
      </form>
    </Stack>
  );
};

export default ExistedOrg;
