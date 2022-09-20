import { Stack, TextField } from '@mui/material';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { defaultDateFormat, defaultDateMask, phonePattern } from 'utils';
import { resources } from 'resources';
import Head from 'next/head';
import { CustomButton, PhoneInput } from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker, LoadingButton } from '@mui/lab';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { classifiedServices, userServices } from 'services';
import { BreadCrumb, Page } from 'components/layout/common';

const defaultSize = 'small';
const defaultSx = { width: 350, background: 'white' };
const defaultSpacing = 3;

const TRANSFER_LIMIT = 100;

const schema = yup
  .object({
    phone: yup
      .string()
      .required(resources.common.phoneIsRequired)
      .matches(phonePattern, resources.common.phoneIsInvalidLength),
    start_date: yup
      .date()
      .nullable()
      .typeError(resources.classified.startDateIsInvalid),
    end_date: yup
      .date()
      .nullable()
      .typeError(resources.classified.endDateIsInvalid)
  })
  .required();

const formDefaultValues = {
  phone: '',
  start_date: null,
  end_date: null
};

const TransferClassified = () => {
  const dispatch = useDispatch();

  const [fromUser, setFromUser] = useState({ loading: false, user: null });
  const [toUser, setToUser] = useState({
    loading: false,
    user: null,
    phone: '',
    error: ''
  });
  const [disableFroms, setDisableFroms] = useState(false);
  const [disableTo, setDisableTo] = useState(false);
  const [transferedCount, setTransferedCount] = useState(0);
  const [transferLoading, setTransferLoading] = useState(false);

  const { getClassifiedNotExpired } = useSelector(state => state.classified);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear data khi unmount.
  useEffect(() => {
    return () => dispatch(classifiedAction.clearTransfer());
  }, []);

  useEffect(() => {
    const { content, type } = getClassifiedNotExpired.message;
    if (content) {
      toast(content, { type });
    }
    if (getClassifiedNotExpired.total === 0) {
      toast.warn('Không có tin đăng nào còn hạn, vui lòng chọn tài khoản khác');
    }
    setDisableFroms(getClassifiedNotExpired.total > 0);
  }, [getClassifiedNotExpired]);

  // Tự gọi api vì trong page có 2 chỗ cần dữ liệu này.
  const getUserByPhone = phone => userServices.getByPhone({ phone });

  const onFromPhoneBlur = async () => {
    const phone = getValues('phone');
    if (
      (!fromUser.user || fromUser.user.phone !== phone) &&
      phonePattern.test(phone)
    ) {
      setFromUser({ ...fromUser, loading: true });
      const { response, success } = await getUserByPhone(phone);
      let newFromUser = { user: null, loading: false };
      if (success) {
        newFromUser.user = response;
        clearErrors('phone');
      } else {
        setError('phone', { type: 'value', message: response.message });
      }
      setFromUser(newFromUser);
    }
  };

  const onToPhoneBlur = async () => {
    const phone = toUser.phone;
    if (
      (!toUser.user || toUser.user.phone !== phone) &&
      phonePattern.test(phone)
    ) {
      setToUser({ ...toUser, loading: true });
      const { response, success } = await getUserByPhone(phone);
      let newToUser = { ...toUser, user: null, loading: false };
      if (success) {
        newToUser.user = response;
        newToUser.error = '';
      } else {
        newToUser.error = response.message || '';
      }
      setToUser(newToUser);
    }
  };

  const disabledCheckButton = () =>
    disableFroms ||
    fromUser.loading ||
    getClassifiedNotExpired.loading ||
    Object.keys(errors).length > 0;

  const disabledTransferButton = () =>
    toUser.loading || toUser.error !== '' || disableTo;

  const disabledRefreshButton = () => transferLoading;

  const onGetStatisticClassifieds = data => {
    if (fromUser.user && fromUser.user.id) {
      let { start_date, end_date } = data;
      if (start_date !== null) {
        start_date = start_date.toISOString();
      }
      if (end_date !== null) {
        end_date = end_date.toISOString();
      }
      dispatch(
        classifiedAction.getClassifiedNotExpired.request({
          user_id: fromUser.user.id,
          start_date,
          end_date
        })
      );
    }
  };

  const onTransferClassifeds = async () => {
    if (phonePattern.test(toUser.phone)) {
      // Chuẩn bị dữ liệu.
      let { start_date, end_date } = getValues();
      if (start_date !== null) {
        start_date = start_date.toISOString();
      }
      if (end_date !== null) {
        end_date = end_date.toISOString();
      }
      const data = {
        from_user_id: fromUser.user.id,
        to_user_id: toUser.user.id,
        to_agent_id: toUser.user.agent_user_id,
        start_date,
        end_date
      };

      setTransferLoading(true);

      // Loop gọi api thực hiện chuyển tin.
      while (true) {
        const { response, success } = await classifiedServices.transfer(data);
        let isTransferSuccess = success && response.is_success;
        if (isTransferSuccess) {
          const { is_continue } = response;
          if (is_continue) {
            setTransferedCount(prev => prev + TRANSFER_LIMIT);
          } else {
            // Đã chuyển hết tin.
            setTransferedCount(getClassifiedNotExpired.total);
            setDisableTo(true);
            break;
          }
        } else {
          // Quá trình chuyển tin có lỗi thì t.báo + thống kê tin chưa quá hạn.
          const error =
            response.message ||
            'Có lỗi xảy ra khi chuyển tin, vui lòng thử lại sau';
          toast.error(error);
          onGetStatisticClassifieds(getValues());
          break;
        }
      }
      setTransferLoading(false);
    } else {
      setToUser({ ...toUser, error: resources.common.phoneIsInvalidLength });
    }
  };

  const onRefresh = () => {
    reset({ ...formDefaultValues });
    setFromUser({ loading: false, user: null });
    setToUser({ loading: false, user: null, phone: '', error: '' });
    setDisableFroms(false);
    setDisableTo(false);
    setTransferedCount(0);
    dispatch(classifiedAction.clearTransfer());
  };

  return (
    <>
      <Head>
        <title>
          {`${resources.classified.pageTitle} | ${resources.classified.transferTitle}`}
        </title>
      </Head>

      <>
        <Page
          BreadcrumbRender={
            <BreadCrumb
              options={[{ label: resources.classified.transferTitle }]}
            />
          }
        >
          <form onSubmit={handleSubmit(onGetStatisticClassifieds)}>
            <Stack spacing={defaultSpacing} mt={1}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    {...field}
                    sx={defaultSx}
                    label="Số điện thoại"
                    size={defaultSize}
                    error={!!errors.phone}
                    helperText={
                      errors.phone ? errors.phone.message : fromUser.user?.name
                    }
                    onBlur={onFromPhoneBlur}
                    loading={fromUser.loading}
                    disabled={disableFroms}
                  />
                )}
              />

              <Controller
                name="start_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày bắt đầu"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={watch('end_date') || new Date()}
                    disabled={disableFroms}
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={defaultSize}
                        sx={defaultSx}
                        error={!!errors.start_date}
                        helperText={errors.start_date?.message}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name="end_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày kết thúc"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    minDate={watch('start_date')}
                    maxDate={new Date()}
                    disabled={disableFroms}
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={defaultSize}
                        sx={defaultSx}
                        error={!!errors.end_date}
                        helperText={errors.end_date?.message}
                        disabled={disableFroms}
                      />
                    )}
                  />
                )}
              />

              <LoadingButton
                variant="outlined"
                type="submit"
                sx={defaultSx}
                loading={getClassifiedNotExpired.loading}
                disabled={disabledCheckButton()}
              >
                Kiểm tra
              </LoadingButton>
            </Stack>
          </form>

          {getClassifiedNotExpired.total > 0 && (
            <Stack spacing={defaultSpacing} marginTop={5}>
              <div>Có {getClassifiedNotExpired.total} tin chưa quá hạn</div>

              <PhoneInput
                label="Chuyển số điện thoại"
                variant="outlined"
                value={toUser.phone}
                onChange={e => setToUser({ ...toUser, phone: e.target.value })}
                error={!!toUser.error}
                helperText={toUser.error || toUser.user?.name}
                sx={defaultSx}
                onBlur={onToPhoneBlur}
                loading={toUser.loading}
                disabled={transferLoading || disableTo}
              />

              {transferedCount > 0 && (
                <div>
                  {`Đã chuyển ${transferedCount}/${getClassifiedNotExpired.total} tin`}
                </div>
              )}
              <Stack
                spacing={defaultSpacing}
                direction="row"
                sx={{ marginTop: 3 }}
              >
                <LoadingButton
                  variant="outlined"
                  onClick={onTransferClassifeds}
                  disabled={disabledTransferButton()}
                  loading={transferLoading}
                >
                  Xác nhận
                </LoadingButton>

                <CustomButton
                  content="Thực hiện lại"
                  onClick={onRefresh}
                  disabled={disabledRefreshButton()}
                />
              </Stack>
            </Stack>
          )}
        </Page>
      </>
    </>
  );
};

export default TransferClassified;
