import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  ComboBox,
  NVCSSelection,
  SelectFilter
} from 'components/common';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { agentAction } from 'redux/actions';
import { downloadLink } from 'utils/download';
import {
  CellTypes,
  COMMISSION_TYPE,
  formatDateTime,
  formatOnlyNumber,
  getOnlyDate
} from 'utils';

const limit = 20;

const BC_data = [{ label: 'Thống kê' }, { label: 'Hoa hồng' }];

// const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const DateFilterData = (() => {
  const now = new Date();
  let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  let db = [];
  new Array(13).fill().forEach(() => {
    db.push({
      label: 'Tháng ' + formatDateTime(firstDay, 'MM/yyyy'),
      value: getOnlyDate(firstDay)
    });
    firstDay.setMonth(firstDay.getMonth() - 1);
  });
  return db;
})();

const CommissionTypeData = [{ value: 0, label: 'Tất cả' }, ...COMMISSION_TYPE];

const KeywordTypeData = [
  { value: 1, label: 'Số điện thoại' },
  { value: 2, label: 'Mã khách hàng' },
  { value: 3, label: 'Email' }
];

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();

  const { getStatisticCommissionListing } = useSelector(x => x.agent);
  const { result } = getStatisticCommissionListing;

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const now = new Date();
    let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

    const {
      keyword,
      keyword_type,
      commission_type_id,
      statistic_date,
      manage_by,
      manage_type,
      offset
    } = parse(location.hash);
    return {
      keyword,
      keyword_type: +keyword_type || 1,
      commission_type_id: +commission_type_id || 0,
      statistic_date: statistic_date || getOnlyDate(firstDay),
      manage_data: { manage_id: +manage_by, type: +manage_type },
      offset: +offset || 0,
      limit
    };
  });

  // Handle error of getStatisticCommissionListing action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getStatisticCommissionListing;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getStatisticCommissionListing.loading]);

  useEffect(() => {
    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }
    return () => dispatch(agentAction.resetState);
  }, []);

  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ offset: (v - 1) * limit, fetchTotal: false });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleSearch({ recall = false, offset = -1, fetchTotal = true }) {
    if (recall) {
      dispatch(
        agentAction.getStatisticCommissionListing.request(
          currentParamsRef.current
        )
      );
      return;
    }
    let buildParams = {
      ...input,
      manage_by: input.manage_data.manage_id,
      manage_type: input.manage_data.type
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    if (fetchTotal) {
      buildParams.total_only = true;
    }
    currentParamsRef.current = buildParams;
    dispatch(agentAction.getStatisticCommissionListing.request(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  function handleDownload() {
    downloadLink(
      IDENTITY_API_URL +
        'exports/statistic-commission?' +
        stringify(currentParamsRef.current), "Thống kê hoa hồng đại lý.xlsx"
    );
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  // define column of table
  const columns = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
      { id: 'agent_name', label: 'Tên đại lý', minWidth: 90 },
      { id: 'phone', label: 'Số điện thoại', minWidth: 90 },
      { id: 'customer_id', label: 'Mã khách hàng', minWidth: 90 },
      { id: 'amount', type: CellTypes.Money, label: 'Tiền hoa hồng', minWidth: 90 }
    ];
  }, []);

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <Box fullWidth>
        <Stack direction="row" gap={2} flexWrap="wrap">
          <ComboBox
            sx={{ minWidth: 200, flexBasis: 0 }}
            size="small"
            options={DateFilterData}
            label="Tháng"
            value={input.statistic_date}
            onChange={handleChange('statistic_date')}
            error={input.statistic_date === null}
          />

          <SelectFilter
            sx={{ width: 200 }}
            dataSource={CommissionTypeData}
            label="Kiểu nhận hoa hồng"
            onChange={handleChange('commission_type_id')}
            value={input.commission_type_id}
            size="small"
          />

          <NVCSSelection
            value={input.manage_data}
            onChange={handleChange('manage_data')}
            size="small"
            managerTypeSx={{ width: 200 }}
            managerSx={{ width: 200 }}
          />

          <SelectFilter
            sx={{ width: 200 }}
            dataSource={KeywordTypeData}
            label="Loại từ khoá"
            onChange={handleChange('keyword_type')}
            value={input.keyword_type}
            size="small"
          />

          <TextField
            sx={{ minWidth: 300, flex: 1 }}
            label="Từ khoá"
            variant="outlined"
            onBlur={handleBlur}
            defaultValue={input.keyword}
            size="small"
          />

          <CustomButton
            sx={{ minWidth: 100 }}
            onClick={() => handleSearch({ offset: 0 })}
            disabled={
              getStatisticCommissionListing.loading ||
              input.statistic_date === null ||
              input.manage_data.manage_id === null
            }
            content="Tìm kiếm"
            theme="buttonSearchSm"
          />
          
          <CustomButton
            width={70}
            onClick={handleDownload}
            disabled={!result?.items}
            content={<FileDownloadIcon />}
          />
        </Stack>
      </Box>
      {result?.items && (
        <Box fullWidth>
          <StatisticInfo result={result} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -24, overflow: 'hidden' }}
      >
        <SimpleTable
          columns={columns}
          rows={result?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(result?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading loading={getStatisticCommissionListing.loading} />
    </Page>
  );
}

const INFOCOLUMNS = [
  { id: 'type', label: 'Loại', minWidth: 90 },
  { id: 'total', label: 'Số lượng', minWidth: 90, align: 'right' },
  {
    id: 'money',
    format: formatOnlyNumber,
    label: 'Tiền',
    minWidth: 90,
    align: 'right'
  }
];
const HEADER = ['', 'deposit_', 'refund_', 'payment_', 'transfer_'];
const HEADERNAME = [
  'Hoa hồng',
  'Nạp tiền',
  'Huỷ nạp tiền',
  'Thanh toán',
  'Chuyển tiền'
];

function StatisticInfo({ result }) {
  const rows = useMemo(() => {
    if (result == null) return [];

    return HEADER.map((v, i) => ({
      id: i,
      type: HEADERNAME[i],
      total: result[v + 'total'] || 0,
      money: result[v + 'amount'] || 0
    }));
  }, [result]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS} rows={rows} />
    </CollapseList>
  );
}

