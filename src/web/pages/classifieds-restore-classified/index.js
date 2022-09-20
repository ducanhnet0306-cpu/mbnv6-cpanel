import * as yup from 'yup';
import { Button, Stack, TextField } from '@mui/material';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { number } from 'prop-types';
import { phonePattern } from 'utils';
import { toast } from 'react-toastify';
import { classifiedServices } from 'services';
import { CustomButton } from 'components/common';

const undoClassifiedSchema = yup
  .object()
  .shape({
    phone: yup
      .string()
      .required(resources.classified.classifiedPhoneIsRequired)
      .matches(phonePattern, resources.classified.classifiedPhoneIsInvalid),
    days: yup.number().min(0, resources.classified.classifiedDayNumberIsInvalid)
  })
  .required();

const RestoreClassified = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getClassifiedExpiresByUserId: { total, message: classifiedExpiresMessage }
  } = useSelector(state => state.classified);
  const {
    control,
    handleSubmit,
    reset,
    getValues,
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
  const [totalClassified, setTotalClassified] = useState(0);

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
      if (type === 'error') {
        setTotalClassified(0);
        setIsStatus(true);
      }
    }
  }, [classifiedExpiresMessage]);

  useEffect(() => {
    if (!isDirty) {
      setIsStatus(true);
    }
  }, []);

  const handleClick = async () => {
    while (true) {
      const { response, success } = await classifiedServices.restoreClassified(
        data
      );
      let isRestoreSuccess = success;
      if (isRestoreSuccess) {
        const { is_continue } = response;
        if (is_continue) {
          setTotalClassified(prev => prev + RESTORE_LIMIT);
        } else {
          setTotalClassified(total);
          break;
        }
      } else {
        const error =
          response.message ||
          'Có lỗi xảy ra khi phục hồi tin, vui lòng thử lại sau';
        toast.error(error);
        onSubmit(getValues());
        break;
      }
    }
  };

  const onSubmit = data => {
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
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Phục hồi tin quá hạn' }]} />
        }
      >
        <CustomButton
          content="Quay lại"
          theme="buttonBackSm"
          sx={{ marginBottom: '10px' }}
          onClick={() => router.back()}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack direction="row" spacing={2}>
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
              <CustomButton
                content="KIểm tra"
                type="submit"
                disabled={!isDirty || isSubmitting}
                onSubmit={handleSubmit(onSubmit)}
              />
            </Stack>
            <Stack direction="row" spacing={3}>
              <CustomButton
                content="Xác nhận"
                sx={{ mt: 2 }}
                type="submit"
                disabled={!isStatus && total > 0 ? false : true}
                onClick={handleClick}
              />
            </Stack>
          </form>
        </Box>

        <div>
          {!isStatus && total > 0
            ? `Tổng số tin quá hạn: ${total | number}`
            : ''}
        </div>

        {totalClassified > 0 && (
          <div>{`Đã phục hồi ${totalClassified}/${total} tin`}</div>
        )}
      </Page>
    </>
  );
};

export default RestoreClassified;
