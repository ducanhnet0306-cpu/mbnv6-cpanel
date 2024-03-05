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
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack, TextField } from '@mui/material';
import { useIsMobile } from 'hooks';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { loyaltyRedeemAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { SYSTABLE_LOYALTY } from 'utils';
import { loyaltySettingServices } from 'services';

const BC = [
  { label: 'Loyalties', uri: '/loyalties' },
  { label: 'Lịch sử quy đổi điểm' }
];

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;

const TypeAmount = {
  AMOUNT: 'amount',
  POINTS: 'points',
  REMAIN_POINTS: 'remain_points'
};
const amountTypes = [
  { label: 'Giá trị được chuyển đổi ', value: TypeAmount.AMOUNT },
  { label: 'Số điểm sử dụng để quy đổi ', value: TypeAmount.POINTS },
  { label: 'Số điểm còn lại sau quy đổi', value: TypeAmount.REMAIN_POINTS }
];
const defaultValues = {
  phone: '',
  account_id: 0,
  redeem_type_id: 0,
  refer_id: 0,
  refer_code: '',

  amount_type: amountTypes[0].value,
  /*   Giá trị được chuyển đổi */
  amount_start: 0,
  amount_end: 0,
  /*   Số điểm sử dụng để quy đổi  */
  point_start: 0,
  point_end: 0,
  /*   Số điểm còn lại sau quy đổi  */
  remain_point_start: 0,
  remain_point_end: 0,

  offset: 0,
  limit: defaultLimit
};
const LoyaltyRedeems = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    loyaltyRedeems: { list: listing, message, loading },
    total
  } = useSelector(state => state.loyaltyRedeem);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const [redeemTypes, setRedeemTypes] = useState([]);

  /* Get Listing */
  useEffect(() => {
    return () => dispatch(loyaltyRedeemAction.cleanMessageGetLoyaltyRedeems());
  }, []);

  /*   Get Listing with location.hash */
  useEffect(() => {
    fetDataLocationHash();
  }, []);

  useEffect(() => {
    getSysCodeRedeemTypes();
  }, []);

  const getSysCodeRedeemTypes = async () => {
    const param = {
      systable_id: SYSTABLE_LOYALTY.REDEEM_TYPE
    };
    const { response } = await loyaltySettingServices.getSysCode(param);
    if (response.length > 0) {
      setRedeemTypes(response);
    }
  };

  /* Fetch data with location.hash*/
  const fetDataLocationHash = () => {
    const { phone } = parse(location.hash);
    const paramsPath = parse(location.hash, {
      parseNumbers: true
    });
    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath,
        phone
      });

      fetchData(paramsPath, paramsPath.offset, defaultLimit);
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

  useEffect(() => {
    if (watch('amount_type') === TypeAmount.AMOUNT) {
      setValue('point_start', 0);
      setValue('point_end', 0);
      setValue('remain_point_start', 0);
      setValue('remain_point_end', 0);
    }
    if (watch('amount_type') === TypeAmount.POINTS) {
      setValue('amount_start', 0);
      setValue('amount_end', 0);
      setValue('remain_point_start', 0);
      setValue('remain_point_end', 0);
    }
    if (watch('amount_type') === TypeAmount.REMAIN_POINTS) {
      setValue('amount_start', 0);
      setValue('amount_end', 0);
      setValue('point_start', 0);
      setValue('point_end', 0);
    }
  }, [watch('amount_type')]);

  useEffect(() => {
    if (watch('redeem_type_id') === null) {
      setValue('redeem_type_id', 0);
    }
  }, [watch('redeem_type_id')]);

  useEffect(() => {
    if (watch('account_id').length === 0) {
      setValue('account_id', 0);
    }
  }, [watch('account_id')]);

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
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

  const fetchData = (data, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);

    const params = {
      ...data,
      offset,
      limit
    };

    dispatch(loyaltyRedeemAction.getLoyaltyRedeems.request(params));
    dispatch(loyaltyRedeemAction.getLoyaltyRedeemsTotal.request(params));
  };

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const getLoyaltyRedeemType = useCallback(
    type => {
      const value = redeemTypes?.filter(item => item.id === type);
      return value && value[0]?.name;
    },
    [redeemTypes]
  );

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'account_id', label: 'Số tài khoản', minWidth: 50 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 90 },
    {
      id: 'redeem_type_id',
      label: 'Hình thức đổi điểm',
      align: 'left',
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
        {watch('amount_type') === TypeAmount.AMOUNT && (
          <>
            <Controller
              name="amount_start"
              control={control}
              render={({ field }) => (
                <MoneyTextBox
                  {...field}
                  sx={defaultSx}
                  size={defaultSize}
                  label="Từ"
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
                  label="Đến"
                />
              )}
            />
          </>
        )}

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
            direction={'column'}
            alignItems={!isMobile ? 'self-start' : 'center'}
            justifyContent={!isMobile ? 'flex-start' : 'center'}
            style={{ flexWrap: 'wrap' }}
            mb={2}
            gap={2}
          >
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              justifyContent={'center'}
              alignItems={'center'}
              spacing={2}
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
                    type="number"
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
                    options={redeemTypes}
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
            </Stack>
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              justifyContent={'center'}
              spacing={2}
            >
              {renderTypeAmounts}
              <Stack
                direction={'row'}
                spacing={2}
                alignItems={'flex-start'}
                justifyContent={'center'}
              >
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />
              </Stack>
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
        <SimpleTable
          columns={columns}
          rows={listing}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
        />
      </Box>
    );
  }, [listing, total, watch('offset'), defaultLimit]);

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
