import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField } from '@mui/material';
import { CustomButton, MoneyTextBox } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useMemo } from 'react';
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
  amount: 0,
  maintain_amount: 0,
  exchange_amount: 0,
  exchange_points: 0,
  sort: 0
};

const schema = yup.object().shape({
  name: yup.string().required('Chưa nhập Loại khách hàng'),
  amount: yup
    .number()
    .min(0, 'Số tiền để nâng hạng phải lớn hơn hoặc bằng không'),
  maintain_amount: yup
    .number()
    .min(0, 'Số tiền để duy trì hạng phải lớn hơn hoặc bằng không'),
  exchange_amount: yup
    .number()
    .min(0, 'Đơn vị số tiền để quy đổi phải lớn hơn hoặc bằng không'),
  exchange_points: yup
    .number()
    .required('Chưa nhập Số điểm được quy đổi')
    .min(0, 'Số điểm được quy đổi phải lớn hơn hoặc bằng không')
    .typeError('Số điểm được quy đổi phải là số lớn hơn hoặc bằng không')
});

const LoyaltyAdd = ({ isAdd }) => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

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
      dispatch(loyaltySettingAction.createLoyalty.request(value));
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
            loading={loadingAdd || loadingUpdate}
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
    </>
  );
};

export default LoyaltyAdd;
