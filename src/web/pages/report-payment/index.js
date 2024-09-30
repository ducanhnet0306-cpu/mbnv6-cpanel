import { Stack } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { reportPaymentAction } from 'redux/actions';
import {
  CellTypes,
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  FilterKeys,
  formatDateTime
} from 'utils';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { toast } from 'react-toastify';
import { downloadLink } from 'utils/download';
import { stringify } from 'query-string';

const defaultSx = { width: 250, background: 'white' };
const defaultGroupSx = { width: 350, background: 'white' };
const defaultLimit = 20;
const defaultSize = 'small';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  key_date: 1,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  offset: 0,
  limit: defaultLimit
};

const ReportPayment = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const currentParamsRef = useRef({});
  const isMobile = useIsMobile();

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const { reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });
  const { reportPayment, message, total, loading, totals } = useSelector(
    state => state.reportPayment
  );

  //------------------------Effects-------------------------
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    let { content, type } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }
  }, [message]);

  useEffect(() => {
    handleCleanMessage();
  }, []);

  useEffect(() => {
    const dataFromLocalStorage = JSON.parse(
      localStorage.getItem(FilterKeys.ReportPayment)
    );

    const dataDefault = getValues();

    if (dataFromLocalStorage) {
      fetchData(dataFromLocalStorage);
      setRangeDate({
        keyDate: dataFromLocalStorage.key_date,
        beginDate: dataFromLocalStorage.start_date,
        endDate: dataFromLocalStorage.end_date
      });
      reset({ ...dataFromLocalStorage });
    } else {
      fetchData(dataDefault);
    }
  }, []);

  //------------------------Functions-------------------------
  const handleCleanMessage = () => {
    dispatch(reportPaymentAction.clearAllReportPayment());
  };

  const onPageChange = () => {
    const params = getValues();
    return v =>
      fetchData({
        ...params,
        offset: (v - 1) * defaultLimit,
        limit: defaultLimit
      });
  };

  const fetchData = params => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    let buildParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };

    dispatch(reportPaymentAction.getReportPayment.request(buildParams));
    localStorage.setItem(FilterKeys.ReportPayment, JSON.stringify(buildParams));
  };

  function handleDownload() {
    const data = getValues();
    const start_date = data.start_date;
    const end_date = data.end_date;

    const params = {
      ...data,
      manage_id: data.manage_data?.manage_id,
      manage_group_id: data.manage_data?.manage_group_id
    };
    delete params.manage_data;
    delete params.limit;
    delete params.offset;

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/report-payment?' +
        stringify(currentParamsRef.current),
      'Thống kê thanh toán sale [từ ' +
        start_date +
        ' đến ' +
        end_date +
        '].xlsx'
    );
  }

  const handleFilterModal = () => {
    const params = getValues();
    fetchData({ ...params, offset: 0 });
  };

  /**
   * columns and rows for table totals
   */
  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 100 },
    {
      id: 'total_payment',
      label: 'Tổng TT',
      align: 'center',
      type: CellTypes.Money,
      minWidth: 120
    },
    {
      id: 'payment_customers',
      label: 'Tổng KH TT',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'mb_payment',
      label: 'Tổng TT MBN',
      align: 'center',
      type: CellTypes.Money,
      minWidth: 120
    },
    {
      id: 'mogi_payment',
      label: 'Tổng TT Mogi',
      align: 'center',
      type: CellTypes.Money,
      minWidth: 120
    },
    {
      id: 'vln_payment',
      label: 'Tổng TT VLN',
      align: 'center',
      type: CellTypes.Money,
      minWidth: 120
    }
  ];

  const renderTableTotal = useMemo(() => {
    const rowTotal = [{ total_type: 'Tổng cộng', ...totals }];

    return (
      <V2Box fullWidth>
        <SimpleTable columns={columnsTotal} rows={rowTotal} />
      </V2Box>
    );
  }, [totals]);

  const renderButtonFunction = row => {
    return (
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="flex-end"
      >
        <CustomButton
          content="Chi tiết"
          sx={{ background: '#0096FF' }}
          onClick={() =>
            router.push(
              {
                pathname: '/report-payment/detail',
                hash: stringify({
                  user_id: row.user_id,
                  full_name: row.full_name,
                  start_date: watch('start_date'),
                  end_date: watch('end_date')
                })
              },
              null,
              { shallow: true }
            )
          }
        />
      </Stack>
    );
  };

  const columns = [
    { id: 'crm_role', label: 'Nhóm', minWidth: 90 },
    { id: 'code', label: 'Mã nhân viên', minWidth: 150 },
    { id: 'user_name', label: 'Tên tài khoản', minWidth: 150 },
    { id: 'full_name', label: 'Tên nhân viên', minWidth: 150 },
    {
      id: 'payment_customers',
      label: 'Số KH TT',
      minWidth: 100,
      align: 'center'
    },
    {
      id: 'mb_payment',
      label: 'TT MBN',
      minWidth: 100,
      type: CellTypes.Money,
      align: 'left'
    },
    {
      id: 'mogi_payment',
      label: 'TT Mogi',
      minWidth: 100,
      type: CellTypes.Money,
      align: 'left'
    },
    {
      id: 'vln_payment',
      label: 'TT VLN',
      minWidth: 100,
      type: CellTypes.Money,
      align: 'left'
    },
    {
      id: 'total_payment',
      label: 'Tổng cộng',
      type: CellTypes.Money,
      minWidth: 100,
      align: 'left'
    },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      align: 'right',
      render: row => renderButtonFunction(row)
    }
  ];

  const renderTable = () => {
    return (
      <V2Box fullWidth>
        <SimpleTable
          columns={columns}
          rows={reportPayment}
          total={total}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
        />
      </V2Box>
    );
  };

  const renderFilter = () => {
    return (
      <Stack
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems={isMobile && 'center'}
        mb={1}
      >
        <DateFilterForm
          size={defaultSize}
          sx={defaultSx}
          width={defaultSx.width}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          direction={isMobile ? 'column' : 'row'}
          value={rangeDate}
          onChange={setRangeDate}
        />

        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
        >
          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size={defaultSize}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
            managerGroupSx={isMobile ? defaultSx : defaultGroupSx}
          />

          <Stack
            direction="row"
            spacing={{ xs: 1, sm: 2, md: 2 }}
            justifyContent="space-between"
          >
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
              onClick={handleFilterModal}
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={
                reportPayment && reportPayment.length === 0 ? true : false
              }
              content={<FileDownloadIcon />}
            />
          </Stack>
        </Stack>
      </Stack>
    );
  };

  return (
    <>
      <Head>
        <title>Thống kê thanh toán sale</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê thanh toán sale' }]} />
        }
      >
        {renderFilter()}
        {reportPayment.length > 0 && (
          <>
            {renderTableTotal} {renderTable()}
          </>
        )}
      </Page>
    </>
  );
};

export default ReportPayment;
