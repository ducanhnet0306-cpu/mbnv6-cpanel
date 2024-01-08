import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Close, Input } from '@mui/icons-material';
import { Dialog, Stack, TextField, Button } from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  ComboBox,
  MoneyTextBox,
  NVCSSelection,
  SelectFilter,
  CustomButton,
  SimpleTable,
  DateFilterForm
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';
import { downloadLink } from 'utils/download';
import {
  formatDateTime,
  formatOnlyNumber,
  CellTypes,
  DATE_RANGE_TYPES,
  dateOnlyFormat
} from 'utils';
import Link from 'next/link';
import { useIsMobile } from 'hooks';
import { thirtyDaysAgo } from 'components/common/date-filter/date';

const limit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = 2;
const BC_data = [{ label: 'Thống kê giao dịch' }];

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
  'Số dư',
  'Nạp tiền',
  'Huỷ nạp tiền',
  'Thanh toán',
  'Huỷ thanh toán',
  'Chuyển tiền',
  'Huỷ chuyển tiền',
  'Phí',
  'Huỷ phí'
];

const AMOUNTTYPE = [{ label: 'Tất cả', value: 'all' }].concat(
  HEADER.map((x, i) => ({
    label: HEADERNAME[i],
    value: x + 'amount'
  }))
);

// const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const KeywordTypeData = [
  { value: 1, label: 'Số điện thoại' },
  { value: 2, label: 'Mã tài khoản' },
  { value: 3, label: 'Email' }
];

const TYPESTATISTIC = ['deposit', 'payment', 'transfer', 'fee'];
const TYPELANGSTATISTIC = ['Nạp', 'Thanh toán', 'Chuyển tiền', 'Phí'];
const COLORSEPARATE = [
  '#dd629b',
  '#bb62dd',
  '#6264dd',
  '#62a8dd',
  '#62dddc',
  '#62dd98',
  '#9edd62',
  '#ddaf62'
];

const GROUPS = (() => {
  let startColumns = 4;
  let groupItem = 2;
  const db = [];
  let i = 0;

  db.push({
    id: '_rest',
    label: 'Số dư',
    start: startColumns,
    end: startColumns + groupItem,
    align: 'center'
  });

  TYPELANGSTATISTIC.forEach(x => {
    db.push({
      id: x,
      label: x,
      start: startColumns,
      end: startColumns + groupItem - 1,
      align: 'center',
      color: COLORSEPARATE[i++]
    });
    startColumns += groupItem;
    db.push({
      id: 'refund_' + x,
      label: 'Huỷ ' + x,
      start: startColumns,
      end: startColumns + groupItem - 1,
      align: 'center',
      color: COLORSEPARATE[i++]
    });
    startColumns += groupItem;
  });

  return db;
})();

