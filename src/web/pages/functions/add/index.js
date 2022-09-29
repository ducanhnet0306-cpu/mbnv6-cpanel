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
import { useDispatch, useSelector } from 'react-redux';
import { BreadCrumb, Page } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { memo, useEffect } from 'react';
import { onlyAlphabetAndNumeric } from 'utils';
import { resources } from 'resources';
import { stringify } from 'query-string';
import styles from 'pages/functions/function.module.scss';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomButton from 'components/common/custom-button';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

const defaultSx = { background: 'white' };
const defaultSize = 'small';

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
  const router = useRouter();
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

  // Effects
  useEffect(() => {
    const { content, type } = message;

    if (type) {
      toast(content, { type });
      dispatch(functionAction.cleanMessage());
    }
  }, [message]);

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
              { label: 'Thêm mới' }
            ]}
          />
        }
      >
        <BackdropLoading loading={loading} />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} sx={{ maxWidth: 500 }}>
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
                  type="text"
                  value={value}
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
              render={({ field: { onChange, onBlur, value, name } }) => (
                <FormControl sx={defaultSx} size={defaultSize}>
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

            <Stack direction="row" spacing={2} justifyContent="space-between">
              <CustomButton
                content="Đặt lại"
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
              />
              <CustomButton
                theme="buttonCreateSm"
                content="Thêm mới"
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

export default memo(AddFunction);
