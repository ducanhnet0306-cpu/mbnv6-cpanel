import * as yup from 'yup';
import { Button, Container, Divider, Stack, TextField } from '@mui/material';
import { memo, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SnackbarWrapper } from 'components/common';
import { classifiedAction } from 'redux/actions';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import { onlyNumeric } from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { number } from 'prop-types';

const undoClassifiedSchema = yup
  .object()
  .shape({
    id: yup
      .string()
      .required(resources.classified.classifiedIdIsRequired)
      .matches(onlyNumeric, resources.classified.classifiedIdIsInvalid)
  })
  .required();

const RestoreClassified = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, open, message, status } = useSelector(
    state => state.classified
  );

  let total = results.day_number;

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

  const [isStatus, setIsStatus] = useState(status);

  useEffect(() => {
    if (!isDirty) {
      setIsStatus(true);
    }
  }, []);

  const handleClean = () => {
    dispatch(classifiedAction.cleanMessage());
  };

  const handleClick = () => {};

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(classifiedAction.getClassifiedByPhoneNumber.request({ ...data }));

    setIsStatus(false);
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
      <h1>Phục hồi tin quá hạn</h1>
      <br />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack direction="row" spacing={3}>
          <Controller
            name="id"
            control={control}
            render={({ field: { value, name, ref, onBlur, onChange } }) => (
              <TextField
                type="text"
                id={name}
                label="Nhập số điện thoại"
                value={value}
                inputProps={{ maxLength: 10 }}
                onBlur={onBlur}
                onChange={onChange}
                error={!!errors.id}
                helperText={errors.id ? errors.id?.message : ''}
                inputRef={ref}
                size="small"
              />
            )}
          />
          {/* <Controller
                            name="id"
                            control={control}
                            render={({ field: { value, name, ref, onBlur, onChange } }) => (
                                <TextField
                                    type="text"
                                    id={name}
                                    label="Nhập số ngày"
                                    value={value}
                                    inputProps={{ maxLength: 5 }}
                                    onBlur={onBlur}
                                    onChange={onChange}
                                    error={!!errors.id}
                                    helperText={errors.id ? errors.id?.message : ''}
                                    inputRef={ref}
                                    size="small"
                                />
                            )}
                        /> */}
          <Button
            type="submit"
            sx={{ height: '2.5rem' }}
            variant="contained"
            color="primary"
            disabled={!isDirty || isSubmitting}
            onSubmit={handleSubmit(onSubmit)}
          >
            KIểm tra
          </Button>

          <Button
            style={{ height: '2.5rem' }}
            variant="contained"
            onClick={() => router.back()}
            startIcon={<ArrowBackIcon />}
          >
            Back
          </Button>
        </Stack>
      </form>
      <br />
      <div>
        {!isStatus && total > 0 ? `Tổng số tin quá hạn: ${total | number}` : ''}
      </div>

      <br />
      <Stack direction="row" spacing={3}>
        <Button
          type="submit"
          sx={{ height: '2.5rem' }}
          variant="contained"
          color="primary"
          disabled={!isStatus && total > 0 ? false : true}
          onClick={handleClick}
        >
          Xác nhận
        </Button>
      </Stack>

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

export default memo(RestoreClassified);