const PhoneClick = row => (
  <Link href={'/trans#' + stringify({ phone: row.phone })} passHref>
    <a>
      <Button>{row.phone}</Button>
    </a>
  </Link>
);

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getStatisticTransactionListing } = useSelector(x => x.user);
  const { result } = getStatisticTransactionListing;

  const currentParamsRef = useRef({});

  const [openFilterModal, setOpenFilterModal] = useState(false);

  const [rangeDate, setRangeDate] = useState({
    error: false,
    keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
    beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
    endDate: formatDateTime(new Date(), dateOnlyFormat)
  });

  const [input, setInput] = useState(() => {
    const {
      keyword,
      keyword_type,
      amount_type,
      balance_amount_start,
      balance_amount_end,
      manage_by,
      manage_type,
      offset,
      start_date,
      end_date,
      key_date
    } = parse(location.hash);
    return {
      keyword,
      keyword_type: +keyword_type || 1,
      amount_type: amount_type || 'all',
      balance_amount_start: +balance_amount_start || 0,
      balance_amount_end: +balance_amount_end || 0,
      manage_data: { manage_id: +manage_by, type: +manage_type },
      offset: +offset || 0,
      limit,
      start_date,
      end_date,
      key_date
    };
  });

  useEffect(() => {
    if (rangeDate && input.manage_data.type) {
      setInput({
        ...input,
        manage_data: input.manage_data,
        manage_by: input.manage_data.manage_id,
        manage_type: input.manage_data.type,
        key_date: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      });
    }
  }, [rangeDate]);

  useEffect(() => {
    handleCloseModal();
  }, [isMobile]);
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
      manage_type: input.manage_data.type,
      start_date: input.start_date,
      end_date: input.end_date,
      key_date: input.key_date
    };
    setRangeDate({
      error: false,
      keyDate: buildParams.key_date,
      beginDate: buildParams.start_date,
      endDate: buildParams.end_date
    });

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

  const RECORDCOLUMN = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
      {
        id: 'phone',
        label: 'Số điện thoại',
        minWidth: 90,
        render: x => PhoneClick(x)
      },
      { id: 'full_name', label: 'Tên tài khoản', minWidth: 120 },
      {
        id: 'bonus',
        type: CellTypes.Money,
        label: 'KM1',
        minWidth: 140,
        align: 'right'
      },
      {
        id: 'amount',
        type: CellTypes.Money,
        label: 'TKC',
        minWidth: 120,
        align: 'right'
      },
      {
        id: 'balance_amount',
        type: CellTypes.Money,
        label: 'Tổng TK',
        minWidth: 130,
        align: 'right'
      },

      ...(() => {
        const db = [];
        TYPESTATISTIC.forEach((x, i) => {
          const Color = COLORSEPARATE.slice(i * 2, i * 2 + 2);
          const SubType = ['Số lượng', 'Số tiền'];
          ['_total', '_amount', '_refund_total', '_refund_amount'].forEach(
            (y, i) => {
              db.push({
                id: x + y,
                type: CellTypes.Money,
                align: 'right',
                minWidth: 100,
                label: SubType[parseInt(i % 2)],
                color: Color[parseInt(i / 2)]
              });
            }
          );
        });
        return db;
      })()
    ];
  }, [router]);

  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };
  // handle filter when open popup
  const handleFilterModal = (e, useDefault) => {
    // set default for filters
    if (useDefault) {
      setInput({
        ...input,
        amount_type: 'all',
        balance_amount_start: 0,
        balance_amount_end: 0,
        keyword_type: 1,
        keyword: ''
      });
    }
    // setUseFilter(true);
    if (!useDefault) {
      handleSearch({ offset: 0 });
      setOpenFilterModal(false);
    }
  };

  const renderContent = () => {
    return (
      <Stack alignItems={isMobile ? 'center' : ''}>
        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={defaultSpacing}
          mb={2}
        >
          {/*    Range date - TK  */}
          <Stack direction={'column'} spacing={defaultSpacing} mb={2}>
            {/*    Range date - TK  */}
            <DateFilterForm
              size={defaultSize}
              width={defaultSx.width}
              spacing={2}
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              value={rangeDate}
              onChange={setRangeDate}
            />

            {isMobile && (
              <Stack
                direction="row"
                justifyContent="center"
                spacing={defaultSpacing}
                mt={2}
              >
                <CustomButton
                  content="Xóa bộ lọc"
                  onClick={e => handleFilterModal(e, true)}
                />
                <CustomButton
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  onClick={e => handleFilterModal(e, false)}
                  disabled={
                    getStatisticTransactionListing.loading ||
                    input.manage_data.manage_id === null ||
                    input.balance_amount_start > input.balance_amount_end
                  }
                />
              </Stack>
            )}
          </Stack>
          <NVCSSelection
            value={input.manage_data}
            onChange={handleChange('manage_data')}
            direction={isMobile ? 'column' : 'row'}
            size={defaultSize}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
            spacing={defaultSpacing}
          />
        </Stack>
        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={defaultSpacing}
          mb={2}
        >
          <SelectFilter
            label="Loại tiền"
            dataSource={AMOUNTTYPE}
            onChange={handleChange('amount_type')}
            value={input.amount_type}
            size={defaultSize}
            sx={defaultSx}
          />

          <Stack sx={!isMobile ? { width: 250 } : { width: '100%' }}>
            <MoneyTextBox
              label="Số tiền từ"
              value={input.balance_amount_start}
              onChange={handleChange('balance_amount_start')}
              error={input.balance_amount_start > input.balance_amount_end}
              errorMessage=" "
              disabled={input.amount_type === 'all'}
              sx={{ width: '100%' }}
            />
          </Stack>
          <Stack sx={!isMobile ? { width: 250 } : { width: '100%' }}>
            <MoneyTextBox
              label="Số tiền đến"
              value={input.balance_amount_end}
              onChange={handleChange('balance_amount_end')}
              error={input.balance_amount_start > input.balance_amount_end}
              errorMessage=" "
              disabled={input.amount_type === 'all'}
              sx={{ width: '100%' }}
            />
          </Stack>
          <TextField
            label="Từ khoá"
            onChange={handleBlur}
            value={input.keyword}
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
        </Stack>
      </Stack>
    );
  };

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <BackdropLoading loading={getStatisticTransactionListing.loading} />
      <Box fullWidth>
        {isMobile ? (
          <Dialog fullScreen open={openFilterModal} onClose={handleCloseModal}>
            <Stack
              direction="row"
              justifyContent="space-between"
              padding={2}
              alignItems="center"
              marginLeft={2}
            >
              <h2>Bộ lọc</h2>
              <Close onClick={handleCloseModal} />
            </Stack>
            {renderContent()}
          </Dialog>
        ) : (
          <>{renderContent()}</>
        )}
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2}>
          {isMobile && (
            <Stack direction="row" spacing={2}>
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
                autoFocus="true"
                onChange={handleBlur}
                value={input.keyword}
                size={defaultSize}
                sx={defaultSx}
              />
            </Stack>
          )}

          <Stack direction="row" gap={2}>
            <CustomButton
              content="Bộ lọc"
              theme="buttonFilterSm"
              onClick={() => handleOpenModal()}
              showOnlyStartIcon={isMobile}
              hidden={!isMobile}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              onClick={() => handleSearch({ offset: 0 })}
              showOnlyStartIcon={isMobile}
              disabled={
                getStatisticTransactionListing.loading ||
                input.manage_data.manage_id === null ||
                input.balance_amount_start > input.balance_amount_end
              }
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={!result?.items}
              content={<FileDownloadIcon />}
            />
          </Stack>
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
        style={{ marginBottom: -10, overflow: 'visible' }}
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
    </Page>
  );
}

const INFOCOLUMNS = [
  { id: 'type', label: '#', minWidth: 90 },
  ...(() =>
    HEADERNAME.map((x, i) => ({
      id: 'info_' + HEADER[i],
      format: formatOnlyNumber,
      label: x,
      minWidth: 90,
      align: 'right'
    })))()
];

function StatisticInfo({ result }) {
  const rows = useMemo(() => {
    if (result == null) return [];
    const db = [{ type: 'Số lượng' }, { type: 'Số tiền' }];

    HEADER.forEach(v => {
      db[0]['info_' + v] = result[v + 'total'] || 0;
      db[1]['info_' + v] = result[v + 'amount'] || 0;
    });
    return db;
  }, [result]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS} rows={rows} />
    </CollapseList>
  );
}
