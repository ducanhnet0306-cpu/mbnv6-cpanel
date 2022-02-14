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
import { Title } from 'components/common/title';
import { functionAction } from 'redux/actions';
import { memo } from 'react';
import { onlyAlphabetAndNumeric } from 'utils';
import { resources } from 'resources';
import { stringify } from 'query-string';
import styles from 'pages/functions/function.module.scss';
import { yupResolver } from '@hookform/resolvers/yup';

const addFunctionSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.func.functionCodeIsRequired)
      .min(3, resources.func.functionCodeIsInvalidLength)
      .matches(onlyAlphabetAndNumeric, resources.func.functionCodeIsInvalid),
    name: yup.string().required(resources.func.functionNameIsRequired),
    description: yup.string(),
    is_active: yup.string()
  })
  .required();

const AddFunction = () => {
  // Init
  const dispatch = useDispatch();

  const { message, open, loading, functions } = useSelector(
    state => state.func
  );

  const { offset, limit, keyword, is_active } = functions;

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

  // Functions
  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(functionAction.addFunction.request({ ...data }));

    reset(
      { ...data },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: true
      }
    );
  };

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title
            name="Chức năng: Sửa"
            url={{
              pathname: '/functions',
              hash: stringify({ offset, limit, keyword, is_active })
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
                    label="Mã chức năng"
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
                name="name"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Tên chức năng"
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
                      defaultValue={0}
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

              <Stack direction="row" spacing={3} sx={{ alignSelf: 'flex-end' }}>
                <Button
                  variant="outlined"
                  sx={{ maxWidth: 200 }}
                  color="info"
                  disabled={!isDirty}
                  onClick={() =>
                    reset(
                      { ...null },
                      {
                        keepDirty: false,
                        keepDefaultValues: true
                      }
                    )
                  }
                >
                  Đặt lại
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{ maxWidth: 200, alignSelf: 'flex-end' }}
                  color="warning"
                  disabled={!isDirty || isSubmitting}
                >
                  Thêm
                </Button>
              </Stack>
            </Stack>
          </form>

          {message && (
            <SnackbarWrapper
              key={message.type}
              open={open}
              handleClose={() => dispatch(functionAction.cleanMessage())}
              color={message.type}
              content={message.content}
            />
          )}
        </div>
      </MainContent>
    </>
  );
};

export default memo(AddFunction);
