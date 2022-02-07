import * as yup from 'yup';
import { useEffect, useState } from 'react';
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
import { stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { districtAction, wardAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyNumeric } from 'utils';
import Link from 'next/link';

const AddWardSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.ward.codeIsRequired)
      .min(4, resources.ward.codeIsInvalid)
      .matches(onlyNumeric, resources.ward.codeIsInvalid),
    code_url: yup.string(),
    district_id: yup.number().min(1, resources.ward.districtIdIsRequired),
    iso_code: yup
      .string()
      .required(resources.ward.isoCodeIsRequired)
      .matches(onlyNumeric, resources.ward.isoCodeIsInvalid),
    name: yup.string().required(resources.ward.nameIsRequired),
    postal_code: yup
      .string()
      .required(resources.ward.postalCodeIsRequired)
      .min(5, resources.ward.postalCodeIsInvalid)
      .matches(onlyNumeric, resources.ward.postalCodeIsInvalid),
    sort: yup.number().min(0, resources.ward.sortIsInvalid),
    enable: yup.string().required(resources.ward.enableIsRequired)
  })
  .required();

const AddWard = () => {
  // Init.
  const dispatch = useDispatch();

  const { offset, limit, message, open } = useSelector(state => state.ward);

  const {
    results: { items }
  } = useSelector(state => state.district);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(AddWardSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      code_url: '',
      district_id: 0,
      iso_code: '',
      name: '',
      postal_code: '',
      sort: 0
    }
  });

  // Effects.
  useEffect(() => {
    getDistricts();
  }, []);

  // Functions.
  const getDistricts = () => {
    dispatch(districtAction.getDistricts.request());
  };

  const handleClean = () => {
    dispatch(wardAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(wardAction.addWard.request({ ...data }));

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
        <h1>Add a ward</h1>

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
                name="district_id"
                control={control}
                render={({ field: { onChange, onBlur, ref, value, name } }) => (
                  <FormControl>
                    <TextField
                      select
                      id={name}
                      label="District"
                      value={value || ''}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.district_id}
                      helperText={
                        errors.district_id ? errors.district_id?.message : ''
                      }
                      inputRef={ref}
                    >
                      {items.map((x, index) => (
                        <MenuItem key={`district-${index}`} value={x.id}>
                          <span>
                            <div style={{ width: '50px' }}>{x.id}</div>
                          </span>
                          {x.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </FormControl>
                )}
              />

              <Controller
                name="iso_code"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="ISO Code"
                    value={value}
                    inputProps={{ maxLength: 10 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.iso_code}
                    helperText={errors.iso_code ? errors.iso_code?.message : ''}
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
                    value={value}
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
                name="enable"
                control={control}
                render={({ field: { onChange, onBlur, ref, value, name } }) => (
                  <FormControl style={{ width: 200 }}>
                    <TextField
                      select
                      id={name}
                      label="Enable"
                      value={value || ''}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.enable}
                      helperText={errors.enable ? errors.enable?.message : ''}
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
              Tạo mới
            </Button>

            <Link
              href={{
                pathname: '/ward',
                hash: stringify({ offset, limit })
              }}
              passHref
            >
              <Button style={{ height: '3.5rem' }} variant="contained">
                Back
              </Button>
            </Link>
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

export default AddWard;
