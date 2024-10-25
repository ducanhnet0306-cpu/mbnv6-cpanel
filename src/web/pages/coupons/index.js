import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  Modal,
  NVCSSelection,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { couponAction } from 'redux/actions';
import {
  CellTypes,
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  formatDateTime,
  getPageInfo,
  MSG_TYPES,
  parseHashLocation
} from 'utils';

const defaultLimit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = { xs: 1, sm: 2, md: 2 };
const NameAttribute = { value: 'id', label: 'name' };
const BC_data = [{ label: 'Danh sách mã thưởng của tôi' }];

// define hardcode data
const KeywordTypes = [
  { value: 'phone', label: 'Số điện thoại' },
  { value: 'code', label: 'Mã thưởng' }
];
const UseTypes = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Cá nhân' },
  { value: '2', label: 'Dùng chung' }
];
const DateTypes = [
  { value: 'create', label: 'Ngày tạo' },
  { value: 'use', label: 'Ngày sử dụng' },
  { value: 'expire', label: 'Ngày hết hạn' }
];

const Status = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Chưa sử dụng' },
  { value: '2', label: 'Đã sử dụng' }
];

const SiteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { label: 'Vieclam.net', value: 3 }
];

const defaultPage = {
  page: 0,
  pageCount: 0
};

const defaultValues = {
  keyword: '',
  keyword_type: KeywordTypes[0].value,
  manage_data: { type: 0, manage_id: NaN },
  use_type: UseTypes[0].value,
  date_type: DateTypes[0].value,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: '',
  end_date: '',
  site_id: 1,
  reward_id: 0,
  reward_type_id: 0,
  status: Status[0].value,
  offset: 0,
  limit: defaultLimit
};

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

