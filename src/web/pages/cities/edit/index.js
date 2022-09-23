import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Divider,
  FormControl,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { CustomButton, SnackbarWrapper } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { cityAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyNumeric } from 'utils';
import { useRouter } from 'next/router';

const defaultSize = 'small';
const defaultSx = { width: '100%', background: 'white' };

const editCitySchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.city.cityCodeIsRequired)
      .min(2, resources.city.cityCodeIsInvalid)
      .matches(onlyNumeric, resources.city.cityCodeIsInvalid),
    code_url: yup.string().required(resources.city.cityCodeUrlIsRequired),
    name: yup.string().required(resources.city.cityNameIsRequired),
    postal_code: yup
      .string()
      .required(resources.city.cityPostalCodeIsRequired)
      .min(5, resources.city.cityPostalCodeIsInvalid)
      .matches(onlyNumeric, resources.city.cityPostalCodeIsInvalid),
    sort: yup.number().min(0, resources.city.citySortIsInvalid),
    enabled: yup.string().required(resources.city.cityEnabledIsRequired)
  })
  .required();

const EditCity = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, message, open } = useSelector(state => state.city);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(editCitySchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      code_url: '',
      name: '',
      sort: 0,
      postal_code: '', // Response schema does not include this property.
      enabled: true // Response schema does not include this property.
    }
  });

  // Effects.
  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });

    result.id !== id ? getCity({ id }) : reset({ ...result });
  }, [result]);

  // Functions.
  const getCity = ({ id }) => {
    dispatch(cityAction.getCity.request({ id }));
  };

  const handleClean = () => {
    dispatch(cityAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(cityAction.editCity.request({ ...data }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  // Render.
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Danh sách tỉnh/thành' },
              { label: 'Chỉnh sửa' }
            ]}
          />
        }
      >
        <>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              spacing={2}
              divider={<Divider flexItem />}
              sx={{ maxWidth: 500 }}
            >
              <>
                <Controller
                  name="code"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Code"
                      value={value}
                      inputProps={{ maxLength: 2 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.code}
                      helperText={errors.code ? errors.code?.message : ''}
                      inputRef={ref}
                      size={defaultSize}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="code_url"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Code URL"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.code_url}
                      helperText={
                        errors.code_url ? errors.code_url?.message : ''
                      }
                      inputRef={ref}
                      size={defaultSize}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="name"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Name"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={ref}
                      size={defaultSize}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="postal_code"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Postal Code"
                      value={value || ''}
                      inputProps={{ maxLength: 5 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.postal_code}
                      helperText={
                        errors.postal_code ? errors.postal_code?.message : ''
                      }
                      inputRef={ref}
                      size={defaultSize}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="enabled"
                  control={control}
                  render={({
                    field: { onChange, onBlur, ref, value, name }
                  }) => (
                    <FormControl>
                      <TextField
                        select
                        id={name}
                        label="Enabled"
                        value={value || ''}
                        onBlur={onBlur}
                        onChange={onChange}
                        error={!!errors.enabled}
                        helperText={
                          errors.enabled ? errors.enabled?.message : ''
                        }
                        inputRef={ref}
                        size={defaultSize}
                        sx={defaultSx}
                      >
                        <MenuItem value="true">True</MenuItem>
                        <MenuItem value="false">False</MenuItem>
                      </TextField>
                    </FormControl>
                  )}
                />

                <Controller
                  name="sort"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="number"
                      id={name}
                      label="Sort"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.sort}
                      helperText={errors.sort ? errors.sort?.message : ''}
                      inputRef={ref}
                      size={defaultSize}
                      sx={defaultSx}
                    />
                  )}
                />
              </>

              <Stack direction={'row'} justifyContent="space-between">
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => router.back()}
                />

                <CustomButton
                  content="Chỉnh sửa"
                  theme="buttonUpdateSm"
                  type="submit"
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </>
      </Page>

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </>
  );
};

export default EditCity;
