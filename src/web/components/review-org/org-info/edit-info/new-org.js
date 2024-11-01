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
import { SelectFilter, Textarea } from 'components/common';
import Asterisk from 'components/common/asterisk';
import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';
import CloseIcon from '@mui/icons-material/Close';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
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

const NewOrg = forwardRef((props, ref) => {
  const { data = {} } = props;

  const { jobConfig = {} } = useSelector(s => s.common);
  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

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

  const logo = watch('logo');

  useEffect(() => {
    if (data) {
      reset({ ...defaultValues, ...data.org });
    }
  }, [data]);

  useImperativeHandle(ref, () => ({
    validateData: () => trigger(undefined, { shouldFocus: true }),
    getFormValues: getValues,
    checkDisabledSubmit: () => false
  }));

  const onSubmit = data => {
    // Không làm gì cả vì handle submit ở parent component.
    // Phải giữ lại onSubmit vì handle trigger focus input khi có lỗi.
  };

  const renderIndustries = () => {
    const options = jobConfig.org_industries || [];
    const getDisplayValues = selectedValues =>
      options.filter(i => selectedValues.includes(i.id));

    return (
      <Controller
        name="industry_ids"
        control={control}
        render={({ field: { ref, ...restField } }) => (
          <FormControl fullWidth {...inputConfig}>
            <InputLabel id="label_industry_ids">
              Lĩnh vực kinh doanh
              <Asterisk />
            </InputLabel>

            <Select
              {...restField}
              inputRef={ref}
              labelId="label_industry_ids"
              label={
                <>
                  Lĩnh vực kinh doanh
                  <Asterisk />
                </>
              }
              error={!!errors.industry_ids}
              multiple
              renderValue={selectedValues => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {getDisplayValues(selectedValues).map(value => (
                    <Chip key={value.id} label={value.name} />
                  ))}
                </Box>
              )}
              disabled={!hasEditRole}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>

            {errors.industry_ids && (
              <FormHelperText error>
                {errors.industry_ids.message}
              </FormHelperText>
            )}
          </FormControl>
        )}
      />
    );
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} sx={{ width: '100%', maxWidth: '600px' }}>
          <Controller
            name="tax_code"
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label={
                  <>
                    Mã số thuế doanh nghiệp
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.tax_code}
                helperText={errors.tax_code?.message}
                disabled={!hasEditRole}
              />
            )}
          />

          <Controller
            name="name"
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label={
                  <>
                    Tên doanh nghiệp
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.name}
                helperText={errors.name?.message}
                disabled={!hasEditRole}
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
            disabled={!hasEditRole}
          />

          {renderIndustries()}

          <Controller
            name="address"
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label={
                  <>
                    Địa chỉ
                    <Asterisk />
                  </>
                }
                {...inputConfig}
                error={!!errors.address}
                helperText={errors.address?.message}
                disabled={!hasEditRole}
              />
            )}
          />

          <Controller
            name="site_url"
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <TextField
                {...restField}
                inputRef={ref}
                label="Website"
                {...inputConfig}
                disabled={!hasEditRole}
              />
            )}
          />

          <Controller
            name="about"
            control={control}
            render={({ field: { ref, ...restField } }) => (
              <Textarea
                {...restField}
                inputRef={ref}
                label="Mô tả về doanh nghiệp"
                width={inputConfig.sx.maxWidth}
                sx={{ maxWidth: '100%' }}
                disabled={!hasEditRole}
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
              {logo && hasEditRole && (
                <div
                  className="close-button"
                  onClick={() => setValue('logo', '')}
                >
                  <CloseIcon />
                </div>
              )}
            </LogoWrapper>
          </Stack>

          <button type="submit" hidden>
            hidden submit button
          </button>
        </Stack>
      </form>
    </Stack>
  );
});

NewOrg.displayName = 'NewOrg';

export default NewOrg;
