import { Stack } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { V2Page } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MSG_TYPES } from 'utils';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { taxInvoicesServices } from 'services';
import {
  firstDayLastMonth,
  getCurrentYearMonths
} from 'components/v2/common/date-filter/date';
import { useSelector } from 'react-redux';

const BC = [{ label: 'Thống kê xuất hóa đơn' }];

const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };

const paymentGateway = [
  { label: 'Tất cả', value: 0 },
  { label: 'Zalo MBN', value: 1 },
  { label: 'Momo MBN', value: 2 },
  { label: 'Zalo Mogi', value: 3 },
  { label: 'Momo Mogi', value: 4 },
  { label: 'ShopeePay', value: 5 },
  { label: 'ACB', value: 5 },
  { label: 'VCB', value: 6 },
  { label: 'Tech', value: 7 },
  { label: 'TM', value: 8 }
];
const LastMount = () =>
  firstDayLastMonth.getFullYear() +
  '-0' +
  (firstDayLastMonth.getMonth() + 1) +
  '-01';

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  month: LastMount(),
  payment_gateway: paymentGateway[0].value
};

const VatInvoiceStatistics = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [listData, setListData] = useState({ items: [], total: 0 });

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });
  const { self } = useSelector(state => state.user);

  // Admin, Operator, Wallet
  const allowView = useMemo(() => self?.is_operator || self?.is_wallet);

  useEffect(() => {
    fetDataLocationHash();
  }, []);

  const onSubmit = value => {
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

  const renderFilter = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={2} flexWrap="wrap" direction="row">
            <SelectFilter
              label="Thời gian"
              value={watch('month')}
              onChange={v => setValue('month', v)}
              dataSource={getCurrentYearMonths()}
              sx={defaultSx}
              size={defaultSize}
              width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
            />
            <SelectFilter
              label="Cổng thanh toán"
              value={watch('payment_gateway')}
              onChange={v => setValue('payment_gateway', v)}
              dataSource={paymentGateway}
              sx={defaultSx}
              size={defaultSize}
              width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
            />

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>
      </Box>
    );
  };

  const getPaymentGateway = id =>
    paymentGateway.find(i => i.value == id)?.label || '';

  const columns = [
    { id: 'index', label: 'STT', width: 150 },
    {
      id: 'month_display',
      label: 'Tháng',
      width: 300,
      render: row => `Tháng ${row.month_display}`
    },
    {
      id: 'payment_gateway',
      label: 'Cổng thanh toán',
      width: 300,
      render: row => getPaymentGateway(row?.payment_gateway)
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
