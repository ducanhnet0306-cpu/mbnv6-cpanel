import * as yup from 'yup';

import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { Loading, SnackbarWrapper } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';

import { MainContent } from 'components/layout/common';
import { Title } from 'components/common/title';
import { cityAction } from 'redux/actions/cities-action';
import { memo } from 'react';
import { onlyAlphabetAndNumeric } from 'utils';
import { resources } from 'resources';
import styles from 'pages/city/city.module.scss';
import { yupResolver } from '@hookform/resolvers/yup';

const addCitySchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.city.cityCodeIsRequired)
      .min(1, resources.city.cityCodeIsInvalidLength)
      .matches(onlyAlphabetAndNumeric, resources.city.cityCodeIsInvalid),
    postal_code: yup.string().required(resources.city.cityPostalCodeIsRequired),
    name: yup.string().required(resources.city.cityNameIsRequired),
    code_url: yup.string().required(resources.city.cityCodeUrlIsRequired),
    sort: yup.number().min(0, resources.city.citySortIsInvalid),
    enable: yup.string()
  })
  .required();

const AddCity = () => {
  // init
  const dispatch = useDispatch();

  const { message, open, loading } = useSelector(state => state.cities);

  console.log('message', message);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addCitySchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      postal_code: '',
      name: '',
      code_url: '',
      sort: 0,
      enable: 'true'
    }
  });

  const onSubmit = (data, e) => {
    e.preventDefault();

    console.log('data', data);

    dispatch(cityAction.addCity.request({ ...data }));

    cleanMessage();

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
  };

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title
            name="Chức năng: Thêm mới"
            url="/city"
            onClick={() => {
              cleanMessage();
            }}
          />
          <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
            <Loading loading={loading} />
            <Stack direction="column" spacing={5}>
              <Controller
                name="code"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Mã tỉnh/thành phố"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 10 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.code}
                    helperText={errors.code ? errors.code?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="postal_code"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Mã vùng"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 10 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.postal_code}
                    helperText={
                      errors.postal_code ? errors.postal_code?.message : ''
                    }
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Tên tỉnh/thành phố"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 150 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.name}
                    helperText={errors.name ? errors.name?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="code_url"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Mã URL"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 100 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.code_url}
                    helperText={errors.code_url ? errors.code_url?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="sort"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Loại"
                    type="number"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="enable"
                control={control}
                render={({ field: { onChange, onBlur, value, name } }) => (
                  <FormControl style={{ width: 200 }}>
                    <InputLabel id="enable-label" variant="outlined">
                      Active
                    </InputLabel>
                    <Select
                      labelId="enable-label"
                      id={name}
                      label="Active"
                      variant="outlined"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                    >
                      <MenuItem value="true">Sử dụng</MenuItem>
                      <MenuItem value="false">Không sử dụng</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Button
                type="submit"
                variant="contained"
                sx={{ maxWidth: 200, alignSelf: 'flex-end' }}
                color="primary"
                disabled={!isDirty || isSubmitting}
              >
                Thêm
              </Button>
            </Stack>
          </form>

          {message && (
            <SnackbarWrapper
              key={message.type}
              open={open}
              handleClose={() => cleanMessage}
              color={message.type}
              content={message.content}
            />
          )}
        </div>
      </MainContent>
    </>
  );
};

export default memo(AddCity);
