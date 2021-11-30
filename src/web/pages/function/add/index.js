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
import { memo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Title } from 'components/common/title';
import { functionAction } from 'redux/actions';
import { onlyAlphabetAndNumeric } from 'utils';
import queryString from 'query-string';
import { resources } from 'resources';
import styles from 'pages/function/function.module.scss';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';

const addFunctionSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .min(3, resources.func.functionCodeIsInvalidLength)
      .max(50, resources.func.functionCodeIsInvalidLength)
      .matches(onlyAlphabetAndNumeric, resources.func.functionCodeIsInvalid)
      .required(resources.func.functionCodeIsRequired),
    name: yup
      .string()
      .min(1, resources.func.functionNameIsInvalidLength)
      .max(150, resources.func.functionNameIsInvalidLength)
      .required(resources.func.functionNameIsRequired),
    description: yup.string(),
    is_active: yup.string()
  })
  .required();

const AddFunction = () => {
  // init
  const dispatch = useDispatch();

  const { message, open } = useSelector(state => state.func);

  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addFunctionSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      name: '',
      description: '',
      is_active: 'true'
    }
  });

  //functions
  const onSubmit = (data, e) => {
    e.preventDefault();

    const { code, name, description, is_active } = data;

    dispatch(functionAction.addFunction.request({ ...data }));

    cleanMessage();

    const hash = `code=${code}&name=${name}&description=${description}&is_active=${is_active}`;

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/function/add',
        hash: hash
      },
      undefined,
      { shallow: true }
    );
  };

  const cleanMessage = () => {
    dispatch(functionAction.cleanMessage());
  };

  // effect
  useEffect(() => {
    const result = queryString.parse(location.hash);
    reset({ ...result });
  }, []);

  return (
    <>
      <MainContent>
        <Title name="Chức năng: Thêm mới" />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column" spacing={5}>
            <Controller
              name="code"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Mã chức năng"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.code}
                  helperText={errors.code ? errors.code?.message : ''}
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
      </MainContent>
    </>
  );
};

export default memo(AddFunction);
