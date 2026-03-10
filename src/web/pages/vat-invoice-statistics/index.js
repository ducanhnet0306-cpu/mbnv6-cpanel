import { Stack } from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  DateFilterForm,
  getDateRange,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { V2Page } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import React, { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  formatDateTime,
  MSG_TYPES,
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  FilterKeys,
  dateTypes
} from 'utils';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { taxInvoicesServices, walletPaygateServices } from 'services';
import { firstDayLastMonth } from 'components/v2/common/date-filter/date';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';

const BC = [{ label: 'Thống kê xuất hóa đơn' }];
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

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

const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };
const inputConfig = {
  sx: { width: '250px', background: 'white' },
  size: 'small'
};

const paymentGateway = [{ label: 'Tất cả', value: 0 }];
const PaygateId = {
  bank: 6,
  wallet: 8
};
const LastMount = () =>
  firstDayLastMonth.getFullYear() +
  '-0' +
  (firstDayLastMonth.getMonth() + 1) +
  '-01';

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  month: LastMount(),
  paygate_id: paymentGateway[0].value,
  date_type: dateTypes[0].value,
  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const VatInvoiceStatistics = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [listData, setListData] = useState({ items: [], total: 0 });
  const [paygates, setPaygates] = useState([]);
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const currentParamsRef = useRef({});

  useEffect(() => {
    getPaygates();
  }, []);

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
    fetchData(value, 0, defaultLimit);
  };

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const fetchData = async (data, offset, limit) => {
    setValue('offset', offset ?? 0);
    let params = {
      ...data,
      offset,
      limit
    };
    currentParamsRef.current = params;
    pushToBrowser(params);
    await getStatisticsApi(params);
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/vat-invoice-statistics',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  function handleDownload() {
    const { start_date, end_date, paygate_id } = currentParamsRef.current || {};
    downloadLink(
      IDENTITY_API_URL +
        'exports/tax-invoices/listing?' +
        stringify({ start_date, end_date, paygate_id }),
      'Thống kê xuất hóa đơn VAT.xlsx'
    );
  }

  /* Fetch data with location.hash*/
  const fetDataLocationHash = () => {
    const paramsPath = parse(location.hash, { parseNumbers: true });
    const values = getValues();
    if (Object.entries(paramsPath).length > 0) {
      const params = {
        ...defaultValues,
        ...paramsPath
      };
      reset({ ...params });
      fetchData(params, paramsPath.offset, defaultLimit);
      setDateRange({
        ...defaultDateRange,
        keyDate: paramsPath?.key_date,
        beginDate: formatDateTime(paramsPath.start_date, dateOnlyFormat),
        endDate: formatDateTime(paramsPath.end_date, dateOnlyFormat)
      });
    } else {
      fetchData(values, 0, defaultLimit);
    }
  };

  const getStatisticsApi = async params => {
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
      setListData({ total: dataRespTotal.total, items: listTemp });
    } else {
      toast(responseList.response?.message, { type: MSG_TYPES.ERROR });
      setListData({ items: [], total: 0 });
    }
    setLoading(false);
  };

  const getListing = async params =>
    await taxInvoicesServices.getStatisticsList(params);
  const getTotal = async params =>
    await taxInvoicesServices.getStatisticsTotal(params);

  const groupBy = (keys, array) =>
    array
      .filter(item => item.source_id === keys)
      .map(i => ({ label: i.name, value: i.id }));

  const getPaygates = async () => {
    const { response, success } = await walletPaygateServices.getAllPaygates();

    if (success && paygates.length <= 0) {
      const groupByWallet = groupBy(PaygateId.wallet, response);
      const groupByBank = groupBy(PaygateId.bank, response);
      setPaygates([
        ...new Set([...paymentGateway, ...groupByWallet, ...groupByBank])
      ]);
    }
  };
  const renderFilter = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={2} flexWrap="wrap" direction="column">
            <Stack gap={2} flexWrap="wrap" direction="row">
              {/* <SelectFilter
                label="Thời gian"
                value={watch('month')}
                onChange={v => setValue('month', v)}
                dataSource={getCurrentYearMonths()}
                sx={isMobile ? defaultSxMax : defaultSx}
                size={defaultSize}
                width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
              />
               */}
              <DateFilterForm
                value={dateRange}
                onChange={setDateRange}
                {...inputConfig.sx}
                excludeOptions={excludeDateTypes}
              />

              <ComboBox
                options={paygates}
                label="Cổng thanh toán"
                labelAttribute="label"
                valueAttribute="value"
                value={watch('paygate_id')}
                onChange={v => {
                  setValue('paygate_id', v || 0);
                }}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                sx={defaultSxMax}
                size={defaultSize}
                width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
              />

              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
              <CustomButton
                width={70}
                onClick={handleDownload}
                disabled={!listData?.items.length > 0}
                content={<FileDownloadIcon />}
              />
            </Stack>
          </Stack>
        </form>
      </Box>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', width: 150 },
    {
      id: 'month_display',
      label: 'Tháng',
      width: 300,
      render: row => `Tháng ${formatDateTime(row.issued_at, 'MM/yyyy')}`
    },
    {
      id: 'paygate_name',
      label: 'Cổng thanh toán',
      width: 300
    },
    {
      id: 'transaction_count',
      label: 'Số giao dịch',
      align: 'center'
    },
    {
      id: 'total_amount_display',
      label: 'Số tiền'
    }
  ];

  return (
    <V2Page title={BC[0].label}>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}

        {listData?.items?.length > 0 && (
          <Box fullWidth>
            <SimpleTable
              columns={columns}
              rows={listData.items}
              count={Math.ceil(listData.total / defaultLimit)}
              page={1 + Math.floor(watch('offset') / defaultLimit)}
              onPageChange={onPageChange()}
              total={listData.total}
            />
          </Box>
        )}
      </Page>
    </V2Page>
  );
};

export default VatInvoiceStatistics;
