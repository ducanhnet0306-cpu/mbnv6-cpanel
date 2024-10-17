import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField, Typography } from '@mui/material';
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

  const {
    control,
    reset,
    watch,
    setValue,
    getValues,
    trigger,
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
    validateData: trigger,
    getFormValues: getValues,
    checkDisabledSubmit: () => false
  }));

  return (
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

      <form onSubmit={e => e.preventDefault()}>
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
        </Stack>
      </form>
    </Stack>
  );
});

NewOrg.displayName = 'NewOrg';

export default NewOrg;
