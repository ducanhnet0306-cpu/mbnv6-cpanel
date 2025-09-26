import { Button, Checkbox, Stack, TextField, Typography } from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  DateFilterForm,
  getDateRange,
  SelectFilter,
  SimpleTable
} from 'components/common';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { taxInvoicesServices } from 'services';
import { storage } from 'services/storage';
import {
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  dateStatisticFormat,
  FilterKeys,
  formatDateTime,
  MSG_TYPES
} from 'utils';

import { useIsMobile } from 'hooks';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import styled from 'styled-components';
import { V2Page } from 'components/v2/layout';
import { useSelector } from 'react-redux';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const BC = [{ label: 'Yêu cầu xuất VAT' }];

const defaultSize = 'small';
const inputConfig = {
  sx: { width: '250px', background: 'white' },
  size: 'small'
};
const defaultLimit = 20;

const TextStyled = styled.span`
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
`;

const keywordTypes = [
  { label: 'Số điện thoại', value: 1 },
  { label: 'Mã giao dịch', value: 2 },
  { label: 'Mã đơn hàng', value: 3 },
  { label: 'Mã số thuế', value: 4 },
  { label: 'Mã hóa đơn GTGT', value: 5 },
  { label: 'Tên công ty', value: 6 }
];

/**
 * Trạng thái để câp nhật Trạng thái xử lý
 */
export const processStatusesUpdate = [
  { label: 'Xác nhận', value: 1 },
  { label: 'Từ chối', value: 2 },
  { label: 'Đã xuất hóa đơn', value: 3 },
  { label: 'Đã xuất hóa đơn nháp', value: 4 }
];

/**
 * Trạng thái xử lý
 */
export const processStatuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chờ xác nhận', value: 1 },
  {
    label: 'Đã xác nhận',
    value: 2,
    //Xác nhận
    processStatus: processStatusesUpdate[0].value
  },
  {
    label: 'Đã xuất HĐ',
    value: 3,
    //Đã xuất hóa đơn
    processStatus: processStatusesUpdate[2].value
  },
  {
    label: 'Không hỗ trợ',
    value: 4,
    //Từ chối
    processStatus: processStatusesUpdate[1].value
  },
  {
    label: 'Đã xuất HĐ nháp',
    value: 5,
    //Đã xuất hóa đơn nháp
    processStatus: processStatusesUpdate[3].value
  }
];

// còn điều chỉnh
const paymentMethods = [
  { label: 'Tất cả', value: 0 },
  { label: 'Momo', value: 1 },
  { label: 'Chuyển khoản', value: 2 },
  { label: 'Thẻ quốc tế', value: 3 },
  { label: 'ZaloPay', value: 4 },
  { label: 'ShopeePay', value: 5 }
];

const dateTypes = [
  { label: 'Ngày yêu cầu', value: 0 },
  { label: 'Ngày phát hành', value: 1 }
];

