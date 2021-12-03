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
import { MainContent, SnackbarWrapper } from 'components/common';
import { memo, useCallback, useEffect } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { Title } from 'components/common/title';
import { functionAction } from 'redux/actions';
import { resources } from 'resources';
import styles from 'pages/function/function.module.scss';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';

const editFunctionSchema = yup
  .object()
  .shape({
    id: yup.number().required(),
    code: yup.string(),
    name: yup
      .string()
      .min(1, resources.func.functionNameIsInvalidLength)
      .max(150, resources.func.functionNameIsInvalidLength)
      .required(resources.func.functionNameIsRequired),
    description: yup.string(),
    is_active: yup.string()
  })
  .required();

const EditFunction = () => {
  // init
  const dispatch = useDispatch();

  const { message, open, item } = useSelector(state => state.func);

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
      is_active: 'true'
    }
  });

  //functions
  const getFunctionById = ({ id }) => {
    dispatch(functionAction.getFunctionById.request({ id }));
  };

  const cleanMessage = () => {
    dispatch(functionAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { id } = data;

    cleanMessage();

    dispatch(functionAction.editFunctionById.request({ ...data }));

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/function/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );
  };

  // effect
  useEffect(() => {
    if (!item) {
      const { id } = parse(location.hash, { parseNumbers: true });
      getFunctionById({ id });
    } else {
      reset(item);
    }
  }, [item]);

  const handleHashChange = useCallback((url, { shallow }) => {
    console.log(url, shallow);
  }, []);

  useEffect(() => {
    router.events.on('routeChangeStart', handleHashChange);
    router.events.on('routeChangeComplete', handleHashChange);
    router.events.on('routeChangeError', handleHashChange);
    router.events.on('hashChangeStart', handleHashChange);

    return () => {
      router.events.off('routeChangeStart', handleHashChange);
      router.events.off('routeChangeComplete', handleHashChange);
      router.events.off('routeChangeError', handleHashChange);
      router.events.off('hashChangeStart', handleHashChange);
    };
  }, [router]);

  return (
    <>
      <MainContent>
        <Title name="Chức năng: Sửa" />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column" spacing={5}>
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
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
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
            <Button
              variant="contained"
              sx={{ maxWidth: 200, alignSelf: 'flex-end' }}
              color="primary"
              onClick={e => {
                e.preventDefault();
                console.log(isDirty);
              }}
            >
              Test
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
      </MainContent>
    </>
  );
};

export default memo(EditFunction);
