import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Close } from '@mui/icons-material';
import {
  Dialog,
  Stack,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  IconButton
} from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  MoneyTextBox,
  NVCSSelection,
  SelectFilter,
  CustomButton,
  SimpleTable,
  MonthFilter
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';
import { downloadLink } from 'utils/download';
import {
  formatDateTime,
  formatOnlyNumber,
  getOnlyDate,
  CellTypes
} from 'utils';
import Link from 'next/link';
import { useIsMobile } from 'hooks';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const limit = 20;
const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const BC_data = [{ label: 'Thống kê giao dịch' }];

const HEADER = [
  'balance_',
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

const SORTTYPE = HEADER.map((x, i) => ({
  label: HEADERNAME[i],
  value: x + 'amount'
}));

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

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getStatisticTransactionListing } = useSelector(x => x.user);
  const { result } = getStatisticTransactionListing;

  const currentParamsRef = useRef({});

  const now = new Date();
  let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const monthRangeDefault = {
    keyMonthDefault: 0,
    endMonth: getOnlyDate(firstDay),
    statMonth: getOnlyDate(firstDay.setMonth(firstDay.getMonth() - 1))
  };

  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [monthRange, setMonthRange] = useState(monthRangeDefault);

  const [labelByMont, setLabelByMont] = useState(
    formatDateTime(monthRangeDefault.endMonth, 'MM/yyyy')
  );

  const [input, setInput] = useState(() => {
    const {
      keyword,
      keyword_type,
      amount_type,
      sort_type,
      is_increase,
      balance_amount_start,
      balance_amount_end,
      manage_by,
      manage_type,
      offset,
      start_date,
      end_date
    } = parse(location.hash);
    return {
      keyword,
      keyword_type: +keyword_type || 1,
      amount_type: amount_type || 'all',
      sort_type: sort_type || 'balance_amount',
      is_increase: is_increase || false,
      balance_amount_start: +balance_amount_start || 0,
      balance_amount_end: +balance_amount_end || 0,
      manage_data: {
        manage_id: +manage_by,
        type: manage_type
      },
      offset: +offset || 0,
      limit,
      start_date: start_date || monthRangeDefault.statMonth,
      end_date: end_date || monthRangeDefault.endMonth
    };
  });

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
    const params = parse(location.hash, { parseBooleans: true });
    if (Object.keys(params).length > 0) {
      setMonthRange({
        ...monthRange,
        statMonth: params?.start_date,
        endMonth: params?.end_date
      });
      setInput({
        ...input,
        start_date: params.start_date,
        end_date: params.end_date,
        manage_by: params.manage_by,
        manage_type: params.manage_type,
        is_increase: params.is_increase
      });

      let buildParams = {
        ...input,
        start_date: params.start_date,
        end_date: params.end_date,
        manage_by: params.manage_by,
        manage_type: params.manage_type,
        is_increase: params.is_increase,
        total_only: true
      };

      if (params?.end_date) {
        const labelByMont = formatDateTime(params.end_date, 'MM/yyyy');
        setLabelByMont(labelByMont);
      }
      dispatch(userAction.getStatisticTransactionListing.request(buildParams));
    }

    return () => dispatch(userAction.resetState);
  }, []);

  const copyToClipboard = value => {
    navigator.clipboard.writeText(value);
  };

  const PhoneClick = row => (
    <Stack direction="row" spacing={1} alignItems="center">
      <Link href={'/trans#' + stringify({ phone: row.phone })} passHref>
        <a>
          <Button>{row.phone}</Button>
        </a>
      </Link>
      <IconButton
        onClick={() => copyToClipboard(row.phone)}
        sx={{ padding: isMobile ? 0 : 1 }}
      >
        <ContentCopyIcon />
      </IconButton>
    </Stack>
  );

  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ offset: (v - 1) * limit, fetchTotal: false });
    }

    return v => setInput({ ...input, [type]: v });
  }

  const handleChangeCheckbox = e => {
    setInput({ ...input, is_increase: e.target.checked });
  };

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
      manage_by: input.manage_data?.manage_id,
      manage_type: input.manage_data?.type,
      start_date: monthRange?.statMonth,
      end_date: monthRange?.endMonth
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    if (fetchTotal) {
      buildParams.total_only = true;
    }
    const labelByMont = formatDateTime(buildParams.end_date, 'MM/yyyy');
    setLabelByMont(labelByMont);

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

  const GROUPS = useCallback(
    (() => {
      let startColumns = 4;
      let groupItem = 2;
      const db = [];
      let i = 0;
      db.push({
        id: '_rest',
        label: `Số dư ${labelByMont}`,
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
    })(),
    [labelByMont]
  );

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
        sort_type: 'balance_amount',
        is_increase: false,
        balance_amount_start: 0,
        balance_amount_end: 0,
        keyword_type: 1,
        keyword: '',
        start_date: monthRangeDefault?.statMonth,
        end_date: monthRangeDefault?.endMonth
      });
    }

    setMonthRange({
      ...monthRangeDefault,
      statMonth: monthRangeDefault?.statMonth,
      endMonth: monthRangeDefault?.endMonth
    });
    // setUseFilter(true);
    if (!useDefault) {
      handleSearch({ offset: 0 });
      setOpenFilterModal(false);
    }
  };

  const renderContent = () => {
    return (
      <Stack
        alignItems={!isMobile ? 'flex-start' : 'center'}
        direction={'column'}
        spacing={defaultSpacing}
      >
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          spacing={defaultSpacing}
          useFlexGap
          style={{
            flexWrap: 'wrap'
          }}
        >
          <SelectFilter
            label="Loại tiền"
            dataSource={AMOUNTTYPE}
            onChange={handleChange('amount_type')}
            value={input.amount_type}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />
          <MoneyTextBox
            label="Số tiền từ"
            value={input.balance_amount_start}
            onChange={handleChange('balance_amount_start')}
            error={input.balance_amount_start > input.balance_amount_end}
            errorMessage=" "
            disabled={input.amount_type === 'all'}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />

          <MoneyTextBox
            label="Số tiền đến"
            value={input.balance_amount_end}
            onChange={handleChange('balance_amount_end')}
            error={input.balance_amount_start > input.balance_amount_end}
            errorMessage=" "
            disabled={input.amount_type === 'all'}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />

          <NVCSSelection
            value={input.manage_data}
            onChange={handleChange('manage_data')}
            direction={isMobile ? 'column' : 'row'}
            size={defaultSize}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
            spacing={defaultSpacing}
            nonGroups={true}
          />
        </Stack>

        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={defaultSpacing}
          style={{ flexWrap: 'wrap' }}
          mb={2}
          gap={defaultSpacing}
        >
          <MonthFilter
            width={250}
            spacing={defaultSpacing}
            size="small"
            sx={defaultSx}
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            value={monthRange}
            onChange={setMonthRange}
          />

          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={defaultSpacing}
            style={{
              flexWrap: 'wrap',
              marginLeft: 0,
              marginTop: isMobile ? 0 : ''
            }}
          >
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
              onChange={handleBlur}
              value={input.keyword}
              size={defaultSize}
              sx={defaultSx}
            />
          </Stack>
        </Stack>

        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={defaultSpacing}
          style={{ flexWrap: 'wrap' }}
          mb={2}
          gap={defaultSpacing}
        >
          <SelectFilter
            label="Sắp xếp"
            dataSource={SORTTYPE}
            onChange={handleChange('sort_type')}
            value={input.sort_type}
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={input.is_increase}
                onChange={handleChangeCheckbox}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
              />
            }
            label="Sắp xếp tăng dần"
          />
        </Stack>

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
                input.balance_amount_start > input.balance_amount_end
              }
            />
          </Stack>
        )}
      </Stack>
    );
  };

  const renderListing = useMemo(() => {
    return (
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
    );
  }, [GROUPS, RECORDCOLUMN, result?.items, input?.offset]);

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={getStatisticTransactionListing.loading} />
        <Box fullWidth>
          {isMobile ? (
            <Dialog
              fullScreen
              open={openFilterModal}
              onClose={handleCloseModal}
            >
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
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            gap={2}
            sx={{ marginTop: '10px' }}
          >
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
        {renderListing}
      </Page>
    </>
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
  const rows = () => {
    if (result == null) return [];
    const db = [{ type: 'Số lượng' }, { type: 'Số tiền' }];

    HEADER.forEach(v => {
      if (v === 'balance_') {
        db[0]['info_' + v] = result['total'] || 0;
      } else {
        db[0]['info_' + v] = result[v + 'total'] || 0;
      }
      db[1]['info_' + v] = result[v + 'amount'] || 0;
    });
    return db;
  };

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS} rows={rows()} />
    </CollapseList>
  );
}
