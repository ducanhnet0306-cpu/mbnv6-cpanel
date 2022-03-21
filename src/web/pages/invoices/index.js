import { roles } from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { invoiceAction, userAction } from 'redux/actions';
import {
  Box,
  Select,
  CircularProgress,
  Backdrop,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Alert
} from '@mui/material';
import { DatePicker } from '@mui/lab';
import DataTable from 'components/common/data-table';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  isDateValid,
  formatDateTime,
  defaultDateFormat,
  defaultDateMask,
  resetTime
} from 'utils/datetimeHelper';
import { Title } from 'components/common';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultPage = 0;
const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup
      .date()
      .nullable()
      .typeError('Ngày bắt đầu không hợp lệ')
      .max(
        yup.ref('end_date'),
        'Ngày bắt đầu không được lớn hơn Ngày kết thúc'
      ),
    end_date: yup
      .date()
      .nullable()
      .typeError('Ngày kết thúc không hợp lệ')
      .min(
        yup.ref('start_date'),
        'Ngày kết thúc không được nhỏ hơn Ngày bắt đầu'
      ),
    paygate_id: yup.number(),
    status: yup.string(),
    manage_by: yup.number(),
    keyword_type: yup.string(),
    keyword: yup.string()
  })
  .required();
const dateTypes = [
  {
    value: 'create',
    label: 'Ngày tạo'
  },
  {
    value: 'payment',
    label: 'Ngày thanh toán'
  }
];

const paymentStatus = [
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
  }
];

const payGates = [
  {
    value: 0,
    label: 'Vietcombank'
  },
  {
    value: 1,
    label: 'Thanh toán qua Ví điện tử Momo'
  },
  {
    value: 2,
    label: 'Thanh toán qua Ví điện tử ZaloPay'
  }
];

const keywordTypes = [
  {
    value: 'invoice',
    label: 'Mã hóa đơn'
  },
  {
    value: 'phone',
    label: 'Số điện thoại'
  },
  {
    value: 'classified',
    label: 'Mã tin'
  }
];

// Render.
const renderShowDetails = cell => {
  const { id } = cell.row.values;
  return (
    <>
      <Button
        color="warning"
        size="small"
        variant="contained"
        onClick={() => {
          router.push(
            {
              pathname: '/invoices/details',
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

const columns = [
  {
    Header: 'Stt',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 70
  },
  {
    accessor: 'id'
  },
  {
    Header: 'Mã hóa đơn',
    accessor: 'code',
    width: 70
  },
  ,
  {
    Header: 'Số tiền',
    accessor: 'amount',
    width: 70
  },
  {
    Header: 'Cổng thanh toán',
    accessor: 'paygate_id',
    width: 70
  },
  {
    Header: 'Ngày tạo',
    accessor: 'created',
    width: 70,
    Cell: cell => <>{formatDateTime(cell.row.values.created)}</>
  },
  {
    Header: 'Ngày thanh toán',
    accessor: 'payment_date',
    width: 70,
    Cell: cell => <>{formatDateTime(cell.row.values.payment_date)}</>
  },
  {
    Header: 'Người tạo',
    accessor: 'created_by',
    width: 70
  },
  {
    id: 'actions',
    align: 'center',
    Cell: cell => renderShowDetails(cell)
  }
];
const Invoices = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();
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
      start_date: null,
      end_date: null,
      paygate_id: payGates[0].value,
      status: paymentStatus[0].value,
      manage_by: 0,
      keyword_type: keywordTypes[0].value,
      keyword: ''
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const { invoices } = useSelector(state => state.invoice);
  const { items, error, loading, hasNext } = invoices;
  const [curPage, setCurPage] = useState(defaultPage);
  const { cpanel } = useSelector(state => state.user);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parsNumbers: true });
      if (params.start_date) {
        params.start_date = new Date(params.start_date);
      }
      if (params.end_date) {
        params.end_date = new Date(params.end_date);
      }
      reset(params);
      setCurPage(params.offset / params.limit);
      fetchInvoices(params, params.offset, params.limit);
    }

    getCpanels();
  }, []);

  const getCpanels = () => {
    let params = {
      keyword_type: 'Tên đăng nhập',
      keyword: '',
      status: 'Hiệu lực',
      role_id: roles.cpanels
    };

    dispatch(userAction.getCpanels.request(params));
  };
  const fetchInvoices = (params, offset, limit) => {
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
        pathname: '/invoices',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(invoiceAction.getInvoices.request(params));
  };

  const onFilterInvoices = values => {
    fetchInvoices(values, 0, defaultLimit);
    setCurPage(0);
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

    handleSubmit(onFilterInvoices)();
  };

  const onPageChange = (e, page) => {
    const values = getValues();

    fetchInvoices(values, page * defaultLimit, defaultLimit);
    setCurPage(page);
  };

  return (
    <Box m={4}>
      <Title name="Danh sách hóa đơn" />
      <br />
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>

      <Paper sx={{ padding: 2 }}>
        <form onSubmit={onSubmit}>
          <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
            <FormControl style={defaultWidth}>
              <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
              <Controller
                name="keyword_type"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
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
                  style={{ width: 550 }}
                  id="keyword"
                  label="Từ khóa"
                  size={defaultSize}
                />
              )}
            />
            <FormControl style={defaultWidth}>
              <InputLabel id="status_label">Trạng thái thanh toán</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="Trạng thái thanh toán"
                    variant="outlined"
                    size={defaultSize}
                  >
                    {paymentStatus.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <FormControl style={defaultWidth}>
              <InputLabel id="manage_by_label">Nhân viên chăm sóc</InputLabel>
              <Controller
                name="manage_by"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Nhân viên chăm sóc"
                    variant="outlined"
                    size={defaultSize}
                  >
                    {cpanel.cpanels.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.full_name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Stack>
          <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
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
            <FormControl style={{ width: 335 }}>
              <InputLabel id="paygate_id_label">Cổng thanh toán</InputLabel>
              <Controller
                name="paygate_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="paygate_id_label"
                    label="Cổng thanh toán"
                    variant="outlined"
                    size={defaultSize}
                  >
                    {payGates.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Button
              style={defaultWidth}
              variant="contained"
              type="Submit"
              disabled={loading}
            >
              Tìm kiếm
            </Button>
          </Stack>
        </form>
      </Paper>
      {error !== undefined && <Alert severity="warning">{error.message}</Alert>}

      <DataTable
        columns={columns}
        items={items}
        limit={defaultLimit}
        stickyHeader
        mode="unlimited"
        page={curPage}
        hasNext={hasNext}
        onChange={onPageChange}
      />
    </Box>
  );
};
export default Invoices;
