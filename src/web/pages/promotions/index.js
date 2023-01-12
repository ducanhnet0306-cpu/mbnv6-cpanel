import React, { useState } from 'react';
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  ComboBox,
  Confirmation,
  CustomButton,
  DateFilterForm,
  SelectFilter,
  SimpleButtonGroup,
  SimpleTable
} from 'components/common';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { resources } from 'resources';
import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  FilterKeys,
  formatDateTime,
  formatNumber,
  PromotionType,
  websites
} from 'utils';
import Head from 'next/head';
import { useEffect } from 'react';
import { couponAction, promotionsAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FilterButton from 'components/common/filter-button';

const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultSxFilterInput = { width: 550 };

const promotionTypes = [
  { value: PromotionType.Deposit, label: 'Nạp khuyến mãi' },
  { value: PromotionType.CreateCoupon, label: 'Tạo mã thưởng' }
];

const ConfirmMessage = {
  [PromotionType.Deposit]: 'Xác nhận tiếp tục Nạp khuyến mãi đồng loạt?',
  [PromotionType.CreateCoupon]: 'Xác nhận tiếp tục Tạo mã thưởng đồng loạt?'
};

const BC_data = [{ label: 'Nạp khuyên mãi hoặc tạo mã thưởng' }];
const BC_data_detail = [
  { label: 'Nạp khuyên mãi hoặc tạo mã thưởng' },
  { label: 'Chi tiết' }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' }
];

const siteOptions = [...websites];

const isUseOptions = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Đã sử dụng', value: 'true' },
  { label: 'Chưa sử dụng', value: 'false' }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  // Ngày default cho ô Ngày bắt đầu
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat),
  // Ngày default cho ô Ngày ngày kết thúc
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  site_id: 1,
  reward_id: 0,
  start_date: '',
  end_date: '',
  key_date: DATE_RANGE_TYPES.TEN_DAYS,
  date_filter: dateTypes[0].value,
  keyword: '',
  type_id: 1,
  is_used: isUseOptions[0].value,
  offset: 0,
  limit: defaultLimit
};