const defaultDateRange = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const excludeDateTypes = [
  DATE_RANGE_TYPES.TOMORROW,
  DATE_RANGE_TYPES.WEEK_AFTER,
  DATE_RANGE_TYPES.SEVEN_DAYS_AFTER,
  DATE_RANGE_TYPES.THIRTY_DAYS_AFTER
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  status: processStatuses[0].value,
  payment_method: paymentMethods[0].value,
  date_type: dateTypes[0].value,
  offset: 0,
  limit: 20,
  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const VATInvoiceRequest = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ items: [], total: 0 });
  const [itemSelected, setItemSelected] = useState([]);
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [processStatusUpdate, setProcessStatusUpdate] = useState(null);
  const [idsExport, setIdsExport] = useState([]);
  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues
  });
  const { self } = useSelector(state => state.user);

  // Admin, Operator, Wallet
  const allowView = useMemo(() => self?.is_operator || self?.is_wallet, [self]);
  // Wallet
  const allowHandle = useMemo(() => self?.is_wallet, [self]);

  useEffect(() => {
    fetDataLocationHash();
  }, []);

  useEffect(() => {
    if (Object.entries(dateRange)?.length > 0) {
      setValue('key_date', dateRange.keyDate);
      setValue('start_date', dateRange.beginDate);
      setValue('end_date', dateRange.endDate);
    }
  }, [dateRange]);

  const onSubmit = value => {
    setItemSelected([]);
    setProcessStatusUpdate(null);
    setIdsExport([]);
    fetchData(value, 0, defaultLimit);
  };

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const fetchData = async (data, offset, limit) => {
    if (!allowView) {
      toast('Bạn không có quyền thực hiện thao tác này!', {
        type: MSG_TYPES.ERROR
      });
      return;
    }
    setValue('offset', offset ?? 0);
    let params = {
      ...data,
      offset,
      limit
    };
    pushToBrowser(params);
    storage.setCache(FilterKeys.TaxInvoice, params);
    await getInvoices(params);
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/vat-invoice-request',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  /* Fetch data with location.hash*/
  const fetDataLocationHash = () => {
    const storeParams = storage.getCache(FilterKeys.TaxInvoice) || {};

    const values = getValues();
    if (Object.entries(storeParams).length > 0) {
      const params = {
        ...defaultValues,
        ...storeParams
      };
      reset({ ...params });
      fetchData(params, storeParams.offset, defaultLimit);
      /*Set Date  */
      setDateRange({
        ...defaultDateRange,
        keyDate: storeParams?.key_date,
        beginDate: formatDateTime(storeParams.start_date, dateOnlyFormat),
        endDate: formatDateTime(storeParams.end_date, dateOnlyFormat)
      });
    } else {
      fetchData(values, 0, defaultLimit);
    }
  };

  const getInvoices = async params => {
    setLoading(true);

    const [responseList, responseTotal] = await Promise.all([
      getListing(params),
      getTotal(params)
    ]);

    if (responseList.success && responseList.response.items.length > 0) {
      const dataRespList = responseList.response;
      const dataRespTotal = responseTotal.response;
      const listTemp = dataRespList.items.map((item, index) => ({
        ...item,
        index: params.offset + index + 1
      }));
      setData({ total: dataRespTotal.total, items: listTemp });
    } else {
      toast(responseList.response?.message, { type: MSG_TYPES.ERROR });
      setData({ items: [], total: 0 });
    }

    setLoading(false);
  };

  const getListing = async params => await taxInvoicesServices.getList(params);
  const getTotal = async params => await taxInvoicesServices.getTotal(params);

  const onViewDetail = row => {
    const pathname = `/vat-invoice-request/detail`;
    router.push({ pathname, hash: stringify({ id: row.id }) });
  };

  const handleChangeCheckbox = row => {
    const isChecked = itemSelected.find(i => i.id == row.id);
    let itemCurrent = itemSelected;
    if (isChecked) {
      itemCurrent = itemCurrent.filter(i => i.id !== row.id);
    } else {
      itemCurrent = [...itemSelected, ...[row]];
    }
    setItemSelected(itemCurrent);
  };

  const handleCheckboxExport = row => {
    const isChecked = idsExport.find(i => i == row.id);
    let idsCurrent = idsExport;
    if (isChecked) {
      idsCurrent = idsCurrent.filter(i => i !== row.id);
    } else {
      idsCurrent = [...new Set([...idsCurrent, row.id])];
    }
    setIdsExport(idsCurrent);
  };

  const getStatusConfig = status =>
    processStatuses.find(i => i.value === status)?.label || '';

  const onHandleUpdateStatus = async () => {
    if (!allowHandle) {
      toast('Bạn không có quyền thực hiện thao tác này!', {
        type: MSG_TYPES.ERROR
      });
      return;
    }
    if (itemSelected?.length <= 0) {
      toast('Bạn chưa chọn hóa đơn', { type: MSG_TYPES.ERROR });
      return;
    }
    if (!processStatusUpdate) {
      toast('Bạn chưa chọn trạng thái', { type: MSG_TYPES.ERROR });
      return;
    }
    const taxIds = itemSelected.map(i => i.ids).flat();
    const params = {
      is_tax_infor: false,
      is_trans: false,
      tax_id: taxIds,
      status: processStatuses.find(i => i.processStatus == processStatusUpdate)
        .value
    };
    const resp = await taxInvoicesServices.updateDetailInvoice(params);

    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
      fetchData(getValues(), 0, defaultLimit);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
  };

  const handleDownload = () => {
    const params = {
      ids: idsExport
    };
    const date = formatDateTime(new Date(), dateStatisticFormat);
    downloadLink(
      IDENTITY_API_URL + '/exports/tax-invoices/listing?' + stringify(params),
      `Yêu cầu xuất VAT - ${date}` + '.xlsx'
    );
  };

  const columns = [
    {
      id: 'selection',
      label: '',
      align: 'left',
      width: 60,
      maxWidth: 60,
      render: row => {
        const isCheck = itemSelected.find(i => i.id == row.id) ? true : false;
        return row?.status === processStatuses[3].value ? (
          <Stack alignItems="center">
            <HorizontalRuleIcon fontSize="small" sx={{ width: 20 }} />
          </Stack>
        ) : (
          <Checkbox
            checked={isCheck}
            onChange={() => handleChangeCheckbox(row)}
            sx={{
              '&.Mui-checked': {
                color: '#D14200'
              }
            }}
          />
        );
      }
    },
    {
      id: 'index',
      label: 'STT',
      align: 'center',
      width: 30
    },
    {
      id: 'phone',
      label: 'Điện thoại',
      minWidth: 120
    },
    {
      id: 'tax_code',
      label: 'Mã số thuế',
      minWidth: 120
    },
    {
      id: 'company',
      label: 'Tên công ty',
      minWidth: 140,
      maxWidth: 140,
      width: 140,
      render: row => <TextStyled>{row.company}</TextStyled>
    },
    {
      id: 'buyer',
      label: 'Người mua',
      minWidth: 120,
      maxWidth: 120,
      width: 120,
      render: row => <TextStyled>{row.buyer}</TextStyled>
    },

    {
      id: 'amount_display',
      label: 'Số tiền',
      minWidth: 120
    },
    {
      id: 'tax_amount_display',
      label: 'Thuế',
      width: 100
    },
    {
      id: 'request_date_display',
      label: 'Ngày yêu cầu',
      minWidth: 120
    },
    {
      id: 'invoice_code',
      label: 'Mã hóa đơn',
      minWidth: 120
    },
    {
      id: 'issue_date_display',
      label: 'Ngày phát hành',
      minWidth: 120
    },
    {
      id: 'status',
      label: 'Trạng thái',
      minWidth: 160,
      maxWidth: 200,
      render: row => {
        const statusConfig = getStatusConfig(row.status);
        return (
          <Stack alignItems="start">
            {row.status ? (
              <Typography
                sx={{
                  backgroundColor: '#ECF6FE',
                  color: '#0B74E5',
                  padding: '4px 8px',
                  borderRadius: '16px'
                }}
                align="center"
              >
                {statusConfig}
              </Typography>
            ) : (
              <></>
            )}
          </Stack>
        );
      }
    },
    {
      id: 'excel',
      label: 'Xuất excel',
      align: 'left',
      width: 100,
      maxWidth: 100,
      render: row => {
        const isCheck = idsExport.find(i => i == row.id) ? true : false;
        return (
          <Checkbox
            checked={isCheck}
            onChange={() => handleCheckboxExport(row)}
            sx={{
              '&.Mui-checked': {
                color: '#D14200'
              }
            }}
          />
        );
      }
    },
    {
      id: 'fn',
      label: 'Thao tác',
      minWidth: 130,
      render: row => (
        <CustomButton
          content="Xem chi tiết"
          onClick={() => onViewDetail(row)}
          size="small"
        />
      )
    }
  ];

  const renderFilter = () => (
    <Box fullWidth cssBox="margin-bottom:16px !important;">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <Stack gap={2} direction="row" flexWrap="wrap">
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => {
                setValue('keyword_type', v);
                setValue('keyword', '');
              }}
              dataSource={keywordTypes}
              {...inputConfig}
            />

            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="keyword"
                  label="Từ khóa"
                  {...inputConfig}
                />
              )}
            />

            <SelectFilter
              label="Trạng thái xử lý"
              value={watch('status')}
              onChange={v => setValue('status', v)}
              dataSource={processStatuses}
              {...inputConfig}
            />

            <SelectFilter
              label="Phương thức thanh toán"
              value={watch('payment_method')}
              onChange={v => setValue('payment_method', v)}
              dataSource={paymentMethods}
              {...inputConfig}
            />
          </Stack>

          <Stack gap={2} direction="row" flexWrap="wrap">
            <SelectFilter
              label="Loại ngày"
              value={watch('date_type')}
              onChange={v => setValue('date_type', v)}
              dataSource={dateTypes}
              {...inputConfig}
            />

            <DateFilterForm
              value={dateRange}
              onChange={setDateRange}
              {...inputConfig.sx}
              excludeOptions={excludeDateTypes}
            />
            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              disabled={loading}
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={idsExport.length <= 0}
              content={<FileDownloadIcon />}
            />
          </Stack>
        </Stack>
      </form>
    </Box>
  );

  return (
    <V2Page title={BC[0].label}>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}

        {data?.items?.length > 0 && (
          <Box fullWidth cssBox={isMobile ? 'padding-bottom: 120px;' : ''}>
            <SimpleTable
              total={data.total}
              columns={columns}
              rows={data.items}
              page={1 + Math.floor(watch('offset') / defaultLimit)}
              count={Math.ceil(data.total / defaultLimit)}
              onPageChange={onPageChange}
            />
          </Box>
        )}
      </Page>

      <Stack
        direction={isMobile ? 'column' : 'row'}
        gap={2}
        sx={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          zIndex: 99,
          position: 'fixed',
          bottom: 10,
          left: isMobile ? '0' : '35%',
          width: isMobile ? '100%' : 'auto',
          backgroundColor: '#F2F2F2',
          border: '1px solid #ddd',
          borderRadius: '12px',
          padding: '12px 16px'
        }}
      >
        <Stack
          direction={'row'}
          spacing={2}
          sx={{
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
            Số giao dịch: {itemSelected?.length || 0}
          </Typography>
          <ComboBox
            options={processStatusesUpdate}
            label="Trạng thái"
            onChange={v => setProcessStatusUpdate(v)}
            value={processStatusUpdate}
            sx={{ width: 230, background: 'white' }}
            size={defaultSize}
          />
        </Stack>

        <Button
          variant="contained"
          sx={{ width: 100, backgroundColor: '#D14200' }}
          onClick={() => onHandleUpdateStatus()}
        >
          Lưu
        </Button>
      </Stack>
    </V2Page>
  );
};

export default VATInvoiceRequest;
