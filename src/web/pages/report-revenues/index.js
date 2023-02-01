import {
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl,
  Autocomplete,
  Button,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
  Typography
} from '@mui/material';
import { memo, useEffect, useMemo, useState, useRef } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { reportRevenueAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import {
  BackdropLoading,
  Modal,
  SimpleButtonGroup,
  SelectFilter
} from 'components/common';
import { downloadLink } from 'utils/download';
import { DateFilterForm } from 'components/common/date-filter';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import {
  DATE_RANGE_TYPES,
  CellTypes,
  MSG_TYPES,
  parseHashLocation,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth,
  FilterKeys
} from 'utils';
import { UrlConst } from 'resources';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { StatisticAgent } from 'components/agents/statistics';
import {
  Box,
  BreadCrumb,
  Page,
  EachRowFilterWrapper,
  ButtonFilterWrapper
} from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { tenDaysAgo } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import {
  RemoveAgentConfirmation,
  ReviewAgentConfirmation,
  CommissionAgentConfirmation
} from 'components/agents/listing';
import { useIsMobile } from 'hooks';
import FilterButton from 'components/common/filter-button';
import { parse } from 'query-string';

const defaultSx = { width: 250, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSize = 'small';

const defaultCompact = [{ request_id: 0, user_name: 'Tất cả' }];

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  key_date: 1,
  request_id: '',
  start_date: '',
  end_date: '',
  offset: 0,
  limit: defaultLimit
};

const ReportRevenues = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const currentParamsRef = useRef({});

  const getUsernameById = useGetUsernameById();
  const isMobile = useIsMobile();
  const { compactCpanels, self } = useSelector(state => state.user);
  const curDate = new Date();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  // Useform
  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const {
    getReportRevenues: {
      total,
      loading,
      message: getReportRevenuesMessage,
      reportRevenuesItems: reportRevenues
    }
  } = useSelector(state => state.reportRevenue);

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
                  user_name: row.user_name,
                  start_date: rangeDate.beginDate,
                  end_date: rangeDate.endDate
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
      { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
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
        id: 'code',
        label: 'Mã nhân viên',
        minWidth: 90
      },
      {
        id: 'amount',
        type: CellTypes.Money,
        label: 'Doanh thu',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'convert_rate',
        label: 'Số chuyển đổi',
        align: 'center',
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

  useEffect(() => {
    let dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.ReportRevenues)
    );

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: formatDateTime(dataFilter.start_date, dateOnlyFormat),
        endDate: formatDateTime(dataFilter.end_date, dateOnlyFormat)
      });
      const params = getValues();
      filterData(params, params.offset, params.limit);
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const handleFilterModal = () => {
    let params = getValues();
    filterData(params, 0, defaultLimit);
  };

  function pageChangeHandler() {
    let params = getValues();
    return v => filterData(params, (v - 1) * defaultLimit, defaultLimit);
  }

  const filterData = (params, offset, limit) => {
    if (offset < 0) offset = 0;

    params = { ...params, offset: offset, limit: limit };
    reset({ ...params, offset: offset, limit: limit });

    router.push({ pathname: '/report-revenues', hash: stringify(params) });
    dispatch(reportRevenueAction.getReportRevenues.request(params));
    localStorage.setItem(FilterKeys.ReportRevenues, JSON.stringify(params));
  };

  function handleDownload() {
    var params = getValues();
    const start_date = params.start_date;
    const end_date = params.end_date;
    currentParamsRef.current = params;
    downloadLink(
      IDENTITY_API_URL +
        'exports/report-revenues?' +
        stringify(currentParamsRef.current),
      'Thống kê doanh thu [từ ' + start_date + ' đến ' + end_date + '].xlsx'
    );
  }

  const renderContent = () => {
    return (
      <Stack mb={1} alignItems={isMobile ? 'center' : ''} sx={{ gap: 2 }}>
        <DateFilterForm
          size={defaultSize}
          width={defaultSx.width}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          direction="row"
          value={rangeDate}
          onChange={setRangeDate}
        />
        <Stack direction="row" sx={{ gap: 2 }}>
          <Autocomplete
            id="request_id"
            name="request_id"
            options={[...defaultCompact, ...compactCpanels]}
            defaultValue={
              self.is_operator
                ? { id: 0, user_name: 'Tất cả' }
                : { id: self.id, user_name: self.user_name }
            }
            renderInput={params => (
              <TextField {...params} label="Nhân viên" variant="outlined" />
            )}
            getOptionLabel={option => option.user_name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            style={defaultSx}
            size={defaultSize}
            disabled={self.is_operator ? false : true}
            onChange={(_event, newCompactCpanels) => {
              if (newCompactCpanels) {
                setValue('request_id', newCompactCpanels.id);
              }
            }}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            showOnlyStartIcon={isMobile}
            onClick={handleFilterModal}
          />

          <CustomButton
            width={70}
            onClick={handleDownload}
            disabled={reportRevenues.length === 0 ? true : false}
            content={<FileDownloadIcon />}
          />
        </Stack>
      </Stack>
    );
  };
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Thống kê doanh thu nhận hoa hồng' }]} />
      }
    >
      {renderContent()}
      <BackdropLoading loading={loading} />
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          total={total}
          columns={columns}
          rows={reportRevenues}
          page={1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)}
          count={Math.ceil(total / defaultLimit)}
          onPageChange={pageChangeHandler('page')}
        />
      </Box>
    </Page>
  );
};

export default memo(ReportRevenues);
