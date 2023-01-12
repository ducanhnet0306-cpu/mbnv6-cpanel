import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Button, Stack, FormControl, TextField } from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  SelectFilter,
  CollapseList,
  CustomButton
} from 'components/common';
import { firstDay } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { approveStreetStatisticAction } from 'redux/actions';
import {
  CellTypes,
  formatDateTime,
  DATE_RANGE_TYPES,
  formatOnlyNumber,
  dateOnlyFormat,
  getOnlyDate,
  dateStatisticFormat,
  FilterKeys
} from 'utils';
import { downloadLink } from 'utils/download';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { DateFilterForm } from 'components/common';
import { Controller, useForm } from 'react-hook-form';

const limit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = 2;
const defaultLimit = 20;
const BC_data = [{ label: 'Thống kê duyệt đường' }];

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
// const IDENTITY_API_URL ='https://localhost:44339/v1/';

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getApproveStreetStatisticsListing } = useSelector(
    x => x.approveStreetStatistic
  );
  const { result } = getApproveStreetStatisticsListing;

  const currentParamsRef = useRef({});

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const [input, setInput] = useState(() => {
    const { offset } = parse(location.hash);
    return {
      offset: +offset || 0,
      limit
    };
  });

  // Useform
  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    mode: 'onBlur'
  });

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
      input.start_date = rangeDate.beginDate;
      input.end_date = rangeDate.endDate;
      input.key_date = rangeDate.keyDate;
    }
  }, [rangeDate]);

  // Handle error of getApproveStreetStatisticsListing action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getApproveStreetStatisticsListing;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getApproveStreetStatisticsListing.loading]);

  useEffect(() => {
    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    } else {
      const dataFilter = JSON.parse(
        localStorage.getItem(FilterKeys.ApproveStreetStatistic)
      );
      if (dataFilter) {
        input.start_date = dataFilter.start_date;
        input.end_date = dataFilter.end_date;
        input.limit = dataFilter.limit;

        setRangeDate({
          error: false,
          keyDate: dataFilter.key_date,
          beginDate: formatDateTime(dataFilter.start_date, dateOnlyFormat),
          endDate: formatDateTime(dataFilter.end_date, dateOnlyFormat)
        });

        handleSearch({ offset: dataFilter.offset });
      }
    }
    return () => dispatch(approveStreetStatisticAction.resetState);
  }, []);

  console.log(rangeDate);

  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ offset: (v - 1) * limit, fetchTotal: false });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleSearch({ recall = false, offset = -1, fetchTotal = true }) {
    if (recall) {
      dispatch(
        approveStreetStatisticAction.getApproveStreetStatisticsListing.request(
          currentParamsRef.current
        )
      );
      return;
    }
    let buildParams = {
      ...input
    };
    console.log(input);
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    if (fetchTotal) {
      buildParams.total_only = true;
    }
    currentParamsRef.current = buildParams;
    dispatch(
      approveStreetStatisticAction.getApproveStreetStatisticsListing.request(
        buildParams
      )
    );
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
    localStorage.setItem(
      FilterKeys.ApproveStreetStatistic,
      JSON.stringify(buildParams)
    );
  }

  function handleDownload() {
    const start_date = formatDateTime(input.start_date, dateStatisticFormat);
    const end_date = formatDateTime(input.end_date, dateStatisticFormat);

    const str =
      IDENTITY_API_URL +
      'exports/approve-street-statistics?' +
      stringify(currentParamsRef.current);

    downloadLink(
      IDENTITY_API_URL +
        'exports/approve-street-statistics?' +
        stringify(currentParamsRef.current),
      'Thống kê duyệt đường [từ ' + start_date + ' đến ' + end_date + '].xlsx'
    );
  }

  const RECORDCOLUMN = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
      {
        id: 'user_name',
        label: 'Tên nhân viên',
        minWidth: 90
        // render: x => PhoneClick(x, router)
      },
      {
        id: 'code',
        label: 'Mã nhân viên',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'enable_approved',
        label: 'Số đường duyệt hiển thị',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'disable_approved',
        label: 'Số đường duyệt không hiển thị',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'total',
        label: 'Tổng cộng',
        minWidth: 130,
        align: 'right'
      }
    ];
  }, [router]);

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <Box fullWidth>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={defaultSpacing}
          alignItems="center"
        >
          <DateFilterForm
            size={defaultSize}
            width={defaultSx.width}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction="row"
            value={rangeDate}
            onChange={setRangeDate}
          />

          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            onClick={() => handleSearch({ offset: 0 })}
            disabled={getApproveStreetStatisticsListing.loading}
          />

          <CustomButton
            width={70}
            onClick={handleDownload}
            disabled={!result?.details}
            content={<FileDownloadIcon />}
          />
        </Stack>
      </Box>
      {result && (
        <Box fullWidth>
          <StatisticInfo result={result} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          columns={RECORDCOLUMN}
          rows={result?.details}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(result?.total_records / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading loading={getApproveStreetStatisticsListing.loading} />
    </Page>
  );
}

const INFOCOLUMNS = [
  {
    id: 'total_user',
    label: 'Tổng số người duyệt',
    format: formatOnlyNumber,
    minWidth: 100,
    align: 'center',
    hasTotal: true
  },
  {
    id: 'enable_approve',
    label: 'Tổng số đường duyệt hiển thị',
    minWidth: 110,
    align: 'center',
    hasTotal: true
  },
  {
    id: 'disable_approve',
    label: 'Tổng số đường duyệt không hiển thị',
    minWidth: 110,
    align: 'center',
    hasTotal: true
  },
  {
    id: 'unapprove_street',
    label: 'Tổng số đường chưa duyệt',
    minWidth: 110,
    align: 'center',
    hasTotal: true
  }
];

function StatisticInfo({ result }) {
  const sx = { fontWeight: 'bold' };
  const rows = useMemo(() => {
    if (!result.total) return [];
    return [
      {
        total_user: result.details.length,
        enable_approve: result.total.enable_approve_quantity,
        disable_approve: result.total.disable_approve_quantity,
        unapprove_street: result.total.unapprove_quantity
      }
    ];
  }, [result.total]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS} rows={rows} />
    </CollapseList>
  );
}
