import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { paygateAction, paygateTransAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DataTable, DateFilterForm, Title } from 'components/common';
import * as yup from 'yup';
import {
  websites,
  MSG_TYPES,
  dateTypes,
  isDateValid,
  formatDateTime,
  resetTime,
  formatNumber,
  DATE_RANGE_TYPES
} from 'utils';
import { format } from 'date-fns';
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  TextField,
  Stack,
  Select
} from '@mui/material';
import router from 'next/router';
// import { DatePicker } from '@mui/lab';
import { toast } from 'react-toastify';
import Head from 'next/head';
import { MainContent } from 'components/layout/common';

const defaultWidth = { width: 200 };
const defaultSize = 'small';
const limitDays = 180;
const getEndDateValid = (start_date, end_date, limit) => {
  let startDate = new Date(start_date);
  let endDate = resetTime(end_date, 23, 59, 59, 999);

  let newEndDate = new Date(startDate.setDate(startDate.getDate() + limitDays));
  newEndDate = resetTime(newEndDate, 23, 59, 59, 999);

  const checkDate =
    (newEndDate.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24);

  if (checkDate.toFixed() < 0) {
    return newEndDate;
  } else {
    return endDate;
  }
};

const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup
      .date()
      .nullable()
      .typeError('Ngày bắt đầu không hợp lệ')
      .max(
        yup.ref('end_date'),
        'Ngày bắt đầu không được lớn hơn ngày kết thúc'
      ),
    end_date: yup
      .date()
      .nullable()
      .typeError('Ngày kết thúc không hợp lệ')
      .min(
        yup.ref('start_date'),
        'Ngày kết thúc không được nhỏ hơn ngày bắt đầu'
      )
      .when('start_date', (start_date, field, obj) => {
        if (isDateValid(start_date) && isDateValid(obj.value)) {
          let endDateValid = getEndDateValid(start_date, obj.value, limitDays);
          return field.max(
            endDateValid,
            'Ngày kết thúc không được vượt 180 hơn ngày bắt đầu.(' +
              format(endDateValid, 'dd/MM/yyyy') +
              ')'
          );
        }
      }),
    paygate_id: yup.number(),
    site_id: yup.number(),
    status: yup.number(),
    keyword_type: yup.string(),
    keyword: yup.string()
  })
  .required();

const status = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Chưa thanh toán'
  },
  {
    value: 2,
    label: 'Đã thanh toán'
  },
  {
    value: 3,
    label: 'Lỗi'
  }
];

const keywordTypes = [
  {
    value: 'invoice',
    label: 'Mã hóa đơn'
  },
  {
    value: 'code',
    label: 'Mã giao dịch'
  },
  {
    value: 'wallet',
    label: 'Mã giao dịch ví'
  },
  {
    value: 'phone',
    label: 'Điện thoại'
  }
];

const renderStatus = cell => {
  const { is_paid, is_error } = cell.row.values;
  return is_error ? 'Lỗi' : is_paid ? 'Đã thanh toán' : 'Chưa thanh toán';
};
const renderActions = ({ cell, dispatch }) => {
  const { id } = cell.row.values;

  const checkPaygateTranStatusHandler = e => {
    e.preventDefault();

    dispatch(paygateTransAction.checkPaygateTranStatus.request({ id: id }));
  };

  return (
    <>
      <Button
        color="warning"
        size="small"
        variant="contained"
        style={{ width: 90, marginRight: 2 }}
        onClick={checkPaygateTranStatusHandler}
      >
        Cập nhật
      </Button>
      <Button
        color="warning"
        size="small"
        variant="contained"
        style={{ width: 90, marginRight: 2 }}
        onClick={() => {
          router.push(
            {
              pathname: '/paygate-trans/details',
              hash: stringify({ id: id })
            },
            null,
            { shallow: true }
          );
        }}
      >
        Chi tiết
      </Button>
      <Button
        color="error"
        size="small"
        variant="contained"
        style={{ width: 125 }}
        onClick={() =>
          dispatch(paygateTransAction.refundPaygateTrans.request({ id }))
        }
      >
        Hủy giao dịch
      </Button>
    </>
  );
};

