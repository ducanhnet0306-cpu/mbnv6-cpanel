import FileDownloadIcon from '@mui/icons-material/FileDownload';
import {
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack
} from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  SelectFilter,
  CollapseList,
  CustomButton
} from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { couponAction, promotionStatisticAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import {
  CellTypes,
  formatOnlyNumber,
  websites,
  PromotionType,
  FilterKeys
} from 'utils';
import { downloadLink } from 'utils/download';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const defaultLimit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = 2;
const BC_data = [{ label: 'Thống kê nạp thưởng đồng loạt' }];
const siteOptions = [...websites];

const schema = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  reward_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn chương trình thưởng'),
  type_id: yup.string().required('Bạn chưa chọn loại')
});

const promotionTypesMuaBan = [
  { value: PromotionType.Deposit, label: 'Nạp khuyến mãi' },
  { value: PromotionType.CreateCoupon, label: 'Tạo mã thưởng' }
];

const promotionTypesMogi = [
  { value: PromotionType.Deposit, label: 'Nạp khuyến mãi' }
];

const defaultValues = {
  site_id: '',
  reward_id: '',
  type_id: '',
  is_bonus: '',
  bonus_type: '',
  offset: 0,
  limit: defaultLimit
};

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { promotionStatistics, loading, message, totalList } = useSelector(
    state => state.promotionStatistic
  );

  const {
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { getRewards } = useSelector(x => x.coupon);
  const { rewards } = getRewards;

  // Effects.
  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PromotionStatistics)
    );
    reset({ ...dataFilter });
    if (dataFilter) {
      delete dataFilter.bonus_type;
      router.push(
        { pathname: '/promotion-statistic', hash: stringify(dataFilter) },
        undefined,
        {
          shallow: true
        }
      );
    }
    dispatch(
      promotionStatisticAction.getPromotionStatistics.request({ ...dataFilter })
    );

    dispatch(
      promotionStatisticAction.getTotalPromotionStatistics.request({
        ...dataFilter
      })
    );
  }, []);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  useEffect(() => {
    dispatch(couponAction.getRewards.request());

    return () => dispatch(couponAction.resetState);
  }, []);

  // Set value của type_id khi site_id === 2
  useEffect(() => {
    if (watch('site_id') === 2) {
      setValue('type_id', PromotionType.Deposit);
    }
  }, [watch('site_id')]);

  // Functions.
  const getPromotionStatistics = ({
    site_id,
    reward_id,
    type_id,
    is_bonus,
    offset,
    limit,
    isTotal = true
  }) => {
    const data = getValues();

    if (offset < 0) offset = 0;

    setValue('offset', offset);

    router.push(
      {
        pathname: '/promotion-statistic',
        hash: stringify({
          site_id,
          reward_id,
          type_id,
          is_bonus,
          limit,
          offset
        })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      promotionStatisticAction.getPromotionStatistics.request({
        site_id,
        reward_id,
        type_id,
        is_bonus,
        limit,
        offset
      })
    );
    if (isTotal) {
      dispatch(
        promotionStatisticAction.getTotalPromotionStatistics.request({
          site_id,
          reward_id,
          type_id,
          is_bonus,
          limit,
          offset
        })
      );
    }

    localStorage.setItem(
      FilterKeys.PromotionStatistics,
      JSON.stringify({ ...data })
    );
  };

  //onSubmit
  const onSubmit = () => {
    const data = getValues();
    getPromotionStatistics({
      site_id: data.site_id,
      reward_id: data.reward_id,
      type_id: data.type_id,
      is_bonus: data.is_bonus,
      limit: defaultLimit,
      offset: 0
    });
  };

  const handleChange = () => {
    const data = getValues();
    return v =>
      getPromotionStatistics({
        site_id: data.site_id,
        reward_id: data.reward_id,
        type_id: data.type_id,
        is_bonus: data.is_bonus,
        limit: defaultLimit,
        offset: (v - 1) * defaultLimit,
        isTotal: false
      });
  };

  const handleClean = () => {
    dispatch(promotionStatisticAction.cleanMessage());
  };

  function handleDownload() {
    const data = getValues();
    downloadLink(
      IDENTITY_API_URL +
        'exports/promotion-statistics?' +
        stringify({ ...data }),
      'Thống kê nạp thưởng đồng loạt.xlsx'
    );
  }

  function handleChangeInitTypeValue(e) {
    const { value } = e.target;
    if (value === 'Nạp TKC') {
      setValue('is_bonus', false);
      setValue('bonus_type', value);
    }
    if (value === 'Nạp TKKM') {
      setValue('is_bonus', true);
      setValue('bonus_type', value);
    }
  }

  const RECORDCOLUMN = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
      {
        id: 'amount',
        type: CellTypes.Money,
        label: 'Thưởng',
        minWidth: 90
      },
      {
        id: 'user_quantity',
        label: 'Số khách',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'quantity',
        label: 'Số lượng',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'amount_total',
        type: CellTypes.Money,
        label: 'Tổng tiền',
        minWidth: 130,
        align: 'right'
      }
    ];
  }, [router]);

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box fullWidth>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={defaultSpacing}
            alignItems="center"
          >
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <SelectFilter
                  {...field}
                  label="Website"
                  dataSource={siteOptions}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors.site_id}
                  errorMessage={errors.site_id?.message}
                />
              )}
            />

            <Controller
              name="reward_id"
              control={control}
              render={({ field }) => (
                <ComboBox
                  {...field}
                  labelAttribute="name"
                  valueAttribute="id"
                  options={rewards}
                  label="Chương trình thưởng"
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.reward_id}
                  helperText={errors.reward_id ? errors.reward_id?.message : ''}
                />
              )}
            />

            <Controller
              name="type_id"
              control={control}
              render={({ field }) => (
                <SelectFilter
                  {...field}
                  label="Loại"
                  dataSource={
                    watch('site_id') === 2
                      ? promotionTypesMogi
                      : promotionTypesMuaBan
                  }
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors.type_id}
                  errorMessage={errors.type_id?.message}
                />
              )}
            />
            {watch('type_id') === 1 ? (
              <FormControl>
                <RadioGroup
                  row
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="row-radio-buttons-group"
                  defaultValue={watch('bonus_type') || 'Nạp TKC'}
                  onChange={handleChangeInitTypeValue}
                >
                  <FormControlLabel
                    value="Nạp TKC"
                    control={<Radio />}
                    label="TKC"
                  />
                  <FormControlLabel
                    value="Nạp TKKM"
                    control={<Radio />}
                    label="TKKM"
                  />
                </RadioGroup>
              </FormControl>
            ) : null}
          </Stack>
          <Stack
            direction="row"
            justifyContent={isMobile ? 'center' : null}
            spacing={defaultSpacing}
            mt={2}
          >
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              type="submit"
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={!promotionStatistics}
              content={<FileDownloadIcon />}
            />
          </Stack>
        </Box>
      </form>
      {Object.keys(totalList).length !== 0 && (
        <Box fullWidth>
          <StatisticInfo result={totalList} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          columns={RECORDCOLUMN}
          rows={promotionStatistics}
          count={Math.ceil(totalList?.total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          total={totalList?.total}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading loading={loading} />
    </Page>
  );
}

const INFOCOLUMNS = [
  {
    id: 'total',
    label: '',
    minWidth: 120,
    labelTotal: 'Tổng'
  },
  {
    id: 'user_total',
    label: 'Tổng số lượng khách',
    format: formatOnlyNumber,
    minWidth: 100,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'quantity_total',
    format: formatOnlyNumber,
    label: 'Tổng số lượng',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'amount_total',
    format: formatOnlyNumber,
    label: 'Tổng tiền',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  }
];

function StatisticInfo({ result: total }) {
  const sx = { fontWeight: 'bold' };
  const rows = useMemo(() => {
    if (!total) return [];
    return [
      {
        id: '',
        name: 'Tổng',
        user_total: total.user_total,
        quantity_total: total.quantity_total,
        amount_total: total.amount_total,
        sx
      }
    ];
  }, [total]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS} rows={rows} />
    </CollapseList>
  );
}
