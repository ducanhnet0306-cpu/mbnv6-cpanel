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
import { memo, useEffect, useRef } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { Title } from 'components/common/title';
import { cityAction } from 'redux/actions';
import styles from 'pages/function/function.module.scss';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import { onlyNumeric } from 'utils';

const editCitiesSchema = yup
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

const EditCity = () => {
  // init
  const dispatch = useDispatch();

  const { message, open, loading, district } = useSelector(
    state => state.cities
  );

  const router = useRouter();
  const routeRef = useRef();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(editCitiesSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      postal_code: '',
      name: '',
      code_url: '',
      sort: 0,
      enabled: 'true'
    }
  });

  const getCityById = ({ id }) => {
    dispatch(cityAction.getCityById.request({ id }));
  };

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { id } = data;

    cleanMessage();

    dispatch(cityAction.editCityById.request({ ...data }));

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/cities/district/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );
  };

  useEffect(() => {
    const { value, _id } = district;
    const { id } = parse(location.hash, { parseNumbers: true });
    if (id != _id || !value) {
      getCityById({ id });
    } else {
      reset({ ...value });
    }
    routeRef.current = value.parent_id;
  }, [district]);

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title
            name="Quận Huyện: Chỉnh sửa"
            url={{
              pathname: '/cities/district',
              hash: stringify({ parent_id: routeRef.current })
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
                    label="Mã Thành Phố"
                    value={value}
                    type="text"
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
                    label="Mã Vùng"
                    value={value}
                    type="text"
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
                    label="Tên Thành Phố"
                    value={value}
                    type="text"
                    inputProps={{ maxLength: 100 }}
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
                    inputProps={{ maxLength: 100 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    error={!!errors.code_url}
                    helperText={errors.code_url ? errors.code_url?.message : ''}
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
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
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
                      <MenuItem value="true">Cho phép</MenuItem>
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
                Áp dụng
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

export default memo(EditCity);
