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

import { MainContent } from 'components/layout/common';
import { parse, stringify } from 'query-string';
import { Title } from 'components/common/title';
import { cityAction } from 'redux/actions';
import { memo, useEffect, useState } from 'react';
import { resources } from 'resources';
import styles from 'pages/function/function.module.scss';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyNumeric } from 'utils';

const addDistrictSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.cities.cityCodeIsRequired)
      .min(4, resources.cities.cityCodeIsInvalidLength)
      .matches(onlyNumeric, resources.cities.cityCodeIsInvalid),
    postal_code: yup
      .string()
      .required(resources.cities.cityPostalCodeIsRequired),
    name: yup.string().required(resources.cities.cityNameIsRequired),
    code_url: yup.string().required(resources.cities.cityCodeUrlIsRequired),
    sort: yup.number().integer().min(0)
  })
  .required();

const AddDistrict = () => {
  // init
  const dispatch = useDispatch();

  const { message, open, loading } = useSelector(state => state.cities);

  const [parentId, setParentId] = useState(0);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addDistrictSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      postal_code: '',
      name: '',
      code_url: '',
      sort: 0,
      enabled: true
    }
  });

  //cities
  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(
      cityAction.addDistrict.request({ parent_id: parentId.parent_id, ...data })
    );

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

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      setParentId(params);
    }
  }, []);

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
  };

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title
            name="Quận Huyện: Thêm mới"
            url={{
              pathname: '/cities/district',
              hash: stringify({ ...parentId })
            }}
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
                    label="Mã Quận/Huyện"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 50 }}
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
                    label="PostalCode Quận/Huyện"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 50 }}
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
                    label="Tên Quận/Huyện"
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
                    label="CodeUrl"
                    type="text"
                    value={value}
                    inputProps={{ maxLength: 150 }}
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
                    label="Sort"
                    type="number"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    error={!!errors.sort}
                    helperText={errors.sort ? errors.sort?.message : ''}
                  />
                )}
              />

              <Controller
                name="enabled"
                control={control}
                render={({ field: { onChange, onBlur, value, name } }) => (
                  <FormControl style={{ width: 200 }}>
                    <InputLabel id="enabled-label" variant="outlined">
                      Enabled
                    </InputLabel>
                    <Select
                      labelId="enabled-label"
                      id={name}
                      label="Enabled"
                      variant="outlined"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                    >
                      <MenuItem value="true">Cho Phép</MenuItem>
                      <MenuItem value="false">Không cho phép</MenuItem>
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
              handleClose={() => cleanMessage()}
              color={message.type}
              content={message.content}
            />
          )}
        </div>
      </MainContent>
    </>
  );
};

export default memo(AddDistrict);