const PaygateTrans = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const curDate = new Date();
  const defaultStartDate = new Date(curDate.setDate(curDate.getDate() - 180));
  const [searchOnlyKeyword, setSearchOnlyKeyword] = useState(false);
  const [keywordTypeIsPhone, setKeywordTypeIsPhone] = useState(false);
  // Render
  const columns = [
    {
      Header: 'Stt',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 10
    },
    {
      accessor: 'id'
    },
    {
      accessor: 'is_error'
    },
    {
      accessor: 'is_paid'
    },
    {
      Header: 'Mã giao dịch',
      accessor: 'code',
      width: 70
    },
    {
      Header: 'Mã hóa đơn',
      accessor: 'invoice_code',
      width: 70
    },
    {
      Header: 'Mã GD ví',
      accessor: 'wallet_tran_code',
      width: 70
    },
    {
      Header: 'Số tiền',
      accessor: 'amount',
      width: 70,
      Cell: cell => <>{formatNumber(cell.row.values.amount, 0, true)}</>
    },
    {
      Header: 'Khuyến mãi',
      accessor: 'bonus',
      width: 70,
      Cell: cell => <>{formatNumber(cell.row.values.bonus, 0, true)}</>
    },
    {
      Header: 'Trạng thái',
      accessor: 'status',
      widht: 70,
      Cell: cell => renderStatus(cell)
    },
    {
      Header: 'Ngày thanh toán',
      accessor: 'payment_date',
      width: 70,
      Cell: cell => <>{formatDateTime(cell.row.values.payment_date)}</>
    },
    {
      Header: 'Ngày tạo',
      accessor: 'created',
      width: 70,
      Cell: cell => <>{formatDateTime(cell.row.values.created)}</>
    },
    {
      id: 'actions',
      align: 'center',
      width: 180,
      Cell: cell => renderActions({ cell, dispatch })
    }
  ];

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      date_type: dateTypes[0].value,
      site_id: websites[0].value,
      start_date: defaultStartDate,
      end_date: new Date(),
      paygate_id: 0,
      status: status[0].value,
      keyword_type: keywordTypes[0].value,
      keyword: ''
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const {
    paygateTrans,
    loading,
    message,
    defaultLimit,
    refesh,
    refundPaygateTrans
  } = useSelector(state => state.paygateTran);

  const { getWalletPaygates } = useSelector(state => state.paygate);

  const { items, total, page, pageCount } = paygateTrans;

  useEffect(() => {
    dispatch(
      paygateAction.getWalletPaygates.request({
        source_id: 8
      })
    );
    return () => dispatch(paygateTransAction.resetState);
  }, []);

  // Handle error of refundPaygateTrans action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = refundPaygateTrans;
    if (!loading && type) {
      toast.error(message);
    }
  }, [refundPaygateTrans.loading]);

  // Handle success of refundPaygateTrans action
  useEffect(() => {
    const { result } = refundPaygateTrans;
    if (result) {
      const { message } = result;
      toast.success(message);
      onSubmit({ preventDefault: x => x });
    }
  }, [refundPaygateTrans.result]);

  // Handle search only keyword
  useEffect(() => {
    if (getValues('keyword') !== '') {
      setSearchOnlyKeyword(true);
    } else {
      setSearchOnlyKeyword(false);
    }
  }, [watch('keyword')]);

  useEffect(() => {
    if (getValues('keyword_type') !== 'phone') {
      setKeywordTypeIsPhone(false);
    } else {
      setKeywordTypeIsPhone(true);
    }
  }, [watch('keyword_type')]);

  const [rangeDate, setRangeDate] = useState(() => {
    const params = parse(location.hash, { parseNumbers: true });

    const nextParams = {
      error: false,
      keyDate: DATE_RANGE_TYPES.TEN_DAYS,
      beginDate: new Date(), // Ngày default cho ô Ngày bắt đầu
      endDate: new Date() // Ngày default cho ô Ngày ngày kết thúc
    };
    if (params.key_date) {
      nextParams.keyDate = params.key_date;
    }
    if (params.start_date) {
      nextParams.beginDate = new Date(params.start_date);
    }
    if (params.end_date) {
      nextParams.endDate = new Date(params.end_date);
    }
    return nextParams;
  });

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });

      reset(params);
      fetchPaygateTrans(params, params.offset, params.limit);
    }
  }, []);

  const onPageChange = (e, page) => {
    const values = getValues();
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchPaygateTrans(values, offset, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();

    handleSubmit(onGetPaygateTrans)();
  };

  const onGetPaygateTrans = values => {
    fetchPaygateTrans(values, 0, defaultLimit);
  };

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
    ) {
      let { type, content } = message;

      toast(content, {
        type
      });
      dispatch(paygateTransAction.paygateTranscleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      const values = getValues();
      fetchPaygateTrans(values, values.offset, values.limit);
    }
  }, [refesh]);

  const fetchPaygateTrans = (params, offset, limit) => {
    params.offset = offset;
    params.limit = limit;

    const {
      beginDate: start_date,
      endDate: end_date,
      keyDate: key_date
    } = rangeDate;
    if (start_date !== null && end_date !== null) {
      // Ngày bắt đầu cần có time là '00:00:00'.
      params.start_date = resetTime(
        new Date(start_date),
        0,
        0,
        0
      ).toISOString();
      // Ngày kết thúc cần có time là '23:59:59'.
      params.end_date = resetTime(
        new Date(end_date),
        23,
        59,
        59,
        999
      ).toISOString();
      params.key_date = key_date;
    }
    router.push(
      {
        pathname: '/paygate-trans',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(paygateTransAction.getPaygateTrans.request(params));
  };
  return (
    <>
      <Head>
        <title>Danh sách giao dịch</title>
      </Head>
      <MainContent>
        <Box m={4}>
          <Title name="Danh sách giao dịch" />
          <Backdrop
            open={loading}
            sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
          >
            <CircularProgress />
          </Backdrop>
          <Paper sx={{ padding: 2 }}>
            <form onSubmit={onSubmit}>
              <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
                <FormControl style={defaultWidth}>
                  <InputLabel id="date_type_label">Loại thời gian</InputLabel>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="date_type_label"
                        label="Loại thời gian"
                        variant="outlined"
                        size={defaultSize}
                        disabled={searchOnlyKeyword}
                      >
                        {dateTypes.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <DateFilterForm
                  width={200} // Độ dài của ô ngày tháng mặc định là 300
                  spacing={2} // Khoãng cách giữa các ô mặc định là 2
                  size={defaultSize} // Kích thước của ô (small/medium) mặc định là medium
                  value={rangeDate}
                  onChange={setRangeDate}
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
                />
              </Stack>
              <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
                <FormControl style={defaultWidth}>
                  <InputLabel id="status_label">
                    Trạng thái giao dịch
                  </InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="status_label"
                        label="Trạng thái giao dịch"
                        variant="outlined"
                        size={defaultSize}
                        disabled={searchOnlyKeyword}
                      >
                        {status.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl style={defaultWidth}>
                  <InputLabel id="paygate_id_label">Ví điện tử</InputLabel>
                  <Controller
                    name="paygate_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="paygate_id_label"
                        label="Ví điện tử"
                        variant="outlined"
                        size={defaultSize}
                        disabled={searchOnlyKeyword}
                      >
                        {
                          <MenuItem key={0} value={0}>
                            Tất cả
                          </MenuItem>
                        }
                        {getWalletPaygates.results.items.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.code}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl style={defaultWidth}>
                  <InputLabel id="site_id_label">Website</InputLabel>
                  <Controller
                    name="site_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="site_id_label"
                        label="Website"
                        variant="outlined"
                        size={defaultSize}
                        disabled={searchOnlyKeyword}
                      >
                        {websites.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Stack>
              <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
                <FormControl style={defaultWidth}>
                  <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                  <Controller
                    name="keyword_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="keyword_type_label"
                        label="Loại từ khóa"
                        variant="outlined"
                        size={defaultSize}
                      >
                        {keywordTypes.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      style={{ width: 415 }}
                      size={defaultSize}
                      label="Từ khóa"
                      id="keyword"
                    />
                  )}
                />

                <Button
                  style={{ width: 200 }}
                  variant="contained"
                  type="Submit"
                  disabled={loading}
                >
                  Tìm kiếm
                </Button>
              </Stack>
            </form>
          </Paper>
          <DataTable
            columns={columns}
            items={items}
            limit={defaultLimit}
            stickyHeader
            mode="normal"
            page={page}
            pageCount={pageCount}
            onChange={onPageChange}
            hiddenColumns={['id', 'is_error', 'is_paid']}
          />
        </Box>
      </MainContent>
    </>
  );
};
export default PaygateTrans;
