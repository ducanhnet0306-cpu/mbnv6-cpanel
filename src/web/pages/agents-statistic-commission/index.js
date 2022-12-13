import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Dialog, Stack, TextField } from '@mui/material';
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
  dateStatisticFormat,
  formatOnlyNumber,
  getOnlyDate,
  FilterKeys
} from 'utils';
import { Button } from '@mui/material';
import { useGetUsernameById, useIsMobile } from 'hooks';
import Link from 'next/link';
import { Close } from '@mui/icons-material';
import { defaultAgentsParams } from 'utils/defaultParams';

const limit = 20;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultSpacing = 2;
const BC_data = [{ label: 'Thống kê hoa hồng' }];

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

const PhoneClick = row => {
  return (
    <Link
      href={
        '/agents#' +
        stringify({
          ...defaultAgentsParams,
          keyword: row.phone,
          keyword_type: 1
        })
      }
      passHref
    >
      <a>
        <Button>{row.phone}</Button>
      </a>
    </Link>
  );
};

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const getUsernameById = useGetUsernameById();

  const { getStatisticCommissionListing, getStatisticCommissionType } =
    useSelector(x => x.agent);
  const { result } = getStatisticCommissionListing;

  const { result: typeResult } = getStatisticCommissionType;

  const currentParamsRef = useRef({});

  const now = new Date();
  let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [input, setInput] = useState(() => {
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

  useEffect(() => {
    handleCloseModal();
  }, [isMobile]);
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
        agentAction.getStatisticCommissionType.request(currentParamsRef.current)
      );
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
    dispatch(agentAction.getStatisticCommissionType.request(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  function handleDownload() {
    const statistic_date_start = formatDateTime(
      input.statistic_date,
      dateStatisticFormat
    );
    const newDate = new Date(input.statistic_date);
    const lastDay = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0);
    const statistic_date_end = formatDateTime(
      getOnlyDate(lastDay),
      dateStatisticFormat
    );

    downloadLink(
      IDENTITY_API_URL +
        'exports/statistic-commission?' +
        stringify(currentParamsRef.current),
      'Thống kê hoa hồng đại lý [từ ' +
        statistic_date_start +
        ' đến ' +
        statistic_date_end +
        '].xlsx'
    );
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  // define column of table
  const columns = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
      {
        id: 'phone',
        label: 'Số điện thoại',
        minWidth: 90,
        render: x => PhoneClick(x)
      },
      { id: 'agent_name', label: 'Tên đại lý', minWidth: 90 },
      { id: 'contract_no', label: 'Số hợp đồng', minWidth: 90 },
      {
        id: 'manage_by',
        label: 'NVCS',
        minWidth: 90,
        render: x => getUsernameById(x.manage_by)
      },
      {
        id: 'contract_date',
        label: 'Ngày ký',
        minWidth: 90,
        type: CellTypes.Date
      },
      {
        id: 'commission_type_name',
        label: 'Hình thức nhận hoa hồng',
        minWidth: 120
      },
      {
        id: 'deposit_amount',
        type: CellTypes.Money,
        label: 'Tiền nạp',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'refund_amount',
        type: CellTypes.Money,
        label: 'Tiền huỷ',
        align: 'right',
        minWidth: 90
      },
      {
        id: 'amount',
        type: CellTypes.Money,
        label: 'Hoa hồng',
        align: 'right',
        minWidth: 90
      }
    ];
  }, [router, getUsernameById]);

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
        statistic_date: getOnlyDate(firstDay),
        commission_type_id: 0,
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
      <Stack m={isMobile ? (0, 2) : null}>
        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={defaultSpacing}
          mb={2}
        >
          <ComboBox
            label="Tháng"
            options={DateFilterData}
            value={input.statistic_date}
            onChange={handleChange('statistic_date')}
            error={input.statistic_date === null}
            size={defaultSize}
            sx={!isMobile ? defaultSx : { width: '100%' }}
          />

          <SelectFilter
            label="Hình thức nhận"
            dataSource={CommissionTypeData}
            onChange={handleChange('commission_type_id')}
            value={input.commission_type_id}
            size={defaultSize}
            sx={!isMobile ? defaultSx : { width: '100%' }}
          />
          <Stack sx={!isMobile ? { width: 516 } : { width: '100%' }}>
            <NVCSSelection
              value={input.manage_data}
              onChange={handleChange('manage_data')}
              direction={isMobile ? 'column' : 'row'}
              size={defaultSize}
              managerTypeSx={{ width: '100%' }}
              managerSx={{ width: '100%' }}
              spacing={defaultSpacing}
            />
          </Stack>
        </Stack>
        {isMobile && (
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={defaultSpacing}
            mb={2}
          >
            <SelectFilter
              label="Loại từ khoá"
              dataSource={KeywordTypeData}
              onChange={handleChange('keyword_type')}
              value={input.keyword_type}
              size={defaultSize}
              sx={!isMobile ? defaultSx : { width: '100%' }}
            />

            <TextField
              label="Từ khoá"
              onChange={handleBlur}
              value={input.keyword}
              size={defaultSize}
              sx={!isMobile ? defaultSx : { width: '100%' }}
            />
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
                  getStatisticCommissionListing.loading ||
                  input.statistic_date === null ||
                  input.manage_data.manage_id === null
                }
              />
            </Stack>
          </Stack>
        )}
      </Stack>
    );
  };

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <Box fullWidth>
        {isMobile ? (
          <Dialog fullWidth open={openFilterModal} onClose={handleCloseModal}>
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
          <Stack direction="row" spacing={2}>
            <SelectFilter
              label="Loại từ khoá"
              dataSource={KeywordTypeData}
              onChange={handleChange('keyword_type')}
              value={input.keyword_type}
              size={defaultSize}
              sx={!isMobile ? defaultSx : { width: '100%' }}
            />

            <TextField
              label="Từ khoá"
              onChange={handleBlur}
              value={input.keyword}
              size={defaultSize}
              sx={!isMobile ? defaultSx : { width: '100%' }}
            />
          </Stack>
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
                getStatisticCommissionListing.loading ||
                input.statistic_date === null ||
                input.manage_data.manage_id === null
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
      {typeResult && (
        <Box fullWidth>
          <StatisticInfo2 result={typeResult} />
        </Box>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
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

const INFOCOLUMNS2 = [
  {
    id: 'name',
    label: 'Hình thức hoa hồng',
    minWidth: 120,
    labelTotal: 'Tổng'
  },
  {
    id: 'total',
    label: 'Số ĐL',
    minWidth: 100,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'commission_amount',
    format: formatOnlyNumber,
    label: 'Hoa hồng',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'etax_amount',
    format: formatOnlyNumber,
    label: 'Thuế TNCN',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  },
  {
    id: 'amount',
    format: formatOnlyNumber,
    label: 'Thực lĩnh',
    minWidth: 110,
    align: 'right',
    hasTotal: true
  }
];

function StatisticInfo2({ result: lst }) {
  const rows = useMemo(() => {
    if (!lst) return [];
    return COMMISSION_TYPE.map(x => {
      const cur = lst.find(y => y.commission_type_id == x.value);
      const TOTAL_COMMISSION_TYPE_ID = 10;
      const sx =
        x.value === TOTAL_COMMISSION_TYPE_ID ? { fontWeight: 'bold' } : {};
      return {
        id: x.value,
        name: x.label,
        total: cur?.total || 0,
        commission_amount: cur?.commission_amount || 0,
        etax_amount: cur?.etax_amount || 0,
        amount: cur?.amount || 0,
        sx
      };
    });
  }, [lst]);

  return (
    <CollapseList title="Tổng">
      <SimpleTable columns={INFOCOLUMNS2} rows={rows} />
    </CollapseList>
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

// const HEADER = ['', 'deposit_', 'refund_', 'payment_', 'transfer_'];
// const HEADERNAME = [
//   'Hoa hồng',
//   'Nạp tiền',
//   'Huỷ nạp tiền',
//   'Thanh toán',
//   'Chuyển tiền'
// ];

// function StatisticInfo({ result }) {
//   const rows = useMemo(() => {
//     if (result == null) return [];

//     return HEADER.map((v, i) => ({
//       id: i,
//       type: HEADERNAME[i],
//       total: result[v + 'total'] || 0,
//       money: result[v + 'amount'] || 0
//     }));
//   }, [result]);

//   return (
//     <CollapseList title="Tổng">
//       <SimpleTable columns={INFOCOLUMNS} rows={rows} />
//     </CollapseList>
//   );
// }
