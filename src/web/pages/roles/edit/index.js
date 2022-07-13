import * as yup from 'yup';
import { memo, useEffect } from 'react';
import {
  Button,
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
    <MainContent>
      <Container maxWidth="sm">
        <Page
          BreadcrumbRender={
            <BreadCrumb
              options={[{ label: 'Danh sách vai trò' }, { label: 'Chỉnh sửa' }]}
            />
          }
        >
          <Box fullWidth>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2} divider={<Divider flexItem />}>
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
                      />
                    )}
                  />

                  <Controller
                    name="name"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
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
                      />
                    )}
                  />
                </>

                <Stack direction="row" gap={2} flexWrap="wrap">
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
                      content="Áp dụng"
                      type="submit"
                    />
                  </FormControl>
                </Stack>
              </Stack>
            </form>
          </Box>
        </Page>

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => handleClean()}
            color={message.type}
            content={message.content}
          />
        )}
      </Container>
    </MainContent>
  );
};

export default memo(EditRole);
