import * as yup from 'yup';
import { useEffect } from 'react';
import { parse } from 'query-string';
import { Container, Divider, MenuItem, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { resources } from 'resources';
import { functionAction, roleFunctionAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';

const defaultSx = { background: 'white' };
const defaultSize = 'small';

const addFunctionSchema = yup
  .object()
  .shape({
    function_id: yup.string().required(resources.func.functionNameIsRequired)
  })
  .required();

const AddFunction = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    functions: { items }
  } = useSelector(state => state.func);

  const {
    addFunctionToRole: { message }
  } = useSelector(state => state.roleFunction);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addFunctionSchema),
    mode: 'onBlur',
    defaultValues: {
      function_id: ''
    }
  });

  // Effects.
  useEffect(() => {
    let offset = 0;
    let limit = 1000;
    let keyword = '';
    let is_active = true;

    dispatch(
      functionAction.getFunctions.request({ offset, limit, keyword, is_active })
    );
  }, []);

  useEffect(() => {
    let { content, type } = message;
    if (type) {
      toast(content, { type });
    }
  }, [message]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { roleId } = parse(location.hash, { parseNumbers: true });

    dispatch(
      roleFunctionAction.addFunctionToRole.request({ roleId: roleId, ...data })
    );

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
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label: 'Danh sách chức năng thuộc vai trò',
                uri: '/roles/functions'
              },
              { label: 'Thêm mới' }
            ]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            spacing={2}
            divider={<Divider flexItem />}
            sx={{ maxWidth: 500 }}
          >
            <>
              <Controller
                name="function_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    {...field}
                    id={field.name}
                    label="Chức năng"
                    error={!!errors.function_id}
                    helperText={
                      errors.function_id ? errors.function_id?.message : ''
                    }
                    inputRef={field.ref}
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {items.map(x => (
                      <MenuItem key={'func-' + x.id} value={x.id}>
                        {x.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </>

            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={() => router.back()}
              />
              <CustomButton
                type="submit"
                content="Thêm mới"
                theme="buttonCreateSm"
                disabled={!isDirty || isSubmitting}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default AddFunction;
