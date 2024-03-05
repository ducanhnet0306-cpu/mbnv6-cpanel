import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  DateFilterFormWithLabel,
  MoneyTextBox,
  PhoneInput,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useIsMobile } from 'hooks';
import {
  CellTypes,
  DATE_RANGE_TYPES,
  SYSTABLE_LOYALTY,
  dateOnlyFormat,
  formatDateTime
} from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useDispatch, useSelector } from 'react-redux';
import { loyaltyReviewAction, loyaltySettingAction } from 'redux/actions';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FilterButton from 'components/common/filter-button';
import { toast } from 'react-toastify';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { loyaltySettingServices } from 'services';

const BC = [
  { label: 'Loyalties', uri: '/loyalties' },
  { label: 'Lịch sử xét hạng' }
];

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };
const defaultLimit = 100;

const defaultValues = {
  phone: '',
  account_id: 0,
  review_type_id: 0,
  old_loyalty_id: 0,
  new_loyalty_id: 0,
  /*   Start Date */
  key_date_start: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date_start: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  start_date_end: formatDateTime(Date.now(), dateOnlyFormat),
  /*   End Date */
  key_date_end: DATE_RANGE_TYPES.THIRTY_DAYS,
  end_date_start: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  end_date_end: formatDateTime(Date.now(), dateOnlyFormat),
  payment_amount_start: 0,
  payment_amount_end: 0,

  offset: 0,
  limit: defaultLimit
};