export default function Coupons() {
  const router = useRouter();

  const dispatch = useDispatch();

  const [pageInfo, setPageInfo] = useState(defaultPage);

  const isMobile = useIsMobile();
  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
  const [oldFilter, setOldFilter] = useState(null);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const {
    getCoupons,
    getRewards,
    getRewardTypes,
    activeCoupon,
    getTotalCoupons
  } = useSelector(x => x.coupon);

  const { result: rewards } = getRewards;
  const { result: reward_types } = getRewardTypes;
  const { result } = getCoupons;

  const { total } = getTotalCoupons;

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues
    // resolver: yupResolver(schema),
    // mode: 'onBlur'
  });

  // Get hash params.
  useEffect(() => {
    if (location.hash) {
      const params = parseHashLocation(location.hash, ['keyword']);
      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
      }

      const values = {
        ...params,
        manage_data: {
          type: +params.manage_type,
          manage_id: +params.manage_id
        }
      };

      reset(values);
      dispatchGetCoupons(values, params.offset, defaultLimit);
      dispatchGetTotal(values);
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    dispatch(couponAction.getRewards.request());
    dispatch(couponAction.getRewardTypes.request());

    return () => dispatch(couponAction.resetState);
  }, []);

  useEffect(() => {
    const offset = watch('offset');
    let pageInfo = getPageInfo(offset, defaultLimit, total);
    setPageInfo(pageInfo);
  }, [total, watch('offset')]);

  // Get coupons message.
  useEffect(() => {
    const { type, content } = getCoupons.message;

    if (content) {
      toast(content, { type });
    }
  }, [getCoupons.message]);

  // Active/Deactive coupon message.
  useEffect(() => {
    const { type, content } = activeCoupon.message;

    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      onSubmit(getValues());
    }
  }, [activeCoupon.message]);

  // Component Ngày tháng.
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  // Define column of table.
  const columns = useMemo(() => {
    function handleActive(id, is_actived) {
      dispatch(couponAction.activeCoupon.request({ id, is_actived }));
    }

    return [
      { id: 'index', label: 'STT', minWidth: 30 },
      { id: 'phone', label: 'Điện thoại', minWidth: 140 },
      { id: 'code', label: 'Mã khuyến mãi', minWidth: 170 },
      { id: 'amount_display', label: 'Giá trị', minWidth: 180 },
      { id: 'used_invoice_code', label: 'Mã hóa đơn', minWidth: 170 },
      {
        id: 'created',
        label: 'Ngày tạo',
        minWidth: 170,
        type: CellTypes.DateTime
      },
      { id: 'used_date', label: 'Sử dụng', type: CellTypes.DateTime },
      { id: 'expired_at', label: 'Hết hạn', type: CellTypes.DateTime },
      { id: 'refer_code', label: 'Mã liên quan', minWidth: 170 },
      {
        id: 'fn',
        label: 'Thao tác',
        minWidth: 180,
        align: 'right',
        render: (row, index) => (
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            {row.is_actived ? (
              <CustomButton
                content="Hủy"
                onClick={() => {
                  handleActive(row.id, false);
                }}
              />
            ) : (
              <CustomButton
                content="Kích hoạt"
                onClick={() => {
                  handleActive(row.id, true);
                }}
              />
            )}

            <CustomButton
              content="Chi tiết"
              onClick={e => {
                e.preventDefault();
                router.push(router.pathname + '/edit#id=' + row.id);
              }}
            />
          </Stack>
        )
      }
    ];
  }, []);

  const onClickAdvancedFilter = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenAdvancedFilter(true);
  };

  const onClickCloseAdvancedFilter = () => {
    reset(oldFilter);
    setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOpenAdvancedFilter(false);
  };

  const resetAdvancedFilter = () => {
    let params = getValues();
    params = {
      ...defaultValues,
      manage_data: watch('manage_data'),
      start_date: defaultRangeDate.beginDate,
      end_date: defaultRangeDate.endDate,
      key_date: defaultRangeDate.keyDate
    };
    setRangeDate(defaultRangeDate);
    reset(params);
  };

  const applyAdvancedFilter = () => {
    const values = getValues();
    onSubmit(values);
    setOpenAdvancedFilter(false);
  };

  const onPageChange = page => {
    let offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    let params = getValues();
    params = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_type: params.manage_data.type
    };

    dispatchGetCoupons(params, offset, defaultLimit);
  };

  const dispatchGetCoupons = (values, offset = 0, limit = defaultLimit) => {
    const requestBody = {
      ...values,
      keyword: values.keyword.trim(),
      offset,
      limit
    };
    router.push('#' + stringify(requestBody), undefined, { shallow: true });
    dispatch(couponAction.getCoupons.request(requestBody));
  };

  const dispatchGetTotal = values => {
    dispatch(
      couponAction.getTotalCoupons.request({
        ...values,
        keyword: values.keyword.trim()
      })
    );
  };

  const onSubmit = values => {
    // Làm phẳng manage_data để gọi api.
    const data = {
      ...values,
      manage_id: values.manage_data.manage_id,
      manage_type: values.manage_data.type
    };

    setValue('offset', 0);

    dispatchGetCoupons(data, 0, defaultLimit);
    dispatchGetTotal(data);
  };

  const renderAdvancedFilter = () => {
    return (
      <Stack spacing={defaultSpacing}>
        <EachRowFilterWrapper isMobile={isMobile}>
          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            // sx={{ flexBasis: minWidth }}
            dataSource={SiteIds}
            label="Website"
            onChange={v => setValue('site_id', v)}
            value={watch('site_id')}
          />

          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size={defaultSize}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
          />
        </EachRowFilterWrapper>

        <EachRowFilterWrapper isMobile={isMobile}>
          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            // sx={{ flexBasis: minWidth }}
            dataSource={DateTypes}
            label="Loại thời gian"
            onChange={v => setValue('date_type', v)}
            value={watch('date_type')}
          />

          <DateFilterForm
            width={defaultSx.width}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            size={defaultSize}
            value={rangeDate}
            onChange={setRangeDate}
          />
        </EachRowFilterWrapper>

        <EachRowFilterWrapper isMobile={isMobile}>
          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            dataSource={UseTypes}
            label="Loại sử dụng"
            onChange={v => setValue('use_type', v)}
            value={watch('use_type')}
          />

          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            dataSource={rewards}
            label="Chương trình thưởng"
            onChange={v => setValue('reward_id', v)}
            value={watch('reward_id')}
            attribute={NameAttribute}
          />

          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            dataSource={reward_types}
            label="Loại mã thưởng"
            onChange={v => setValue('reward_type_id', v)}
            value={watch('reward_type_id')}
            attribute={NameAttribute}
          />

          <SelectFilter
            sx={defaultSx}
            size={defaultSize}
            dataSource={Status}
            label="Trạng thái sử dụng"
            onChange={v => setValue('status', v)}
            value={watch('status')}
          />
        </EachRowFilterWrapper>

        <ButtonFilterWrapper>
          <CustomButton
            content="Xóa bộ lọc"
            hidden={!isMobile}
            onClick={resetAdvancedFilter}
          />
          <CustomButton
            content="Áp dụng"
            hidden={!isMobile}
            onClick={applyAdvancedFilter}
          />
        </ButtonFilterWrapper>
      </Stack>
    );
  };

  const getLoading = () => {
    return getCoupons.loading || activeCoupon.loading;
  };

  return (
    <>
      <Head>
        <title>Danh sách mã thưởng của tôi</title>
      </Head>

      <BackdropLoading loading={getLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ mb: '10px' }}
          onClick={() => router.push(router.pathname + '/add')}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile && (
              <Modal
                mobileFull
                isVisible={openAdvancedFilter}
                isShowButtonClose
                renderHeader={() => <>Bộ lọc</>}
                onClose={onClickCloseAdvancedFilter}
                renderContent={renderAdvancedFilter}
              />
            )}

            <>
              {!isMobile && renderAdvancedFilter()}

              <EachRowFilterWrapper isMobile={isMobile}>
                <SelectFilter
                  sx={defaultSx}
                  size={defaultSize}
                  dataSource={KeywordTypes}
                  label="Loại từ khóa"
                  onChange={v => setValue('keyword_type', v)}
                  value={watch('keyword_type')}
                />

                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={defaultSx}
                      label="Từ khóa"
                      size={defaultSize}
                    />
                  )}
                />

                <ButtonFilterWrapper>
                  <CustomButton
                    type="submit"
                    content="Tìm kiếm"
                    theme="buttonSearchSm"
                    showOnlyStartIcon={isMobile}
                  />

                  <CustomButton
                    content="Bộ lọc"
                    theme="buttonFilterSm"
                    hidden={!isMobile}
                    onClick={onClickAdvancedFilter}
                    showOnlyStartIcon
                  />
                </ButtonFilterWrapper>
              </EachRowFilterWrapper>
            </>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={result}
            count={pageInfo.pageCount}
            page={pageInfo.page}
            onPageChange={onPageChange}
            total={total}
          />
        </Box>
      </Page>
    </>
  );
}
