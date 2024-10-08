import { yupResolver } from '@hookform/resolvers/yup';
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { parse } from 'date-fns';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { bannedDomainServices } from 'services';
import { apiHelper, parseHashLocation } from 'utils';
import * as yup from 'yup';

const defaultSpacing = 2;
const inputConfig = {
  sx: { width: '100%', background: 'white' },
  size: 'small'
};

const defaultValues = {
  domain: '',
  reason: 0
};

const reasons = [
  { id: 1, name: 'Email cá nhân' },
  { id: 2, name: 'Email spam' }
];

const schema = yup
  .object({
    domain: yup.string().required('Thiếu thông tin Tên miền'),
    reason: yup.number().moreThan(0, 'Thiếu thông tin Lý do cấm')
  })
  .required();

const BannedDomain = ({ isAdd }) => {
  const pageTitle = isAdd ? 'Thêm mới' : 'Chỉnh sửa';

  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAdd) {
      const hash = parseHashLocation(location.hash);
      if (hash.id > 0) {
        getBannedDomain(hash.id);
      }
    }
  }, []);

  const getBannedDomain = async id => {
    const { response, success } = await apiHelper(
      bannedDomainServices.getById,
      { id }
    );
    if (success && response) {
      console.log('response :>> ', response);
      reset({ ...defaultValues, ...response });
    }
  };

  const onSubmit = async data => {
    const service = isAdd
      ? bannedDomainServices.add
      : bannedDomainServices.edit;
    const { success } = await apiHelper(service, data, {
      toastIfSuccess: true
    });
    if (success) {
      if (isAdd) {
        reset({ ...defaultValues });
      } else {
        const id = getValues('id');
        getBannedDomain(id);
      }
    }
  };

  const disabledSubmit = !isDirty || loading;

  return (
    <>
      <Head>
        <title>Danh sách tên miền bị cấm | {pageTitle}</title>
      </Head>

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                uri: '/review-orgs/banned-domains ',
                label: 'Danh sách tên miền bị cấm'
              },
              { label: pageTitle }
            ]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <Controller
              name="domain"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  {...inputConfig}
                  label="Tên miền"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <FormControl fullWidth>
              <InputLabel id="reason_label">Lý do cấm</InputLabel>
              <Controller
                name="reason"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="reason_label"
                    label="Lý do cấm"
                    {...inputConfig}
                    error={!!errors.name}
                  >
                    {reasons.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
              {errors.reason && (
                <FormHelperText error>{errors.reason.message}</FormHelperText>
              )}
            </FormControl>

            <Stack
              spacing={defaultSpacing}
              direction="row"
              sx={{ marginTop: 2 }}
              alignItems="center"
              justifyContent="space-between"
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={() => router.back()}
              />

              <CustomButton
                content={pageTitle}
                type="submit"
                loading={loading}
                disabled={disabledSubmit}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default BannedDomain;
