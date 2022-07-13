import * as yup from 'yup';
import {
  Button,
  Container,
  Stack,
  TextField,
  Divider,
  FormControl
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { SnackbarWrapper } from 'components/common';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { resources } from 'resources';
import { roleAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyAlphabetAndNumeric } from 'utils';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';

const addRoleSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.role.roleCodeIsRequired)
      .min(3, resources.role.roleCodeIsInvalidLength)
      .matches(onlyAlphabetAndNumeric, resources.role.roleCodeIsInvalid),
    name: yup.string().required(resources.role.roleNameIsRequired)
  })
  .required();

const AddRole = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { message, open } = useSelector(state => state.role);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addRoleSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      name: ''
    }
  });

  // Effects.

  // Functions.
  const handleClean = () => {
    dispatch(roleAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(roleAction.addRole.request({ ...data }));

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
    <MainContent>
      <Container maxWidth="sm">
        <Page
          BreadcrumbRender={
            <BreadCrumb
              options={[{ label: 'Danh sách vai trò' }, { label: 'Thêm mới' }]}
            />
          }
        >
          <Box>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2} divider={<Divider flexItem />}>
                <>
                  <Controller
                    name="code"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <TextField
                        type="text"
                        id={name}
                        label="Code"
                        value={value}
                        inputProps={{ maxLength: 50 }}
                        onBlur={onBlur}
                        onChange={onChange}
                        error={!!errors.code}
                        helperText={errors.code ? errors.code?.message : ''}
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
                        type="text"
                        id={name}
                        label="Tên vai trò"
                        value={value}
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
                      content="Tạo mới"
                      disabled={!isDirty || isSubmitting}
                      type="submit"
                      theme="buttonCreateSm"
                    />
                  </FormControl>
                </Stack>
              </Stack>
            </form>
          </Box>
        </Page>
      </Container>

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default AddRole;
