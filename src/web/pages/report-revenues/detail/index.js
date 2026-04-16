import { Page, BreadCrumb, Box } from 'components/layout/common';
import { CollapseList, BackdropLoading } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import { memo, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  CellTypes,
  formatDateTime,
  dateOnlyFormat,
  formatOnlyNumber
} from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import { reportRevenueAction } from 'redux/actions';
import {
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import CustomButton from 'components/common/custom-button';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';

const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  site_id: 0,
  phone: ''
};

const siteTypes = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Mua bán'
  },
  {
    value: 2,
    label: 'Mogi'
  },
  {
    value: 3,
    label: 'Việc làm'
  }
];

const ReportRevenuesDetail = () => {
  const { user_id, full_name, start_date, end_date } = parse(location.hash, {
    parseNumbers: true
  });
  const BC_data = [
    { uri: '/report-revenues', label: 'Thống kê doanh thu nhận hoa hồng' },
    { label: `Chi tiết thống kê doanh thu của nhân viên ${full_name}` }
  ];
  const router = useRouter();

  const dispatch = useDispatch();
  const { getValues, reset, control } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });
  const {
    getReportRevenueDetails: { loading, items, totals, total }
  } = useSelector(state => state.reportRevenue);

  useEffect(() => {
    dispatch(
      reportRevenueAction.getReportRevenueDetails.request({
        user_id: parseInt(user_id),
        start_date: formatDateTime(start_date, dateOnlyFormat),
        end_date: formatDateTime(end_date, dateOnlyFormat)
      })
    );
    reset({
      ...defaultValues,
      user_id: user_id,
      full_name: full_name,
      start_date: formatDateTime(start_date, dateOnlyFormat),
      end_date: formatDateTime(end_date, dateOnlyFormat)
    });
  }, []);

  const columns = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
      {
        id: 'phone',
        label: 'Số điện thoại',
        minWidth: 90
      },
      {
        id: 'site',
        label: 'Site',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'deposit',
        type: CellTypes.Money,
        label: 'Số tiền nạp',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'undeposit',
        type: CellTypes.Money,
        label: 'Số tiền hủy',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'revenues_total',
        type: CellTypes.Money,
        label: 'Tổng doanh thu',
        align: 'right',
        minWidth: 90
      }
    ];
  }, []);

  const pageChangeHandler = () => {
    let params = getValues();
    return v => filterData(params, (v - 1) * defaultLimit, defaultLimit);
  };
  const filterData = (params, offset, limit) => {
    if (offset < 0) offset = 0;
    params = { ...params, offset: offset, limit: limit };
    reset({ ...params, offset: offset, limit: limit });
    router.push({
      pathname: '/report-revenues/detail',
      hash: stringify(params)
    });
    dispatch(reportRevenueAction.getReportRevenueDetails.request(params));
  };
  const handleFilterModal = () => {
    let params = getValues();
    filterData(params, 0, defaultLimit);
  };
  const renderContent = () => {
    return (
      <Stack mb={1} sx={{ gap: 2, marginTop: 2 }}>
        <Stack direction="row" sx={{ gap: 2 }}>
          <FormControl sx={defaultSx}>
            <InputLabel id="site_id_label">Website</InputLabel>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Website"
                  variant="outlined"
                  size={defaultSize}
                >
                  {siteTypes.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                sx={defaultSx}
                id="phone"
                label="Số điện thoại"
                size={defaultSize}
              />
            )}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            onClick={handleFilterModal}
          />
        </Stack>
      </Stack>
    );
  };

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      {renderContent()}
      <BackdropLoading loading={loading} />
      {totals && (
        <Box
          fullWidth
          style={{ marginBottom: 10, overflow: 'visible', marginTop: 10 }}
        >
          <TotalsInfo2 result={totals} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible', marginTop: 20 }}
      >
        {items && (
          <SimpleTable
            total={total}
            columns={columns}
            rows={items}
            page={1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            onPageChange={pageChangeHandler('page')}
          />
        )}
      </Box>
    </Page>
  );
};

const TotalsInfo2 = ({ result: totals }) => {
  const SITE_TYPE = [
    { value: 1, label: 'Muaban' },
    { value: 2, label: 'Mogi' },
    { value: 3, label: 'Vieclam' },
    { value: 10, label: 'Tổng cộng' }
  ];
  const INFOCOLUMNSTOTALS = [
    {
      id: 'name',
      label: 'Site',
      minWidth: 120,
      align: 'left'
    },
    {
      id: 'deposit',
      label: 'Tổng nạp',
      minWidth: 100,
      align: 'right',
      format: formatOnlyNumber
    },
    {
      id: 'undeposit',
      label: 'Tổng hủy',
      minWidth: 100,
      align: 'right',
      format: formatOnlyNumber
    },
    {
      id: 'revenues_total',
      label: 'Doanh thu tổng',
      minWidth: 100,
      format: formatOnlyNumber,
      align: 'right'
    }
  ];

  const rows = useMemo(() => {
    if (!totals) return [];

    return SITE_TYPE.map(x => {
      const TOTAL = 10;
      const sx = x.value === TOTAL ? { fontWeight: 'bold' } : {};
      if (x.value == 1) {
        return {
          id: x.value,
          name: x.label,
          deposit: totals?.mb_deposit || 0,
          undeposit: totals?.mb_undeposit || 0,
          revenues_total: totals?.mb_revenues_total || 0,
          sx
        };
      } else if (x.value == 2) {
        return {
          id: x.value,
          name: x.label,
          deposit: totals?.mogi_deposit || 0,
          undeposit: totals?.mogi_undeposit || 0,
          revenues_total: totals?.mogi_revenues_total || 0,
          sx
        };
      } else if (x.value == 3) {
        return {
          id: x.value,
          name: x.label,
          deposit: totals?.vln_deposit || 0,
          undeposit: totals?.vln_undeposit || 0,
          revenues_total: totals?.vln_revenues_total || 0,
          sx
        };
      } else {
        return {
          id: x.value,
          name: x.label,
          deposit: totals?.deposit_total || 0,
          undeposit: totals?.undeposit_total || 0,
          revenues_total: totals?.revenues_total_all || 0,
          sx
        };
      }
    });
  }, [totals]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNSTOTALS} rows={rows} />
    </CollapseList>
  );
};

export default memo(ReportRevenuesDetail);
