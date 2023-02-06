import { Page, BreadCrumb, Box } from 'components/layout/common';
import { parse } from 'query-string';
import { CollapseList, BackdropLoading } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import { memo, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import {
  CellTypes,
  formatDateTime,
  dateOnlyFormat,
  formatOnlyNumber
} from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import { reportRevenueAction } from 'redux/actions';

const defaultLimit = 20;

const defaultValues = {
  offset: 0,
  limit: defaultLimit
};

const ReportRevenuesDetail = () => {
  const { user_id, user_name, start_date, end_date } = parse(location.hash, {
    parseNumbers: true
  });
  const BC_data = [
    { uri: '/report-revenues', label: 'Thống kê doanh thu nhận hoa hồng' },
    { label: `Chi tiết thống kê doanh thu của nhân viên ${user_name}` }
  ];
  const dispatch = useDispatch();
  const { getValues, reset } = useForm({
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
      user_name: user_name,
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
        id: 'user_name',
        label: 'Tên tài khoản',
        minWidth: 90
      },
      {
        id: 'convert_rate',
        label: 'Số chuyển đổi',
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
        id: 'mb_revenues',
        type: CellTypes.Money,
        label: 'Doanh thu Mua Bán',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'mogi_revenues',
        type: CellTypes.Money,
        label: 'Doanh thu Mogi',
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
    dispatch(reportRevenueAction.getReportRevenueDetails.request(params));
  };
  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <BackdropLoading loading={loading} />
      {totals && (
        <Box
          fullWidth
          style={{ marginBottom: 10, overflow: 'visible', marginTop: 30 }}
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
  const INFOCOLUMNSTOTALS = [
    {
      id: 'deposit_total',
      label: 'Tổng nạp',
      minWidth: 100,
      format: formatOnlyNumber,
      align: 'center'
    },
    {
      id: 'undeposit_total',
      label: 'Tổng Hủy',
      minWidth: 100,
      align: 'center'
    },
    {
      id: 'mb_revenues_total',
      format: formatOnlyNumber,
      label: 'Tổng doanh thu Mua Bán',
      minWidth: 100,
      align: 'center'
    },
    {
      id: 'mogi_revenues_total',
      label: 'Tổng doanh thu Mogi',
      minWidth: 100,
      format: formatOnlyNumber,
      align: 'center'
    },
    {
      id: 'revenues_total_all',
      label: 'Doanh thu tổng',
      minWidth: 100,
      format: formatOnlyNumber,
      align: 'center'
    }
  ];

  const rows = useMemo(() => {
    if (!totals) return [];
    const totalsList = [
      {
        deposit_total: totals.deposit_total,
        undeposit_total: totals.undeposit_total,
        mb_revenues_total: totals.mb_revenues_total,
        mogi_revenues_total: totals.mogi_revenues_total,
        revenues_total_all: totals.revenues_total_all
      }
    ];
    return totalsList;
  }, [totals]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNSTOTALS} rows={rows} />
    </CollapseList>
  );
};

export default memo(ReportRevenuesDetail);
