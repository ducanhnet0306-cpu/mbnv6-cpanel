import * as yup from 'yup';
import { Button, Container, Divider, Stack, TextField } from '@mui/material';
import { memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SnackbarWrapper } from 'components/common';
import { classifiedAction } from 'redux/actions';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import { onlyNumeric } from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

const undoClassifiedSchema = yup
  .object()
  .shape({
    id: yup
      .string()
      .required(resources.classified.classifiedIsRequired)
      .min(8, resources.classified.classifiedIsInvalid)
      .matches(onlyNumeric, resources.classified.classifiedIsInvalid)
  })
  .required();

const UndoClassified = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { open, message } = useSelector(state => state.classified);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(undoClassifiedSchema),
    mode: 'onBlur',
    defaultValues: {
      id: ''
    }
  });

  const handleClean = () => {
    dispatch(classifiedAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(classifiedAction.undoClassifieds.request({ ...data }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  return (
    <MainContent>
      <h1>Phục hồi tin đăng</h1>
      <Container maxWidth="xs">
        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <Controller
              name="id"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  type="text"
                  id={name}
                  label="Nhập mã tin"
                  value={value}
                  inputProps={{ maxLength: 8 }}
                  onBlur={onBlur}
                  onChange={onChange}
                  error={!!errors.id}
                  helperText={errors.id ? errors.id?.message : ''}
                  inputRef={ref}
                  size="small"
                />
              )}
            />
            <Button
              type="submit"
              sx={{ height: '3rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              Phục hồi
            </Button>

            <Button
              style={{ height: '3rem' }}
              variant="contained"
              onClick={() => router.back()}
            >
              Back
            </Button>
          </Stack>
        </form>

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

export default memo(UndoClassified);
