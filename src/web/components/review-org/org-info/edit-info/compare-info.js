import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Chip,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import Asterisk from 'components/common/asterisk';
import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';
import { UploadLogo } from 'components/review-org/upload-logo';
import { ReviewOrgAboutMaxLength } from 'utils';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

const OldLogoWrapper = styled.div`
  width: 108px;
  height: 108px;
  padding: 8px;
  border: solid 1px #ecedef;
  border-radius: 8px;

  img {
    width: 100%;
    height: 100%;
  }
`;

const LogoWrapper = styled.div`
  .hight-light {
    border-color: red !important;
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
    address: yup.string().required('Thiếu thông tin Địa chỉ')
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
  logo: ''
};

const CompareInfo = forwardRef((props, ref) => {
  const {
    data = {},
    onDeleteFile,
    config,
    disableReviewInput,
    setDisabledSubmit
  } = props;

  const { newOrgKey, newOrgTitle, diffKey, oldOrgKey, oldOrgTitle } = config;
  const newOrg = data[newOrgKey] || {};
  const differences = data[diffKey] || {};
  const oldOrg = data[oldOrgKey] || {};

  const { jobConfig = {} } = useSelector(s => s.common);

  const {
    control,
    reset,
    watch,
    setValue,
    getValues,
    trigger,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues,
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    if (data) {
      reset({ ...defaultValues, ...newOrg });
    }
  }, [data]);

  const renderTextInput = ({ name, label, required }) => {
    const isHightLight = isInputHightLight(name);
    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <Stack spacing={4} direction="row">
        <Column>
          <TextField
            label={
              <>
                {label}
                {required && <Asterisk />}
              </>
            }
            {...inputConfig}
            value={oldOrg[name] || ''}
            disabled
          />
        </Column>

        <Column>
          <Controller
            control={control}
            name={name}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label={
                  <>
                    {label}
                    {required && <Asterisk />}
                  </>
                }
                size={inputConfig.size}
                sx={sx}
                error={!!errors[name] || isHightLight}
                helperText={errors[name]?.message}
                disabled={disableReviewInput}
              />
            )}
          />
        </Column>
      </Stack>
    );
  };

  const renderTextArea = ({ name, label, required }) => {
    const isHightLight = isInputHightLight(name);
    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <Stack spacing={4} direction="row">
        <Column>
          <TextField
            label={
              <>
                {label} ({oldOrg[name]?.length || 0} / {ReviewOrgAboutMaxLength}
                ){required && <Asterisk />}
              </>
            }
            {...inputConfig}
            value={oldOrg[name] || ''}
            disabled
            multiline
            minRows={5}
            inputProps={{
              maxLength: ReviewOrgAboutMaxLength
            }}
          />
        </Column>

        <Column>
          <Controller
            name={name}
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label={
                  <>
                    {label} ({restField.value.length} /{' '}
                    {ReviewOrgAboutMaxLength}){required && <Asterisk />}
                  </>
                }
                size={inputConfig.size}
                sx={sx}
                error={!!errors[name] || isHightLight}
                helperText={errors[name]?.message}
                multiline
                minRows={5}
                disabled={disableReviewInput}
                inputProps={{
                  maxLength: ReviewOrgAboutMaxLength
                }}
              />
            )}
          />
        </Column>
      </Stack>
    );
  };

  const renderSelect = ({ name, label, required, options = [] }) => {
    const isHightLight = isInputHightLight(name);
    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <Stack spacing={4} direction="row">
        <Column>
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id={`label_old_${name}}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_old_${name}`}
              value={oldOrg[name] || ''}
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
            render={({ field: { ref, ...restField } }) => (
              <FormControl
                fullWidth
                size={inputConfig.size}
                sx={sx}
                disabled={disableReviewInput}
                error={!!errors[name] || isHightLight}
              >
                <InputLabel id={`label_${name}}`}>
                  {label}
                  {required && <Asterisk />}
                </InputLabel>
                <Select
                  labelId={`label_${name}`}
                  {...restField}
                  inputRef={ref}
                  label={
                    <>
                      {label}
                      {required && <Asterisk />}
                    </>
                  }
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

    const isHightLight = isInputHightLight(name);
    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <Stack spacing={4} direction="row">
        <Column>
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id={`label_old_${name}}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_old_${name}`}
              value={oldOrg[name] || []}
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
            render={({ field: { ref, ...restField } }) => (
              <FormControl
                fullWidth
                size={inputConfig.size}
                sx={sx}
                disabled={disableReviewInput}
                error={!!errors[name] || isHightLight}
              >
                <InputLabel id={`label_${name}}`}>
                  {label}
                  {required && <Asterisk />}
                </InputLabel>
                <Select
                  labelId={`label_${name}`}
                  {...restField}
                  inputRef={ref}
                  label={
                    <>
                      {label}
                      {required && <Asterisk />}
                    </>
                  }
                  multiple
                  renderValue={renderValue}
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
            <OldLogoWrapper>
              <img alt="logo" src={oldOrg[name] || resources.icon.defaultOrg} />
            </OldLogoWrapper>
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

            <LogoWrapper>
              <UploadLogo
                logo={watch(name)}
                onUploadStart={() => setDisabledSubmit(true)}
                onUploadDone={onUploadDone}
                onUploadFailure={() => setDisabledSubmit(false)}
                onRemove={onRemove}
                disabled={disableReviewInput}
                className={isInputHightLight(name) ? 'hight-light' : ''}
              />
            </LogoWrapper>
          </Stack>
        </Column>
      </Stack>
    );
  };

  const isInputHightLight = name => differences[name] === true;

  useImperativeHandle(ref, () => ({
    validateData: () => trigger(undefined, { shouldFocus: true }),
    getFormValues: getValues
  }));

  const onUploadDone = newLogo => {
    setValue('logo', newLogo);
    if (newOrg.logo) {
      onDeleteFile(newOrg.logo);
    }
    setDisabledSubmit(false);
  };

  const onRemove = removedFile => {
    setValue('logo', '');
    if (removedFile.url || removedFile.id) {
      onDeleteFile(removedFile);
    }
  };

  const onSubmit = data => {
    // Không làm gì cả vì handle submit ở parent component.
    // Phải giữ lại onSubmit vì handle trigger focus input khi có lỗi.
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        <Stack spacing={4} direction="row">
          <Column>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {oldOrgTitle}
            </Typography>
          </Column>

          <Column>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {newOrgTitle}
            </Typography>
          </Column>
        </Stack>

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

        <button type="submit" hidden>
          hidden submit button
        </button>
      </Stack>
    </form>
  );
});

CompareInfo.displayName = 'CompareInfo';

export default CompareInfo;
