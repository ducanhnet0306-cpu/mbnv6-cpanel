import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField } from '@mui/material';
import { Confirmation, CustomButton, MoneyTextBox } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { loyaltySettingAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };

const defaultValues = {
  name: '',
  amount: '',
  maintain_amount: '',
  exchange_amount: '',
  exchange_points: '',
  sort: ''
};

const schema = yup.object().shape({
  name: yup.string().required('Chưa nhập Loại khách hàng'),
  amount: yup
    .number()
    .min(0, 'Số tiền để nâng hạng phải lớn hơn hoặc bằng không')
    .typeError('Số tiền để nâng hạng phải lớn hơn hoặc bằng không'),
  maintain_amount: yup
    .number()
    .min(0, 'Số tiền để duy trì hạng phải lớn hơn hoặc bằng không')
    .typeError('Số tiền để duy trìhạng phải lớn hơn hoặc bằng không'),
  exchange_amount: yup
    .number()
    .min(0, 'Đơn vị số tiền để quy đổi phải lớn hơn hoặc bằng không')
    .typeError('Đơn vị số tiền để quy đổi  phải lớn hơn hoặc bằng không'),
  exchange_points: yup
    .number()
    .required('Chưa nhập Số điểm được quy đổi')
    .min(0, 'Số điểm được quy đổi phải lớn hơn hoặc bằng không')
    .typeError('Số điểm được quy đổi phải là số lớn hơn hoặc bằng không'),
  sort: yup
    .number()
    .required('Chưa nhập Sắp xếp')
    .min(0, 'Sắp xếp phải lớn hơn hoặc bằng không')
    .typeError('Sắp xếp phải là số lớn hơn hoặc bằng không')
});

