import { useEffect } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { paygateAction, paygateTransAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Title } from 'components/common';
import * as yup from 'yup';
import DataTable from 'components/common/data-table';
import { websites, MSG_TYPES, dateTypes } from 'utils';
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
import {
  isDateValid,
  formatDateTime,
  resetTime,
  defaultDateFormat,
  defaultDateMask
} from 'utils/datetimeHelper';
import { DatePicker } from '@mui/lab';
import { toast } from 'react-toastify';

const defaultPage = 0;
const defaultWidth = { width: 200 };
const defaultSize = 'small';
const limitDays = 180;
const websitesFilter = [{ value: 0, label: 'Tất cả' }, ...websites];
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

const payGates = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Vietcombank'
  },
  {
    value: 2,
    label: 'Thanh toán qua Ví điện tử Momo'
  },
  {
    value: 3,
    label: 'Thanh toán qua Ví điện tử ZaloPay'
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
    dispatch(paygateTransAction.checkPaygateTranStatus.request(id));
  };
  return (
    <>
      <Button
        color="warning"
        size="small"
        variant="contained"
        style={{ marginRight: 2 }}
        onClick={checkPaygateTranStatusHandler}
      >
        Cập nhật
      </Button>
      <Button
        color="warning"
        size="small"
        variant="contained"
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
    </>
  );
};
const curDate = new Date();
const defaultStartDate = new Date(curDate.setDate(curDate.getDate() - 180));
const PaygateTrans = () => {
  const router = useRouter();
  const dispatch = useDispatch();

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
      width: 70
    },
    {
      Header: 'Khuyến mãi',
      accessor: 'bonus',
      width: 70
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
      site_id: websitesFilter[0].value,
      start_date: defaultStartDate,
      end_date: new Date(),
      paygate_id: payGates[0].value,
      status: status[0].value,
      keyword_type: keywordTypes[0].value,
      keyword: ''
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const { paygateTrans, loading, message, defaultLimit } = useSelector(
    state => state.paygateTran
  );
  const { paygates } = useSelector(state => state.paygate);
  const { items, total, page, pageCount } = paygateTrans;
  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      if (params.start_date) {
        params.start_date = new Date(params.start_date);
      }
      if (params.end_date) {
        params.end_date = new Date(params.end_date);
      }
      reset(params);
      fetchPaygateTrans(params, params.offset, params.limit);
    }
    fetchPaygates();
  }, []);

  const onPageChange = (e, page) => {
    const values = getValues();
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchPaygateTrans(values, offset, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();

    const [startDate, endDate] = getValues(['start_date', 'end_date']);
    if (startDate !== null || endDate !== null) {
      if (startDate === null || !isDateValid(startDate)) {
        setValue('start_date', new Date());
      } else if (endDate === null || !isDateValid(endDate)) {
        setValue('end_date', new Date());
      }
    }
    handleSubmit(onGetPaygateTrans)();
  };

  const onGetPaygateTrans = values => {
    fetchPaygateTrans(values, 0, defaultLimit);
  };

  const onCheckPaygateTranStatus = id => {
    dispatch(paygateTransAction.checkPaygateTranStatus.request({ id: id }));
  };
  useEffect(() => {
    if (message !== null && message.type === MSG_TYPES.ERROR) {
      let { type, content } = message;
      toast(content, {
        type,
        onClose: () => dispatch(paygateTransAction.paygateTranscleanMessage())
      });
    }
  }, [message]);

  const fetchPaygates = () => {
    dispatch(paygateAction.getPaygates.request());
  };
  const fetchPaygateTrans = (params, offset, limit) => {
    params.offset = offset;
    params.limit = limit;

    const { start_date, end_date } = params;
    if (start_date !== null && end_date !== null) {
      // Ngày bắt đầu cần có time là '00:00:00'.
      params.start_date = resetTime(start_date, 0, 0, 0).toISOString();
      // Ngày kết thúc cần có time là '23:59:59'.
      params.end_date = resetTime(end_date, 23, 59, 59, 999).toISOString();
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
            <Controller
              name="start_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày bắt đầu"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  maxDate={watch('end_date') || new Date()}
                  onChange={date => {
                    if (date !== null && isDateValid(date)) {
                      const endDate = getValues('end_date');
                      if (endDate === null) {
                        setValue('end_date', new Date());
                      }
                    }
                    field.onChange(date);
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      style={defaultWidth}
                      size={defaultSize}
                      error={!!errors.start_date}
                      helperText={errors.start_date?.message}
                    />
                  )}
                />
              )}
            />
            <Controller
              name="end_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày kết thúc"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  minDate={watch('start_date')}
                  maxDate={new Date()}
                  onChange={date => {
                    if (date !== null && isDateValid(date)) {
                      const startDate = getValues('start_date');
                      if (startDate === null) {
                        setValue('start_date', new Date());
                      }
                    }
                    field.onChange(date);
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      style={defaultWidth}
                      size={defaultSize}
                      error={!!errors.end_date}
                      helperText={errors.end_date?.message}
                    />
                  )}
                />
              )}
            />
            <FormControl style={defaultWidth}>
              <InputLabel id="status_label">Trạng thái giao dịch</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="status_label"
                    label="Loại thời gian"
                    variant="outlined"
                    size={defaultSize}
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
          </Stack>
          <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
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
                  >
                    {paygates.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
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
                  >
                    {websitesFilter.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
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
                  style={{ width: 400 }}
                  size={defaultSize}
                  label="Từ khóa"
                  id="keyword"
                />
              )}
            />

            <Button
              style={{ width: 150 }}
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
  );
};
export default PaygateTrans;
