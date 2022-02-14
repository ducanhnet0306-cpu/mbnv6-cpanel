import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Button,
  Container,
  Divider,
  FormControl,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { cityAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyNumeric } from 'utils';
import { useRouter } from 'next/router';

const editCitySchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.district.districtCodeIsRequired)
      .min(4, resources.district.districtCodeIsInvalid)
      .matches(onlyNumeric, resources.district.districtCodeIsInvalid),
    code_url: yup
      .string()
      .required(resources.district.districtCodeUrlIsRequired),
    name: yup.string().required(resources.district.districtNameIsRequired),
    postal_code: yup
      .string()
      .required(resources.district.districtPostalCodeIsRequired)
      .min(5, resources.district.districtPostalCodeIsInvalid)
      .matches(onlyNumeric, resources.district.districtPostalCodeIsInvalid),
    sort: yup.number().min(0, resources.district.districtSortIsInvalid),
    enabled: yup.string().required(resources.district.districtEnabledIsRequired)
  })
  .required();

const EditDistrict = () => {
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
    <MainContent>
      <Container maxWidth="sm">
        <h1>Chỉnh sửa quận/huyện</h1>

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <>
              <Controller
                name="code"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="Code"
                    value={value}
                    inputProps={{ maxLength: 4 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.code}
                    helperText={errors.code ? errors.code?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="code_url"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="Code URL"
                    value={value}
                    inputProps={{ maxLength: 100 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.code_url}
                    helperText={errors.code_url ? errors.code_url?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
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
                  />
                )}
              />

              <Controller
                name="postal_code"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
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
                  />
                )}
              />

              <Controller
                name="enabled"
                control={control}
                render={({ field: { onChange, onBlur, ref, value, name } }) => (
                  <FormControl style={{ width: 200 }}>
                    <TextField
                      select
                      id={name}
                      label="Enabled"
                      value={value || ''}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.enabled}
                      helperText={errors.enabled ? errors.enabled?.message : ''}
                      inputRef={ref}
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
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
                  />
                )}
              />
            </>

            <Button
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              Chỉnh sửa
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={() => router.back()}
            >
              Back
            </Button>
          </Stack>
        </form>
      </Container>

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default EditDistrict;