const LoyaltyAdd = ({ isAdd }) => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const [openConfirmAdd, setOpenConfirmAdd] = useState();

  const {
    loyalTyDetail,
    add: { loading: loadingAdd, message: messageAdd },
    update: { loading: loadingUpdate, message: messageUpdate }
  } = useSelector(state => state.loyaltySetting);

  const BC = [
    { label: 'Loyalties', uri: '/loyalties' },
    { label: 'Thiết lập', uri: '/loyalties/loyalty-settings' },
    { label: isAdd ? 'Thêm mới' : 'Sửa' }
  ];

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  const { id: idDetail } = parse(location.hash, {
    parseNumbers: true
  });

  useEffect(() => {
    return () => dispatch(loyaltySettingAction.cleanMessageAddLoyalty());
  }, []);

  useEffect(() => {
    return () => dispatch(loyaltySettingAction.cleanMessageUpdate());
  }, []);

  /* Get Detail Loyalty */
  useEffect(() => {
    getDetail();
  }, [isAdd, idDetail]);

  // Add action
  useEffect(() => {
    if (messageAdd?.content) {
      const { type, content } = messageAdd;
      const onCloseMess = () =>
        dispatch(loyaltySettingAction.cleanMessageAddLoyalty());
      toast(content, { type, onCloseMess });
      if (messageAdd.type === MSG_TYPES.SUCCESS) {
        reset({ ...defaultValues });
      }
    }
  }, [messageAdd]);

  // Update action
  useEffect(() => {
    if (messageUpdate?.content) {
      const { type, content } = messageUpdate;
      const onCloseMess = () =>
        dispatch(loyaltySettingAction.cleanMessageUpdate());
      toast(content, { type, onCloseMess });
      if (messageUpdate.type === MSG_TYPES.SUCCESS) {
        getDetail();
      }
    }
  }, [messageUpdate]);

  useEffect(() => {
    if (!isAdd && loyalTyDetail) {
      setValue('name', loyalTyDetail?.name);
      setValue('amount', loyalTyDetail?.amount);
      setValue('maintain_amount', loyalTyDetail?.maintain_amount);
      setValue('exchange_amount', loyalTyDetail?.exchange_amount);
      setValue('exchange_points', loyalTyDetail?.exchange_points);
      setValue('sort', loyalTyDetail?.sort);
    }
  }, [loyalTyDetail, isAdd]);

  const getDetail = () => {
    if (!isAdd && idDetail) {
      dispatch(loyaltySettingAction.getDetailLoyalty.request({ id: idDetail }));
    }
  };

  const onSubmit = value => {
    if (isAdd) {
      setOpenConfirmAdd(true);
    } else {
      const paramsUpdate = {
        ...value,
        id: idDetail
      };

      dispatch(loyaltySettingAction.updateLoyalty.request(paramsUpdate));
    }
  };

  const onBackToList = () => {
    router.back();
  };

  const onConfirmAdd = () => {
    const values = getValues();
    const params = {
      ...values,
      amount: +values.amount,
      maintain_amount: +values.maintain_amount,
      exchange_amount: +values.exchange_amount,
      exchange_points: +values.exchange_points,
      sort: +values.sort
    };
    setOpenConfirmAdd(false);
    dispatch(loyaltySettingAction.createLoyalty.request(params));
  };

  const renderForm = useMemo(() => {
    return (
      <Stack
        direction={'column'}
        alignItems={!isMobile ? 'flex-start' : 'center'}
        spacing={2}
      >
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              id={field.name}
              label="Loại khách hàng"
              value={field.value || ''}
              inputRef={field.ref}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              error={!!errors?.name}
              helperText={errors.name ? errors.name?.message : ''}
            />
          )}
        />

        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              {...field}
              error={!!errors?.amount}
              errorMessage={errors?.amount?.message}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              label="Số tiền để nâng hạng"
            />
          )}
        />

        <Controller
          name="maintain_amount"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              {...field}
              error={!!errors?.maintain_amount}
              errorMessage={errors?.maintain_amount?.message}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              label="Số tiền để duy trì hạng"
            />
          )}
        />

        <Controller
          name="exchange_amount"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              {...field}
              error={!!errors?.exchange_amount}
              errorMessage={errors?.exchange_amount?.message}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              label="Đơn vị số tiền để quy đổi"
            />
          )}
        />

        <Controller
          name="exchange_points"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              id={field.name}
              label="Số điểm được quy đổi"
              value={field.value || ''}
              inputRef={field.ref}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              error={!!errors?.exchange_points}
              helperText={
                errors?.exchange_points ? errors?.exchange_points?.message : ''
              }
            />
          )}
        />

        <Controller
          name="sort"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              id={field.name}
              label="Sắp xếp"
              value={field.value || ''}
              inputRef={field.ref}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              error={!!errors?.sort}
              helperText={errors?.sort ? errors?.sort?.message : ''}
            />
          )}
        />

        <Stack
          alignItems={'center'}
          direction={'row'}
          justifyContent={'space-between'}
          sx={!isMobile ? defaultSxMax : defaultSx}
        >
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={onBackToList}
            showOnlyStartIcon={isMobile}
          />
          <CustomButton
            type="submit"
            content={isAdd ? 'Thêm mới' : 'Sửa'}
            disabled={!isDirty}
            theme="buttonCreateSm"
            // loading={loadingAdd || loadingUpdate}
            showOnlyStartIcon={isMobile}
          />
        </Stack>
      </Stack>
    );
  }, [isDirty, isAdd, watch(), errors, loadingAdd, loadingUpdate]);

  return (
    <>
      <Head>
        <title>Thiết lập</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box align="left">
          <form onSubmit={handleSubmit(onSubmit)}>{renderForm}</form>
        </Box>
      </Page>
      {isAdd && (
        <Confirmation
          title="Xác nhận tiếp tục thêm mới"
          content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
          onConfirm={onConfirmAdd}
          onCancel={onBackToList}
          open={openConfirmAdd}
        />
      )}
    </>
  );
};

export default LoyaltyAdd;
