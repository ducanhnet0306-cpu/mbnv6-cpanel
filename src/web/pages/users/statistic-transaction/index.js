import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  ComboBox,
  MoneyTextBox,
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
import { userAction } from 'redux/actions';
import { downloadLink } from 'utils/download';
import {
  Transaction_TYPE,
  formatDateTime,
  formatOnlyNumber,
  getOnlyDate,
  CellTypes
} from 'utils';

const limit = 20;

const BC_data = [{ label: 'Thống kê' }, { label: 'Giao dịch' }];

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

const KeywordTypeData = [
  { value: 1, label: 'Số điện thoại' },
  { value: 2, label: 'Mã tài khoản' },
  { value: 3, label: 'Email' }
];

const TYPESTATISTIC = ['deposit', 'payment', 'transfer', 'fee'];
const TYPELANGSTATISTIC = ['Nạp', 'Thanh toán', 'Chuyển tiền', 'Phí'];

const GROUPS = (() => {
  let startColumns = 5;
  let groupItem = 4;
  return TYPELANGSTATISTIC.map((x, i) => ({
    id: x,
    label: x,
    start: startColumns + i * groupItem,
    end: startColumns + groupItem - 1 + i * groupItem,
    align: 'center'
  }));
})();

const RECORDCOLUMN = [
  { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
  { id: 'phone', label: 'Số điện thoại', minWidth: 90 },
  { id: 'user_id', label: 'User Id', minWidth: 90 },
  { id: 'account_id', label: 'Mã tài khoản', minWidth: 90 },

  ...(() => {
    const db = [];
    TYPESTATISTIC.forEach((x, i) => {
      ['_total', '_amount', '_refund_total', '_refund_amount'].forEach(y => {
        db.push({
          id: x + y,
          label: x + y,
          type: CellTypes.Index
        });
      });
    });
    return db;
  })(),
  {
    id: 'amount',
    type: CellTypes.Money,
    label: 'Tiền phát sinh',
    minWidth: 90
  },
  {
    id: 'balance_amount',
    type: CellTypes.Money,
    label: 'Tiền tài khoản',
    minWidth: 90
  }
];

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();

  const { getStatisticTransactionListing } = useSelector(x => x.user);
  const { result } = getStatisticTransactionListing;

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const now = new Date();
    let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

    const {
      keyword,
      keyword_type,
      statistic_date,
      balance_amount_start,
      balance_amount_end,
      manage_by,
      manage_type,
      offset
    } = parse(location.hash);
    return {
      keyword,
      keyword_type: +keyword_type || 1,
      balance_amount_start: +balance_amount_start || 0,
      balance_amount_end: +balance_amount_end || 0,
      statistic_date: statistic_date || getOnlyDate(firstDay),
      manage_data: { manage_id: +manage_by, type: +manage_type },
      offset: +offset || 0,
      limit
    };
  });

  // Handle error of getStatisticTransactionListing action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getStatisticTransactionListing;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getStatisticTransactionListing.loading]);

  useEffect(() => {
    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }
    return () => dispatch(userAction.resetState);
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
        userAction.getStatisticTransactionListing.request(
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
    dispatch(userAction.getStatisticTransactionListing.request(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  function handleDownload() {
    downloadLink(
      IDENTITY_API_URL +
        'exports/statistic-transaction?' +
        stringify(currentParamsRef.current),
      'Thống kê giao dịch.xlsx'
    );
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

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

          <MoneyTextBox
            sx={{ minWidth: 180 }}
            value={input.balance_amount_start}
            onChange={handleChange('balance_amount_start')}
            label="Số tiền từ"
            error={input.balance_amount_start > input.balance_amount_end}
            errorMessage=" "
          />

          <MoneyTextBox
            sx={{ minWidth: 180 }}
            value={input.balance_amount_end}
            onChange={handleChange('balance_amount_end')}
            label="Số tiền đến"
            error={input.balance_amount_start > input.balance_amount_end}
            errorMessage=" "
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
              getStatisticTransactionListing.loading ||
              input.statistic_date === null ||
              input.manage_data.manage_id === null ||
              input.balance_amount_start > input.balance_amount_end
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
          groups={GROUPS}
          columns={RECORDCOLUMN}
          rows={result?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(result?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading loading={getStatisticTransactionListing.loading} />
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
const HEADER = [
  '',
  'deposit_',
  'deposit_refund_',
  'payment_',
  'payment_refund_',
  'transfer_',
  'transfer_refund_',
  'fee_',
  'fee_refund_'
];
const HEADERNAME = [
  'Giao dịch',
  'Nạp tiền',
  'Huỷ nạp tiền',
  'Thanh toán',
  'Huỷ thanh toán',
  'Chuyển tiền',
  'Huỷ chuyển tiền',
  'Phí thực hiện',
  'Phí huỷ'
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
