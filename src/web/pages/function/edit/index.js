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
import React, { useEffect } from 'react';

import { MainContent } from 'components/common';
import { Title } from 'components/common/title';
import queryString from 'query-string';
import styles from 'pages/function/function.module.scss';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';

let renderCount = 0;

const editFunctionSchema = yup
  .object()
  .shape({
    id: yup.number().required(),
    code: yup.string(),
    name: yup
      .string()
      .min(1, 'Thiếu thông tin tên chức năng')
      .max(150, 'Tên chức năng dài tối đa 150 ký tự')
      .required('Thiếu tên chức năng'),
    description: yup.string(),
    is_active: yup.string()
  })
  .required();

const EditFunction = () => {
  // init
  console.log(renderCount++);
  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(editFunctionSchema),
    mode: 'onBlur',
    defaultValues: {
      id: 0,
      code: '',
      name: '',
      description: '',
      is_active: ''
    }
  });

  console.log(
    'errors: ',
    errors,
    'isDirty:',
    isDirty,
    'isSubmitting: ',
    isSubmitting
  );

  //functions
  const onSubmit = (data, e) => {
    e.preventDefault();

    const { id, code, name, description, is_active } = data;

    const hash = `id=${id}&code=${code}&name=${name}&description=${description}&is_active=${is_active}`;

    router.push(
      {
        pathname: '/function/edit',
        hash: hash
      },
      undefined,
      { shallow: true }
    );
  };

  // effect

  useEffect(() => {
    const result = queryString.parse(location.hash);
    reset({ ...result });
  }, [router.events]);

  return (
    <>
      <MainContent>
        <Title name="Chức năng: Sửa" />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column" spacing={3}>
            <Controller
              name="code"
              control={control}
              render={({ field: { value, name, ref } }) => (
                <TextField
                  disabled
                  id={name}
                  label="Mã chức năng"
                  value={value}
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
                  label="Tên chức năng"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.name}
                  helperText={errors.name ? errors.name?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Mô tả"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field: { onChange, onBlur, value, name } }) => (
                <FormControl style={{ width: 200 }}>
                  <InputLabel id="is-active-label" variant="outlined">
                    Active
                  </InputLabel>
                  <Select
                    labelId="is-active-label"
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
              Áp dụng
            </Button>
          </Stack>
        </form>
      </MainContent>
    </>
  );
};

export default React.memo(EditFunction);
