import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  MoneyTextBox,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useMemo } from 'react';
import { Stack, TextField } from '@mui/material';
import { useIsMobile } from 'hooks';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { loyaltyRedeemAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { LOYALTY_REDEEM_TYPE, getLoyaltyRedeemType } from 'utils';

const BC = [
  { label: 'Loyalties', uri: '/loyalties' },
  { label: 'Lịch sử quy đổi điểm' }
];

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };

const typeRangeRedeems = [
  { id: LOYALTY_REDEEM_TYPE.REWARD_CODE, name: ' Mã nạp khuyến mãi' },
  { id: LOYALTY_REDEEM_TYPE.BONUS_CODE, name: ' Mã thưởng' }
];

const TypeAmount = {
  AMOUNT: 'amount',
  POINTS: 'points',
  REMAIN_POINTS: 'remain_points'
};
const amountTypes = [
  { label: 'Tất cả', value: '' },
  { label: 'Giá trị được chuyển đổi ', value: TypeAmount.AMOUNT },
  { label: 'Số điểm sử dụng để quy đổi ', value: TypeAmount.POINTS },
  { label: 'Số điểm còn lại sau quy đổi', value: TypeAmount.REMAIN_POINTS }
];
const defaultValues = {
  phone: '',
  account_id: '',
  redeem_type_id: '',
  refer_id: '',
  refer_code: '',

  amount_type: '',
  /*   Giá trị được chuyển đổi */
  amount_start: '',
  amount_end: '',
  /*   Số điểm sử dụng để quy đổi  */
  point_start: '',
  point_end: '',
  /*   Số điểm còn lại sau quy đổi  */
  remain_point_start: '',
  remain_point_end: ''
};
const LoyaltyRedeems = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    loyaltyRedeems: { list: listing, message, loading }
  } = useSelector(state => state.loyaltyRedeem);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  /* Get Listing */
  useEffect(() => {
    return () => dispatch(loyaltyRedeemAction.cleanMessageGetLoyaltyRedeems());
  }, []);

  /*   Get Listing with location.hash */
  useEffect(() => {
    fetDataLocationHash();
  }, []);

  /* Fetch data with location.hash*/
  const fetDataLocationHash = () => {
    const { phone } = parse(location.hash);
    console.log('phone >>', phone);
    const paramsPath = parse(location.hash, {
      parseNumbers: true
    });
    console.log('paramsPath >>>', paramsPath);
    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath,
        phone
      });
      fetchData(paramsPath);
    }
  };

  //   Action Listing
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(loyaltyRedeemAction.cleanMessageGetLoyaltyRedeems());
    }
  }, [message]);

  const onSubmit = data => {
    fetchData(data);
    router.push(
      {
        pathname: '/loyalties/loyalty-redeems',
        hash: stringify(data)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const fetchData = data => {
    dispatch(loyaltyRedeemAction.getLoyaltyRedeems.request(data));
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'account_id', label: 'Số tài khoản', minWidth: 70 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 70 },
    {
      id: 'redeem_type_id',
      label: 'Hình thức đổi điểm',
      align: 'right',
      minWidth: 100,
      render: row => {
        return <>{getLoyaltyRedeemType(row?.redeem_type_id)}</>;
      }
    },
    {
      id: 'refer_id',
      label: 'Id liên quan đổi điểm',
      align: 'right',
      minWidth: 70
    },
    {
      id: 'refer_code',
      label: 'Code liên quan đổi điểm',
      align: 'right',
      minWidth: 70
    },
    {
      id: 'amount',

      label: 'Giá trị được quy đổi',
      align: 'right',
      minWidth: 50
    },
    {
      id: 'points',
      label: 'Số điểm được sử dụng để quy đổi',
      align: 'right',
      minWidth: 100
    },
    {
      id: 'remain_points',
      label: 'Số điểm còn lại sau quy đổi',
      align: 'right',
      minWidth: 100
    }
  ];

  const renderTypeAmounts = useMemo(() => {
    return (
      <>
        <SelectFilter
          label="Loại"
          value={watch('amount_type') || ''}
          dataSource={amountTypes}
          onChange={v => setValue('amount_type', v)}
          sx={defaultSx}
          size={defaultSize}
        />

        <Controller
          name="amount_start"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              {...field}
              sx={defaultSx}
              size={defaultSize}
              label="Từ"
              disabled={watch('amount_type') === ''}
            />
          )}
        />

        <Controller
          name="amount_end"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              {...field}
              sx={defaultSx}
              size={defaultSize}
              disabled={watch('amount_type') === ''}
              label="Đến"
            />
          )}
        />
        {watch('amount_type') === TypeAmount.POINTS && (
          <>
            <Controller
              name="point_start"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  id={field.name}
                  label="Từ"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="point_end"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  id={field.name}
                  label="Đến"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />
          </>
        )}
        {watch('amount_type') === TypeAmount.REMAIN_POINTS && (
          <>
            <Controller
              name="remain_point_start"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  id={field.name}
                  label="Từ"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="remain_point_end"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  id={field.name}
                  label="Đến"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />
          </>
        )}
      </>
    );
  }, [watch('amount_type'), defaultValues]);

  const renderFilter = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            alignItems={!isMobile ? 'self-start' : 'center'}
            justifyContent={!isMobile ? 'flex-start' : 'center'}
            style={{ flexWrap: 'wrap' }}
            mb={2}
            gap={2}
          >
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  {...field}
                  label="Số điện thoại"
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />
            <Controller
              name="account_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id={field.name}
                  label="Số tài khoản"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="redeem_type_id"
              control={control}
              render={({ field }) => (
                <ComboBox
                  {...field}
                  labelAttribute="name"
                  valueAttribute="id"
                  options={typeRangeRedeems}
                  label="Hình thức đổi điểm "
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  value={watch('redeem_type_id') || 0}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />
            <Controller
              name="refer_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  id={field.name}
                  label="Id liên quan đổi điểm"
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="refer_code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id={field.name}
                  label="Code liên quan đổi điểm "
                  value={field.value || ''}
                  inputRef={field.ref}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />
            {renderTypeAmounts}
            <Stack direction={'row'} spacing={2} alignItems={'center'}>
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </form>
      </Box>
    );
  };

  const renderListing = useMemo(() => {
    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable columns={columns} rows={listing} />
      </Box>
    );
  }, [listing]);

  return (
    <>
      <Head>
        <title>Lịch sử quy đổi điểm</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}
        {renderListing}
      </Page>
    </>
  );
};

export default LoyaltyRedeems;
