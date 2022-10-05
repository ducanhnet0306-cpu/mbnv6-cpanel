import * as yup from 'yup';
import { memo, useEffect } from 'react';
import {
  Container,
  Divider,
  FormControl,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { SnackbarWrapper } from 'components/common';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { resources } from 'resources';
import { roleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';
import { parse, stringify } from 'query-string';
import CustomButton from 'components/common/custom-button';
import { toast } from 'react-toastify';

const defaultSx = { background: 'white' };
const defaultSize = 'small';

const EditRoleSchema = yup
  .object()
  .shape({
    id: yup.number().required(),
    code: yup.string().required(),
    name: yup.string().required(resources.role.roleNameIsRequired)
  })
  .required();

const EditRole = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, open, message } = useSelector(state => state.role);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(EditRoleSchema),
    mode: 'onBlur',
    defaultValues: {
      id: 0,
      code: '',
      name: ''
    }
  });

  // Effects.
  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });

    result.id !== id ? getRole({ id }) : reset({ ...result });
  }, [result]);

  useEffect(() => {
    const { content, type } = message;

    if (type) {
      toast(content, {
        type,
        onClose: () => dispatch(roleAction.cleanMessage())
      });
    }
  }, [message]);

  // Functions.
  const getRole = ({ id }) => {
    dispatch(roleAction.getRole.request({ id }));
  };

  const handleClean = () => {
    dispatch(roleAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { id } = data;

    dispatch(roleAction.editRole.request({ ...data }));

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/roles/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );
  };

  // Render.
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Danh sách vai trò' }, { label: 'Chỉnh sửa' }]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            spacing={2}
            divider={<Divider flexItem />}
            sx={{ maxWidth: 500, mt: 1 }}
          >
            <>
              <Controller
                name="code"
                control={control}
                render={({ field: { value, name, ref } }) => (
                  <TextField
                    disabled
                    id={name}
                    label="Code"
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    id={name}
                    label="Tên vai trò"
                    value={value}
                    type="text"
                    inputProps={{ maxLength: 150 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.name}
                    helperText={errors.name ? errors.name?.message : ''}
                    inputRef={ref}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </>

            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <FormControl>
                <CustomButton
                  theme="buttonBackSm"
                  content="Quay lại"
                  onClick={() => router.back()}
                />
              </FormControl>
              <FormControl>
                <CustomButton
                  disabled={!isDirty || isSubmitting}
                  content="Chỉnh sửa"
                  theme="buttonUpdateSm"
                  type="submit"
                />
              </FormControl>
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default memo(EditRole);