const Promotions = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isMobile = useIsMobile();

  const { getRewards } = useSelector(x => x.coupon);
  const { rewards } = getRewards;
  const {
    promotions,
    loading,
    message,
    total,
    promotion,
    deleteSucceed,
    is_continue,
    need_refetch,
    need_refetch_multiple
  } = useSelector(x => x.promotion);

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [openDetail, setOpenDetail] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [idForUpdate, setIdForUpdate] = useState();
  const [idForDetail, setIdForDetail] = useState();
  const [typeId, setTypeId] = useState(PromotionType.Deposit);
  const [openConfirmContinue, setOpenConfirmContinue] = useState(false);

  const { reset, handleSubmit, getValues, setValue, control, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  /** Effect */
  // Clean Message
  useEffect(() => {
    return () => {
      // dispatch(promotionsAction.cleanMessage());
      dispatch(promotionsAction.resetState());
    };
  }, []);

  useEffect(() => {
    dispatch(couponAction.getRewards.request());

    return () => dispatch(couponAction.resetState);
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  // Get detail
  useEffect(() => {
    if (promotion) {
      if (idForDetail) {
        dispatch(promotionsAction.getPromotion.request({ id: idForDetail }));
      }
    }
  }, [idForDetail]);

  // Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(promotionsAction.cleanMessage());
    }
  }, [message.type]);

  // Fetch data when delete success
  useEffect(() => {
    const data = getValues();
    if (deleteSucceed) {
      fetchData(data);
    }
  }, [deleteSucceed]);

  // Fetch data from localStorage
  useEffect(() => {
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Promotions));
    const data = getValues();
    if (dataFilter) {
      fetchData(dataFilter);
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date,
        keyDate: dataFilter.key_date
      });
      reset({ ...dataFilter });
    } else {
      fetchData(data);
    }
  }, []);

  // Sau khi nạp/tạo mã thưởng cần refetch.
  useEffect(() => {
    if (need_refetch) {
      const data = getValues();
      fetchData(data);
    }
  }, [need_refetch]);

  // Sau khi nạp/tạo mã thưởng đồng loạt cần refetch.
  useEffect(() => {
    if (need_refetch_multiple) {
      const data = getValues();
      fetchData(data);
    }
  }, [need_refetch_multiple]);

  // Hiện popup để người dùng xác nhận Tiếp tục Nạp/Tạo mã thưởng đồng loạt.
  useEffect(() => {
    if (is_continue) {
      setOpenConfirmContinue(true);
    }
  }, [is_continue]);

  /** Function */
  const onAdd = () => {
    router.push({ pathname: '/promotions/add' });
  };

  //Delete promotion
  const onDelete = id => {
    setOpenConfirmDelete(true);
    setIdForUpdate(id);
  };

  const onConfirmDelete = () => {
    dispatch(promotionsAction.deletePromotion.request({ id: idForUpdate }));
    setOpenConfirmDelete(false);
  };

  const onCancelDelete = () => {
    setIdForUpdate(null);
    setOpenConfirmDelete(false);
  };

  const onConfirmContinue = () => {
    if (typeId === PromotionType.Deposit) {
      bulkDeposit();
    } else if (typeId === PromotionType.CreateCoupon) {
      bulkCreateCoupon();
    }
    setOpenConfirmContinue(false);
  };

  const onCancelContinue = () => {
    setOpenConfirmContinue(false);
  };

  const fetchData = (data, isTotal = true) => {
    setTypeId(data.type_id);

    if (data.offset < 0) data.offset = 0;
    setValue('offset', data.offset);

    dispatch(promotionsAction.getPromotions.request(data));
    localStorage.setItem(FilterKeys.Promotions, JSON.stringify(data));

    if (isTotal) {
      dispatch(promotionsAction.getTotalPromotions.request(data));
    }
  };

  const onSubmit = data => {
    fetchData({ ...data, offset: 0 });
  };

  const handleChange = () => {
    const data = getValues();
    return v => {
      fetchData({ ...data, offset: (v - 1) * defaultLimit }, false);
    };
  };

  const onDetail = id => {
    setOpenDetail(true);
    setIdForDetail(id);
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
  };

  const handleCloseFilter = () => {
    setOpenFilter(false);
  };

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        keyword: getValues('keyword'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    if (!useDefault) {
      fetchData(params);
      setOpenFilter(false);
      setTypeId(params.type_id);
    }
  };

  const handleOpenModal = () => {
    setOpenFilter(true);
  };

  const bulkDeposit = () => {
    const data = getValues();
    if (data.reward_id === 0) {
      toast.warn(
        'Cần chọn Chương trình thưởng cụ thể để Nạp khuyến mãi đồng loạt'
      );
      return;
    }

    dispatch(promotionsAction.bulkDeposit.request(data));
  };

  const deposit = id => {
    dispatch(promotionsAction.deposit.request({ id }));
  };

  const bulkCreateCoupon = () => {
    const data = getValues();
    if (data.reward_id === 0) {
      toast.warn(
        'Cần chọn Chương trình thưởng cụ thể để Tạo mã thưởng đồng loạt'
      );
      return;
    }

    dispatch(promotionsAction.bulkCreateCoupon.request(data));
  };

  const createCoupon = id => {
    dispatch(promotionsAction.createCoupon.request({ id }));
  };

  /** Columns */
  const buttonGroup = item => {
    const { id } = item;
    const buttons = [{ nameButton: 'Xóa', onClick: () => onDelete(id) }];

    if (!item.is_used) {
      buttons.push({
        nameButton: 'Sửa',
        onClick: () =>
          router.push({
            pathname: '/promotions/edit',
            hash: stringify({ id: id })
          })
      });
    }

    return buttons;
  };

  const renderButtonFunction = item => {
    const { id, type_id, is_used } = item;
    return (
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="flex-end"
      >
        {is_used === false ? (
          type_id === PromotionType.Deposit ? (
            <ButtonMain content="Nạp khuyến mãi" onClick={() => deposit(id)} />
          ) : type_id === PromotionType.CreateCoupon ? (
            <ButtonMain
              content="Tạo mã thưởng"
              onClick={() => createCoupon(id)}
            />
          ) : (
            ''
          )
        ) : null}

        <ButtonSecondary content="Chi tiết" onClick={() => onDetail(id)} />

        <SimpleButtonGroup buttonGroup={buttonGroup(item)} />
      </Stack>
    );
  };

  const columnsDeposit = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 20 },
    { label: 'Số điện thoại', id: 'mobile', minWidth: 100 },
    {
      label: 'Số tiền',
      id: 'amount',
      minWidth: 100,
      render: row => {
        const { amount, coupon_is_percent } = row;
        return coupon_is_percent ? amount + '%' : formatNumber(amount);
      }
    },
    {
      label: 'Số tiền khuyến mãi',
      id: 'bonus',
      minWidth: 130,
      render: row => formatNumber(row.bonus)
    },
    {
      label: 'Sử dụng',
      id: 'is_used',
      minWidth: 100,
      type: 'checkbox',
      align: 'center'
    },
    { label: 'Mã giao dịch', id: 'tran_code', minWidth: 130 },
    { label: 'Mô tả', id: 'description', minWidth: 170 },
    {
      label: 'Thao tác',
      id: 'functions',
      align: 'right',
      render: item => renderButtonFunction(item)
    }
  ];

  const columnsCoupon = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 20 },
    { label: 'Số điện thoại', id: 'mobile', minWidth: 100 },
    {
      label: 'Giá trị khuyến mãi',
      id: 'amount',
      minWidth: 100,
      render: row => {
        const { amount, coupon_is_percent } = row;
        return coupon_is_percent ? amount + '%' : formatNumber(amount);
      }
    },
    {
      label: 'Sử dụng',
      id: 'is_used',
      minWidth: 100,
      type: 'checkbox',
      align: 'center'
    },
    { label: 'Mã khuyến mãi', id: 'coupon', minWidth: 130 },
    {
      label: 'Ngày hết hạn',
      id: 'coupon_expired_date',
      minWidth: 130,
      type: 'datetime'
    },
    {
      label: 'Phần trăm',
      id: 'coupon_is_percent',
      minWidth: 100,
      type: 'checkbox',
      align: 'center'
    },
    { label: 'Mô tả', id: 'description', minWidth: 170 },
    {
      label: 'Thao tác',
      id: 'functions',
      align: 'right',
      render: item => renderButtonFunction(item)
    }
  ];

  const renderContent = () => {
    return (
      <>
        <Stack
          direction="column"
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mt={1}
        >
          <SelectFilter
            label="Website"
            value={watch('site_id')}
            onChange={v => setValue('site_id', v)}
            dataSource={siteOptions}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={rewards}
            label="Chương trình thưởng"
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={v => setValue('reward_id', v || 0)}
            value={watch('reward_id')}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Loại"
            value={watch('type_id')}
            onChange={v => setValue('type_id', v)}
            dataSource={promotionTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Sử dụng"
            value={watch('is_used')}
            onChange={v => setValue('is_used', v)}
            dataSource={isUseOptions}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Loại ngày"
            value={watch('date_filter')}
            onChange={v => setValue('date_filter', v)}
            dataSource={dateTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <FormControl>
            <DateFilterForm
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={'column'}
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          </FormControl>
        </Stack>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>{`${resources.promotion.pageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Dialog
          fullWidth={isMobile ? false : true}
          fullScreen={isMobile ? true : false}
          scroll="body"
          open={openFilter}
          onClose={handleCloseFilter}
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
                    onClick={handleCloseFilter}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : (
                  <div></div>
                )}

                <Typography
                  variant="h6"
                  sx={{ padding: '6px 8px' }}
                  fontWeight="bold"
                >
                  Bộ lọc
                </Typography>

                <Typography
                  component="span"
                  onClick={() => handleFilterModal(true)}
                  variant="subtitle1"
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

            <DialogContent sx={{ maxHeight: 450 }}>
              {renderContent()}
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center' }}>
              <CustomButton
                content="Áp dụng"
                width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
                onClick={() => {
                  handleFilterModal(false);
                }}
                sx={{ borderRadius: '24px' }}
              />
            </DialogActions>
          </Stack>
        </Dialog>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={{ xs: 'column', sm: 'row', md: 'row' }}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            mb={1}
          >
            <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
              <FilterButton onClick={() => handleOpenModal()} />

              <FormControl
                sx={
                  !isMobile ? defaultSx : { width: '100%', background: 'white' }
                }
              >
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Số điện thoại"
                      size={defaultSize}
                    />
                  )}
                />
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
              <CustomButton
                content="Tìm kiếm"
                type="submit"
                theme="buttonSearchSm"
              />

              <CustomButton
                content="Thêm mới"
                theme="buttonCreateSm"
                onClick={onAdd}
              />

              {typeId === PromotionType.Deposit ? (
                <CustomButton
                  content="Nạp khuyến mãi đồng loạt"
                  theme="buttonCreateSm"
                  sx={{
                    background: 'red',
                    width: 'fit-content',
                    ':hover': { color: 'white', background: '#E0144C' }
                  }}
                  onClick={bulkDeposit}
                />
              ) : typeId === PromotionType.CreateCoupon ? (
                <CustomButton
                  content="Tạo mã thưởng đồng loạt"
                  theme="buttonCreateSm"
                  sx={{
                    background: 'red',
                    width: 'fit-content',
                    ':hover': { color: 'white', background: '#E0144C' }
                  }}
                  onClick={bulkCreateCoupon}
                />
              ) : (
                ''
              )}
            </Stack>
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            rows={promotions}
            columns={
              typeId === PromotionType.Deposit ? columnsDeposit : columnsCoupon
            }
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={handleChange()}
          />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmDelete}
        data={idForUpdate}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />

      <Confirmation
        title="Xác nhận tiếp tục"
        content={ConfirmMessage[typeId]}
        open={openConfirmContinue}
        onConfirm={onConfirmContinue}
        onCancel={onCancelContinue}
      />

      {/** Popup Detail */}
      <Dialog open={openDetail} onClose={handleCloseDetail} fullWidth>
        <DialogTitle>
          <BreadCrumb options={BC_data_detail} />
        </DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>Số điện thoại: {promotion.mobile}</Typography>
              {typeId === PromotionType.Deposit ? (
                <>
                  <Typography>
                    Số tiền: {formatNumber(promotion.amount)}
                  </Typography>
                  <Typography>
                    Số tiền thưởng: {formatNumber(promotion.bonus)}
                  </Typography>
                </>
              ) : (
                <>
                  <Typography>
                    Giá trị khuyến mãi: {formatNumber(promotion.amount)}
                  </Typography>

                  <Typography>
                    Phần trăm:
                    <Checkbox
                      checked={promotion.coupon_is_percent ? true : false}
                    />
                  </Typography>
                </>
              )}

              <Typography>
                Loại:{' '}
                {promotionTypes.find(x => x.value === promotion.type_id)?.label}
              </Typography>

              <Typography>
                Chương trình thưởng:{' '}
                {rewards?.find(x => x.id === promotion.reward_id)?.name}
              </Typography>
            </Stack>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              {typeId === PromotionType.Deposit ? (
                <>
                  <Typography>Mã giao dịch: {promotion.tran_code}</Typography>
                </>
              ) : (
                <>
                  <Typography>Mã khuyến mãi: {promotion.coupon}</Typography>
                  <Typography>
                    Ngày hết hạn:{' '}
                    {formatDateTime(promotion.coupon_expired_date)}
                  </Typography>
                </>
              )}

              <Typography>
                Sử dụng:
                <Checkbox checked={promotion.is_used ? true : false} />
              </Typography>
              <Typography>Mô tả: {promotion.description}</Typography>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Promotions;