const defaultDateStart = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};
const defaultDateEnd = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const LoyaltyReviews = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const [typeRangeReview, setTypeRangeReview] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [rangeDateStart, setRangeDateStart] = useState(defaultDateStart);
  const [rangeDateEnd, setRangeDateEnd] = useState(defaultDateEnd);
  const [reviewTypes, setReviewTypes] = useState([]);

  const {
    loyalties: { list: loyaltyListing }
  } = useSelector(state => state.loyaltySetting);

  const {
    loyaltyReviews: { list: listing, message, loading },
    total
  } = useSelector(state => state.loyaltyReview);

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

  /* Get loyalties */
  useEffect(() => {
    return () => dispatch(loyaltySettingAction.cleanMessageGetLoyalties());
  }, []);

  /* Get Listing */
  useEffect(() => {
    return () => dispatch(loyaltyReviewAction.cleanMessageGetLoyaltyReviews());
  }, []);

  useEffect(() => {
    getLoyaltyListing();
  }, []);

  useEffect(() => {
    getSysCodeReviewTypes();
  }, []);

  const getSysCodeReviewTypes = async () => {
    const param = {
      systable_id: SYSTABLE_LOYALTY.REVIEW_TYPE
    };
    const { response } = await loyaltySettingServices.getSysCode(param);
    if (response.length > 0) {
      setReviewTypes(response);
    }
  };

  /*   Get Listing with location.hash */
  useEffect(() => {
    fetDataLocationHash();
  }, []);

  useEffect(() => {
    if (watch('old_loyalty_id') === null) {
      setValue('old_loyalty_id', 0);
    }
    if (watch('new_loyalty_id') === null) {
      setValue('new_loyalty_id', 0);
    }
  }, [watch('old_loyalty_id'), watch('new_loyalty_id')]);

  useEffect(() => {
    if (watch('account_id') === null) {
      setValue('account_id', 0);
    }
  }, [watch('account_id')]);

  useEffect(() => {
    if (watch('review_type_id') === null) {
      setValue('review_type_id', 0);
    }
  }, [watch('review_type_id')]);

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
      /*       Set Start Date  */
      setRangeDateStart({
        ...defaultDateStart,
        keyDate: paramsPath.key_date_start,
        beginDate: formatDateTime(paramsPath.start_date_start, dateOnlyFormat),
        endDate: formatDateTime(paramsPath.start_date_end, dateOnlyFormat)
      });
      /*       Set End Date  */
      setRangeDateEnd({
        ...defaultDateEnd,
        keyDate: paramsPath.key_date_end,
        beginDate: formatDateTime(paramsPath.end_date_start, dateOnlyFormat),
        endDate: formatDateTime(paramsPath.end_date_end, dateOnlyFormat)
      });

      fetchData(paramsPath, paramsPath.offset, defaultLimit);
    }
  };

  //   Action Listing
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(loyaltyReviewAction.cleanMessageGetLoyaltyReviews());
    }
  }, [message]);

  useEffect(() => {
    if (loyaltyListing.length > 0) {
      const loyaltyData = loyaltyListing.map(item => {
        return { id: item?.id, name: item?.name };
      });
      setTypeRangeReview(loyaltyData);
    }
  }, [loyaltyListing]);

  const getLoyaltyListing = () => {
    dispatch(loyaltySettingAction.getLoyalties.request());
  };

  /*   Change value for Component Start Date */
  useEffect(() => {
    if (rangeDateStart) {
      setValue('start_date_start', rangeDateStart.beginDate);
      setValue('start_date_end', rangeDateStart.endDate);
      setValue('key_date_start', rangeDateStart.keyDate);
    }
  }, [rangeDateStart]);

  /*   Change value for Component End Date */
  useEffect(() => {
    if (rangeDateEnd) {
      setValue('end_date_start', rangeDateEnd.beginDate);
      setValue('end_date_end', rangeDateEnd.endDate);
      setValue('key_date_end', rangeDateEnd.keyDate);
    }
  }, [rangeDateEnd]);

  useEffect(() => {
    if (watch('account_id').length === 0) {
      setValue('account_id', 0);
    }
  }, [watch('account_id')]);

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
    router.push(
      {
        pathname: '/loyalties/loyalty-reviews',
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

    const params = {
      ...data,
      offset,
      limit
    };

    dispatch(loyaltyReviewAction.getLoyaltyReviews.request(params));
    dispatch(loyaltyReviewAction.getLoyaltyReviewsTotal.request(params));
  };

  const handleOpenModal = () => {
    setOpenModal(true);
  };
  const handleCloseModal = () => {
    setOpenModal(false);
  };

  /* Reset Default Filter Date */
  const handleDefaultModal = () => {
    setRangeDateStart(defaultDateStart);
    setRangeDateEnd(defaultDateEnd);
  };

  const getNameTypeReview = useCallback(
    type => {
      const value = typeRangeReview?.filter(item => item.id === type);
      return value && value[0]?.name;
    },
    [typeRangeReview]
  );

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const getLoyaltyReview = useCallback(
    type => {
      const value = reviewTypes?.filter(item => item.id === type);
      return value && value[0]?.name;
    },
    [reviewTypes]
  );

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'account_id', label: 'Số tài khoản', minWidth: 50 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 90 },
    {
      id: 'review_type_id',
      label: 'Loại',
      align: 'left',
      minWidth: 70,
      render: row => {
        return <>{getLoyaltyReview(row?.review_type_id)}</>;
      }
    },
    {
      id: 'old_loyalty_id',
      label: 'Hạng cũ',
      align: 'left',
      minWidth: 70,
      render: row => {
        return <>{getNameTypeReview(row?.old_loyalty_id)}</>;
      }
    },
    {
      id: 'new_loyalty_id',
      label: 'Hạng mới',
      align: 'left',
      minWidth: 70,
      render: row => {
        return <>{getNameTypeReview(row?.new_loyalty_id)}</>;
      }
    },
    {
      id: 'payment_amount',
      type: CellTypes.Money,
      label: 'Tổng số tiền thanh toán',
      align: 'right',
      minWidth: 50
    },
    {
      id: 'start_date',
      label: 'Từ ngày xét hạng',
      align: 'right',
      minWidth: 100,
      render: row => {
        return <>{row?.start_date && formatDateTime(row.start_date)}</>;
      }
    },
    {
      id: 'end_date',
      label: 'Đến ngày xét hạng',
      align: 'right',
      minWidth: 100,
      render: row => {
        return <>{row?.end_date && formatDateTime(row.end_date)}</>;
      }
    }
  ];

  const renderFilterModal = () => {
    return (
      <Stack
        direction="column"
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems="center"
        mt={1}
      >
        <FormControl>
          <DateFilterFormWithLabel
            labelType="Ngày bắt đầu"
            labelStart="Ngày bắt đầu từ"
            labelEnd="Ngày bắt đầu đến"
            size={defaultSize}
            direction={'column'}
            width={!isMobile ? defaultSxMax.width : defaultSx.width}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            value={rangeDateStart}
            onChange={setRangeDateStart}
          />
        </FormControl>

        <FormControl>
          <DateFilterFormWithLabel
            labelType="Ngày kết thúc"
            labelStart="Ngày kết thúc từ"
            labelEnd="Ngày kết thúc đến"
            size={defaultSize}
            direction={'column'}
            width={!isMobile ? defaultSxMax.width : defaultSx.width}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            value={rangeDateEnd}
            onChange={setRangeDateEnd}
          />
        </FormControl>
      </Stack>
    );
  };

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
            <Dialog
              fullWidth={isMobile ? false : true}
              fullScreen={isMobile ? true : false}
              scroll="body"
              open={openModal}
              onClose={handleCloseModal}
            >
              <Stack p="0 16px 0 16px">
                <DialogTitle sx={{ padding: '8px 16px' }}>
                  <Stack
                    spacing={2}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    {isMobile ? (
                      <ArrowBackIosIcon
                        onClick={() => handleCloseModal()}
                        sx={{ cursor: 'pointer' }}
                      />
                    ) : (
                      <div></div>
                    )}
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ padding: '6px 8px' }}
                    >
                      Bộ lọc
                    </Typography>

                    <Typography
                      component="span"
                      variant="subtitle1"
                      onClick={() => handleDefaultModal()}
                      fontSize="16px"
                      sx={{
                        color: '#ff641e',
                        cursor: 'pointer'
                      }}
                    >
                      Xóa bộ lọc
                    </Typography>
                  </Stack>
                </DialogTitle>

                <DialogContent>{renderFilterModal()}</DialogContent>

                <DialogActions sx={{ justifyContent: 'center' }}>
                  <CustomButton
                    content="Áp dụng"
                    width={!isMobile ? defaultSxMax.width : defaultSx.width}
                    onClick={handleCloseModal}
                    sx={{ borderRadius: '24px' }}
                  />
                </DialogActions>
              </Stack>
            </Dialog>

            <Stack
              direction={!isMobile ? 'row' : 'column'}
              justifyContent={'center'}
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
                    error={!!errors.phone}
                    helperText={errors.phone ? errors.phone.message : ''}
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
                    type="number"
                    label="Số tài khoản"
                    value={field.value || ''}
                    inputRef={field.ref}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.account_id}
                    helperText={errors.account_id ? errors?.phone?.message : ''}
                  />
                )}
              />

              <Controller
                name="review_type_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    labelAttribute="name"
                    valueAttribute="id"
                    options={reviewTypes}
                    label="Loại"
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    value={watch('review_type_id') || ''}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.review_type_id}
                    helperText={
                      errors.review_type_id
                        ? errors.review_type_id?.message
                        : ''
                    }
                  />
                )}
              />

              {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}
            </Stack>

            <Stack
              direction={!isMobile ? 'row' : 'column'}
              justifyContent={'center'}
              spacing={2}
            >
              <Controller
                name="payment_amount_start"
                control={control}
                render={({ field }) => (
                  <MoneyTextBox
                    {...field}
                    sx={defaultSx}
                    size={defaultSize}
                    label="Tổng tiền thanh toán từ"
                  />
                )}
              />

              <Controller
                name="payment_amount_end"
                control={control}
                render={({ field }) => (
                  <MoneyTextBox
                    {...field}
                    sx={defaultSx}
                    size={defaultSize}
                    label="Tổng tiền thanh toán đến"
                  />
                )}
              />
            </Stack>

            <Stack
              direction={!isMobile ? 'row' : 'column'}
              justifyContent={'center'}
              spacing={2}
            >
              <Controller
                name="old_loyalty_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    labelAttribute="name"
                    valueAttribute="id"
                    options={typeRangeReview}
                    label="Hạng cũ"
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    value={watch('old_loyalty_id') || 0}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.old_loyalty_id}
                    helperText={
                      errors.old_loyalty_id
                        ? errors?.old_loyalty_id?.message
                        : ''
                    }
                  />
                )}
              />

              <Controller
                name="new_loyalty_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    labelAttribute="name"
                    valueAttribute="id"
                    options={typeRangeReview}
                    label="Hạng mới"
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    value={watch('new_loyalty_id') || 0}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.new_loyalty_id}
                    helperText={
                      errors.new_loyalty_id
                        ? errors?.new_loyalty_id?.message
                        : ''
                    }
                  />
                )}
              />

              <Stack
                direction={'row'}
                spacing={2}
                alignItems={'center'}
                justifyContent={'center'}
              >
                {isMobile && <FilterButton onClick={() => handleOpenModal()} />}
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
  }, [listing, typeRangeReview, total, watch('offset'), defaultLimit]);

  return (
    <>
      <Head>
        <title>Lịch sử xét hạng</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}
        {renderListing}
      </Page>
    </>
  );
};

export default LoyaltyReviews;
