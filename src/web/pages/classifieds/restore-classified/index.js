import * as yup from 'yup';
import { Button, Stack, TextField } from '@mui/material';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { number } from 'prop-types';
import { phonePattern } from 'utils';
import { toast } from 'react-toastify';

const undoClassifiedSchema = yup
  .object()
  .shape({
    phone: yup
      .string()
      .required(resources.classified.classifiedIdIsRequired)
      .matches(phonePattern, resources.classified.classifiedIdIsInvalid),
    days: yup.number().min(0, resources.classified.classifiedDayNumberIsInvalid)
  })
  .required();

const RestoreClassified = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getClassifiedExpiresByUserId: {
      total,
      message: classifiedExpiresMessage,
      loading
    },
    restoreClassified: { message: restoreClassifiedMessage }
  } = useSelector(state => state.classified);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(undoClassifiedSchema),
    mode: 'onBlur',
    defaultValues: {
      phone: '',
      days: 0
    }
  });

  const [isStatus, setIsStatus] = useState(false);
  const [totalClassified, setTotalClassified] = useState(total);

  const [data, setData] = useState({
    phone: '',
    days: 0
  });

  useEffect(() => {
    if (classifiedExpiresMessage.content) {
      const { content, type } = classifiedExpiresMessage;
      const onClose = () =>
        dispatch(classifiedAction.clearGetClassifiedExpiresByUserIdMessage());
      toast(content, { type, onClose });
    }
  }, [classifiedExpiresMessage]);

  useEffect(() => {
    setTotalClassified(total);
  }, [total]);

  useEffect(() => {
    if (restoreClassifiedMessage.content) {
      const { content, type } = restoreClassifiedMessage;
      const onClose = () =>
        dispatch(classifiedAction.clearRestoreClassifiedMessage());
      if (totalClassified > 100) {
        toast(`đã phục hồi 100/${totalClassified} tin thành công`, {
          type,
          onClose
        });
      } else {
        toast(`đã phục hồi ${totalClassified} tin thành công`, {
          type,
          onClose
        });
      }
      if ((restoreClassifiedMessage.type = 'success')) {
        setIsStatus(true);
      }
    }
  }, [restoreClassifiedMessage]);

  useEffect(() => {
    if (!isDirty) {
      setIsStatus(true);
    }
  }, []);

  const handleClick = () => {
    dispatch(classifiedAction.restoreClassified.request(data));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(classifiedAction.getClassifiedExpiresByUserId.request(data));

    setIsStatus(false);
    setData(data);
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
            name="phone"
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
                error={!!errors.phone}
                helperText={errors.phone?.message}
                inputRef={ref}
                size="small"
              />
            )}
          />
          <Controller
            name="days"
            control={control}
            render={({ field: { value, name, ref, onBlur, onChange } }) => (
              <TextField
                type="number"
                id={name}
                label="Nhập số ngày"
                value={value}
                inputProps={{ maxLength: 5 }}
                onBlur={onBlur}
                onChange={onChange}
                error={!!errors.days}
                helperText={errors.days?.message}
                inputRef={ref}
                size="small"
              />
            )}
          />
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
    </MainContent>
  );
};

export default RestoreClassified;
