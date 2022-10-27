import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Button, Stack, TextField } from '@mui/material';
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
import Link from 'next/link';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';
import {
  CellTypes,
  formatDateTime,
  formatOnlyNumber,
  getOnlyDate
} from 'utils';
import { downloadLink } from 'utils/download';

const limit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = 2;
const BC_data = [{ label: 'Thống kê công nợ' }];

// const HEADER = ['', 'deposit_', 'refund_', 'transfer_'];
// const HEADERNAME = ['Công nợ', 'Nạp tiền', 'Huỷ nạp tiền', 'Chuyển tiền'];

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
  { value: 2, label: 'Mã cổng thanh toán' },
  { value: 3, label: 'Email' },
  { value: 4, label: 'Tên tài khoản' }
];

// const GROUPS = (() => {
//   let startColumns = 3;
//   let groupItem = 2;
//   const db = [];
//   let i = 0;
//   ['Nạp', 'Huỷ nạp', 'Nộp'].forEach(x => {
//     db.push({
//       id: x,
//       label: x,
//       start: startColumns,
//       end: startColumns + groupItem - 1,
//       align: 'center'
//     });
//     startColumns += groupItem;
//   });

//   return db;
// })();

const PhoneClick = (row, router) => (
  <Button onClick={() => router.push('/users/login-info#id=' + row.user_id)}>
    {row.user_id}
  </Button>
);

const TransferClick = row => (
  <Link href={'/paygate-transfers-send/add'} passHref>
    <a>
      <Button>{formatOnlyNumber(row.debt_amount)}</Button>
    </a>
  </Link>
);

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getStatisticDebtListing } = useSelector(x => x.user);
  const { result } = getStatisticDebtListing;

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const now = new Date();
    let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

    const { keyword, keyword_type, statistic_date, offset } = parse(
      location.hash
    );
    return {
      keyword,
      keyword_type: +keyword_type || 1,
      statistic_date: statistic_date || getOnlyDate(firstDay),
      offset: +offset || 0,
      limit
    };
  });

  // Handle error of getStatisticDebtListing action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getStatisticDebtListing;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getStatisticDebtListing.loading]);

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
        userAction.getStatisticDebtListing.request(currentParamsRef.current)
      );
      return;
    }
    let buildParams = {
      ...input
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    if (fetchTotal) {
      buildParams.total_only = true;
    }
    currentParamsRef.current = buildParams;
    dispatch(userAction.getStatisticDebtListing.request(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  function handleDownload() {
    downloadLink(
      IDENTITY_API_URL +
        'exports/statistic-debt?' +
        stringify(currentParamsRef.current),
      'Thống kê công nợ.xlsx'
    );
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  const RECORDCOLUMN = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
      {
        id: 'user_name',
        label: 'Người nộp',
        minWidth: 90
        // render: x => PhoneClick(x, router)
      },

      // ...(() => {
      //   const db = [];
      //   const SubType = ['Số lượng', 'Số tiền'];
      //   ['deposit', 'refund', 'transfer'].forEach((x, i) => {
      //     ['_total', '_amount'].forEach((y, i) => {
      //       db.push({
      //         id: x + y,
      //         type: CellTypes.Money,
      //         align: 'right',
      //         minWidth: 100,
      //         label: SubType[i % 2]
      //       });
      //     });
      //   });
      //   return db;
      // })(),

      {
        id: 'debt_amount_sum',
        type: CellTypes.Money,
        label: 'Tổng công nợ',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'transfer_amount',
        type: CellTypes.Money,
        label: 'Đã nộp',
        minWidth: 130,
        align: 'right'
      },
      {
        id: 'debt_amount',
        type: CellTypes.Money,
        label: 'Chưa nộp',
        minWidth: 130,
        align: 'right',
        render: x => TransferClick(x)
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
          <ComboBox
            label="Tháng"
            options={DateFilterData}
            value={input.statistic_date}
            onChange={handleChange('statistic_date')}
            error={input.statistic_date === null}
            size={defaultSize}
            sx={defaultSx}
          />

          <SelectFilter
            label="Loại từ khoá"
            dataSource={KeywordTypeData}
            onChange={handleChange('keyword_type')}
            value={input.keyword_type}
            size={defaultSize}
            sx={defaultSx}
          />
          <TextField
            label="Từ khoá"
            variant="outlined"
            onBlur={handleBlur}
            defaultValue={input.keyword}
            sx={defaultSx}
            size={defaultSize}
          />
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
            onClick={() => handleSearch({ offset: 0 })}
            disabled={
              getStatisticDebtListing.loading || input.statistic_date === null
            }
          />

          <CustomButton
            width={70}
            onClick={handleDownload}
            disabled={!result?.items}
            content={<FileDownloadIcon />}
          />
        </Stack>
      </Box>
      {result && (
        <Box fullWidth>
          <StatisticInfo2 result={result} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{
          marginBottom: -24,
          overflow: 'hidden',
          minHeight: result?.total ? 120 : undefined
        }}
      >
        <SimpleTable
          // groups={GROUPS}
          columns={RECORDCOLUMN}
          rows={result?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(result?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading loading={getStatisticDebtListing.loading} />
    </Page>
  );
}

// const INFOCOLUMNS = [
//   { id: 'type', label: 'Loại', minWidth: 90 },
//   { id: 'total', label: 'Số lượng', minWidth: 90, align: 'right' },
//   {
//     id: 'money',
//     format: formatOnlyNumber,
//     label: 'Số tiền',
//     minWidth: 90,
//     align: 'right'
//   }
// ];

const INFOCOLUMNS2 = [
  {
    id: 'name',
    label: '',
    minWidth: 120,
    labelTotal: 'Tổng'
  },
  {
    id: 'total_statistic_debt',
    label: 'Tổng công nợ',
    minWidth: 100,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'total_payment',
    format: formatOnlyNumber,
    label: 'Tổng đã nộp',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'total_unpaid_debt',
    format: formatOnlyNumber,
    label: 'Tổng chưa nộp',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  }
];

function StatisticInfo2({ result: total }) {
  const sx = { fontWeight: 'bold' };
  const rows = useMemo(() => {
    if (!total) return [];
    return [
      {
        id: '',
        name: 'Tổng',
        total_statistic_debt: total.transfer_amount + total.amount,
        total_payment: total.transfer_amount,
        total_unpaid_debt: total.amount,
        sx
      }
    ];
  }, [total]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS2} rows={rows} />
    </CollapseList>
  );
}
