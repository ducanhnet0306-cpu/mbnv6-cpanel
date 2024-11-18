import { Stack } from '@mui/material';
import { memo, useEffect, useMemo, useState, useRef } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { reportRevenueAction } from 'redux/actions';
import { useForm } from 'react-hook-form';
import {
  BackdropLoading,
  NVCSSelection,
  CollapseList
} from 'components/common';
import { downloadLink } from 'utils/download';
import { DateFilterForm } from 'components/common/date-filter';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import {
  DATE_RANGE_TYPES,
  CellTypes,
  formatDateTime,
  dateOnlyFormat,
  FilterKeys
} from 'utils';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { tenDaysAgo } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import { useIsMobile } from 'hooks';

const defaultSx = { width: 250, background: 'white' };
const defaultGroupSx = { width: 350, background: 'white' };
const defaultLimit = 20;
const defaultSize = 'small';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  key_date: 1,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  offset: 0,
  limit: defaultLimit
};

const ReportRevenues = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const currentParamsRef = useRef({});

  const getUsernameById = useGetUsernameById();
  const isMobile = useIsMobile();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [totalDetail, setTotalDetail] = useState([]);
  // Useform
  const { reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const { getReportRevenues, message, total, loading, totals } = useSelector(
    state => state.reportRevenue
  );

  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    localStorage.removeItem(FilterKeys.ReportRevenues);
  }, []);

  useEffect(() => {
    let dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.ReportRevenues)
    );
    const params = getValues();
    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: formatDateTime(dataFilter.start_date, dateOnlyFormat),
        endDate: formatDateTime(dataFilter.end_date, dateOnlyFormat)
      });
      filterData(dataFilter, dataFilter.offset, dataFilter.limit);
    } else {
      filterData(params, params.offset, params.limit);
    }
  }, []);

  useEffect(() => {
    let { content, type } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }
  }, [message]);

  useEffect(() => {
    handleCleanMessage();
  }, []);

  useEffect(() => {
    let totalArray = [{ type: 'Tổng cộng' }];
    if (Object.keys(totals).length > 0) {
      totalArray[0] = { ...totalArray[0], ...totals };
      setTotalDetail(totalArray);
    }
  }, [totals]);

  const handleFilterModal = () => {
    let params = getValues();
    filterData(params, 0, defaultLimit);
  };

  function pageChangeHandler() {
    const data = getValues();
    const params = {
      ...data,
      manage_id: data.manage_data?.manage_id,
      manage_group_id: data.manage_data?.manage_group_id
    };
    return v => filterData(params, (v - 1) * defaultLimit, defaultLimit);
  }

  const filterData = (params, offset, limit) => {
    if (offset < 0) offset = 0;
    setValue('offset', offset);

    let builtParams = {
      ...params,
      offset: offset,
      limit: limit,
      manage_id: params.manage_data?.manage_id,
      manage_group_id: params.manage_data?.manage_group_id
    };

    dispatch(reportRevenueAction.getReportRevenues.request(builtParams));
    localStorage.setItem(
      FilterKeys.ReportRevenues,
      JSON.stringify(builtParams)
    );
  };

  const handleCleanMessage = () => {
    dispatch(reportRevenueAction.clearAllReportRevenues());
  };

  function handleDownload() {
    var data = getValues();
    const start_date = data.start_date;
    const end_date = data.end_date;

    const params = {
      ...data,
      manage_id: data.manage_data?.manage_id,
      manage_group_id: data.manage_data?.manage_group_id
    };

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/report-revenues?' +
        stringify(currentParamsRef.current),
      'Thống kê doanh thu [từ ' + start_date + ' đến ' + end_date + '].xlsx'
    );
  }

  const renderButtonFunction = row => {
    return (
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="center"
      >
        <CustomButton
          content="Chi tiết"
          sx={{ background: '#0096FF' }}
          onClick={() =>
            router.push(
              {
                pathname: '/report-revenues/detail',
                hash: stringify({
                  user_id: row.user_id,
                  full_name: row.full_name,
                  start_date: watch('start_date'),
                  end_date: watch('end_date')
                })
              },
              null,
              { shallow: true }
            )
          }
        />
      </Stack>
    );
  };

  // define column of table
  const columns = useMemo(() => {
    return [
      {
        id: 'crm_role',
        label: 'Nhóm',
        minWidth: 90
      },
      {
        id: 'code',
        label: 'Mã NV',
        minWidth: 90
      },
      {
        id: 'user_name',
        label: 'Tên tài khoản',
        minWidth: 90
      },
      {
        id: 'full_name',
        label: 'Tên nhân viên',
        minWidth: 90
      },
      {
        id: 'org_commission_amount',
        type: CellTypes.Money,
        label: 'Xác minh DN',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'convert_rate',
        label: 'Số chuyển đổi',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'amount',
        type: CellTypes.Money,
        label: 'Nạp từ NV',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'revenues_total',
        type: CellTypes.Money,
        label: 'Tổng nạp',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'function',
        label: 'Thao tác',
        minWidth: 100,
        width: 100,
        align: 'right',
        render: row => renderButtonFunction(row)
      }
    ];
  }, [router, getUsernameById]);

  const totalColumns = useMemo(() => {
    return [
      { id: 'type', label: '#', minWidth: 90 },
      {
        id: 'org_commission_amount_total',
        type: CellTypes.Money,
        label: 'Tổng xác minh DN',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'convert_rate',
        label: 'Số chuyển đổi',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'amount_total',
        type: CellTypes.Money,
        label: 'Nạp từ nhân viên',
        align: 'center',
        minWidth: 90
      },
      {
        id: 'revenues_total',
        type: CellTypes.Money,
        label: 'Tổng nạp',
        align: 'center',
        minWidth: 90
      }
    ];
  }, [router, getUsernameById]);

  const renderContent = () => {
    return (
      <Stack
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems={isMobile && 'center'}
      >
        <DateFilterForm
          size={defaultSize}
          sx={defaultSx}
          width={defaultSx.width}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          direction={isMobile ? 'column' : 'row'}
          value={rangeDate}
          onChange={setRangeDate}
        />

        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
        >
          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size={defaultSize}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
            managerGroupSx={isMobile ? defaultSx : defaultGroupSx}
          />

          <Stack
            direction="row"
            spacing={{ xs: 1, sm: 2, md: 2 }}
            justifyContent="space-between"
          >
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
              onClick={handleFilterModal}
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={
                getReportRevenues && getReportRevenues.length === 0
                  ? true
                  : false
              }
              content={<FileDownloadIcon />}
            />
          </Stack>
        </Stack>
      </Stack>
    );
  };
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Thống kê nạp tiền sale' }]} />
      }
    >
      {renderContent()}
      <BackdropLoading loading={loading} />
      {totalDetail.length > 0 && getReportRevenues.length > 0 && (
        <Box fullWidth style={{ marginTop: 15, overflow: 'visible' }}>
          <CollapseList title="Tổng">
            <SimpleTable columns={totalColumns} rows={totalDetail} />
          </CollapseList>
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, marginTop: 8, overflow: 'visible' }}
      >
        {getReportRevenues && getReportRevenues.length != 0 && (
          <SimpleTable
            total={total}
            columns={columns}
            rows={getReportRevenues}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            onPageChange={pageChangeHandler()}
          />
        )}
      </Box>
    </Page>
  );
};

export default memo(ReportRevenues);
