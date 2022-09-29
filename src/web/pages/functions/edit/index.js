import * as yup from 'yup';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { BackdropLoading, SnackbarWrapper } from 'components/common';
import { memo, useEffect } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { BreadCrumb, Page } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { resources } from 'resources';
import styles from 'pages/functions/function.module.scss';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomButton from 'components/common/custom-button';
import { toast } from 'react-toastify';

const defaultSx = { background: 'white' };
const defaultSize = 'small';

const editFunctionSchema = yup
  .object()
  .shape({
    id: yup.number().required(),
    code: yup.string(),
    name: yup.string().required(resources.func.functionNameIsRequired),
    description: yup.string(),
    is_active: yup.string()
  })
  .required();

const EditFunction = () => {
  // Init
  const dispatch = useDispatch();

  const { message, open, func, loading, functions } = useSelector(
    state => state.func
  );
  const { offset, limit, keyword, is_active } = functions;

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

  // Effects
  useEffect(() => {
    const { content, type } = message;

    if (type) {
      toast(content, { type });
      dispatch(functionAction.cleanMessage());
    }
  }, [message]);

  // Functions
  const getFunction = ({ id }) => {
    dispatch(functionAction.getFunction.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { id } = data;

    dispatch(functionAction.editFunction.request({ ...data }));

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/functions/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );
  };

  // Effects
  useEffect(() => {
    const { value, _id } = func;
    const { id } = parse(location.hash, { parseNumbers: true });
    if (id != _id || !value) {
      getFunction({ id });
    } else {
      reset({ ...value });
    }
  }, [func]);

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label: 'Chức năng',
                uri:
                  '/functions#' +
                  stringify({ offset, limit, keyword, is_active })
              },
              { label: 'Chỉnh sửa' }
            ]}
          />
        }
      >
        <BackdropLoading loading={loading} />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} sx={{ maxWidth: 500, mt: 1 }}>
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
                  sx={defaultSx}
                  size={defaultSize}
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
                  type="text"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.name}
                  helperText={errors.name ? errors.name?.message : ''}
                  inputRef={ref}
                  sx={defaultSx}
                  size={defaultSize}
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
                  type="text"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControl sx={defaultSx} size={defaultSize}>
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
            <Stack direction="row" spacing={2} justifyContent="space-between">
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                disabled={loading}
                onClick={() => router.back()}
              />

              <CustomButton
                content="Áp dụng"
                theme="buttonUpdateSm"
                disabled={!isDirty || isSubmitting}
                type="submit"
              />
            </Stack>
          </Stack>
        </form>

        {/* {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => dispatch(functionAction.cleanMessage())}
            color={message.type}
            content={message.content}
          />
        )} */}
      </Page>
    </>
  );
};

export default memo(EditFunction);
