import {
  isDateValid,
  formatDateTime,
  defaultDateFormat,
  defaultDateMask,
  resetTime,
  formatCurrency,
  DATE_RANGE_TYPES,
  formatNumber
} from 'utils';
import { DateFilterForm } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';
import router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { invoiceAction, paygateAction } from 'redux/actions';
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
  TextField
} from '@mui/material';
import { DatePicker } from '@mui/lab';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DataTable, Title } from 'components/common';
import { toast } from 'react-toastify';
import ComboBox from 'components/common/combobox';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string(),
    paygate_id: yup.number(),
    status: yup.string(),
    manage_by: yup.number().nullable(true),
    keyword_type: yup.string(),
    keyword: yup.string()
  })
  .required();
const dateTypes = [
  {
    value: 'created',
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
  },
  {
    value: 'tran',
    label: 'Mã giao dịch'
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

const columns = paygates => [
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
    width: 70,
    Cell: cell => (
      <>
        {cell.row.values.amount !== undefined && cell.row.values.amount !== null
          ? formatNumber(cell.row.values.amount, 0, true)
          : ''}
      </>
    )
  },
  {
    Header: 'Cổng thanh toán',
    accessor: 'paygate_id',
    width: 70,
    Cell: cell => (
      <>
        {paygates.find(p => p.id == cell.row.values.paygate_id) !== undefined
          ? paygates.find(p => p.id == cell.row.values.paygate_id).name
          : ''}
      </>
    )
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

const defaultRangeDate = {
  error: false,
  keyDate: 1,
  beginDate: new Date(),
  endDate: new Date()
};

const Invoices = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();
  const [rangeDate, setRangeDate] = useState(undefined);
  const [searchOnlyKeyword, setSearchOnlyKeyword] = useState(false);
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
      start_date: '',
      end_date: '',
      paygate_id: 0,
      status: paymentStatus[0].value,
      manage_by: 0,
      keyword_type: keywordTypes[0].value,
      keyword: '',
      key_date: 1
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const { invoices } = useSelector(state => state.invoice);
  const { items, message, loading, page, pageCount } = invoices;
  const { compactCpanels } = useSelector(state => state.user);
  const { paygates } = useSelector(state => state.paygate);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parsNumbers: true });
      reset(params);

      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
      } else {
        setRangeDate(defaultRangeDate);
      }

      fetchInvoices(params, params.offset, params.limit);
    } else {
      setRangeDate(defaultRangeDate);
    }

    dispatch(paygateAction.getPaygates.request());
  }, []);

  useEffect(() => {
    if (rangeDate !== undefined) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    if (message !== null) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (getValues('keyword') === '') {
      setSearchOnlyKeyword(false);
    } else {
      setSearchOnlyKeyword(true);
    }
  }, [watch('keyword')]);

  const fetchInvoices = (params, offset, limit) => {
    params.offset = offset;
    params.limit = limit;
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
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onFilterInvoices)();
  };

  const onPageChange = (e, page) => {
    const values = getValues();

    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchInvoices(values, offset, defaultLimit);
  };

  return (
    <>
      <Head>
        <title>Danh sách hóa đơn</title>
      </Head>
      <MainContent>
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
              <Stack direction="row" spacing={1}>
                <Stack>
                  <Stack
                    direction="row"
                    spacing={2}
                    style={{ paddingTop: '10px' }}
                  >
                    <FormControl style={defaultWidth}>
                      <InputLabel id="keyword_type_label">
                        Loại từ khóa
                      </InputLabel>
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
                          style={{ width: 630 }}
                          id="keyword"
                          label="Từ khóa"
                          size={defaultSize}
                        />
                      )}
                    />
                    <FormControl style={{ width: 250 }}>
                      <InputLabel id="status_label">
                        Trạng thái thanh toán
                      </InputLabel>
                      <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                          <Select
                            {...field}
                            labelId="Trạng thái thanh toán"
                            label="Trạng thái thanh toán"
                            variant="outlined"
                            disabled={searchOnlyKeyword}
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
                  </Stack>
                  <Stack
                    direction="row"
                    spacing={2}
                    style={{ paddingTop: '10px' }}
                  >
                    <FormControl style={defaultWidth}>
                      <InputLabel id="date_type_label">
                        Loại thời gian
                      </InputLabel>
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
                    {rangeDate !== undefined && (
                      <DateFilterForm
                        width={200}
                        spacing={2}
                        direction="row"
                        size={defaultSize}
                        value={rangeDate}
                        onChange={setRangeDate}
                      />
                    )}
                    <FormControl style={{ width: 250 }}>
                      <InputLabel id="paygate_id_label">
                        Cổng thanh toán
                      </InputLabel>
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
                            disabled={searchOnlyKeyword}
                          >
                            <MenuItem key={0} value={0}>
                              Tất cả
                            </MenuItem>
                            {paygates.map(paygate => (
                              <MenuItem key={paygate.id} value={paygate.id}>
                                {paygate.name}
                              </MenuItem>
                            ))}
                          </Select>
                        )}
                      />
                    </FormControl>
                  </Stack>
                </Stack>
                <Stack style={{ paddingTop: '10px' }} spacing={1}>
                  <FormControl style={defaultWidth}>
                    <Controller
                      name="manage_by"
                      control={control}
                      render={({
                        field: { onChange, value, name, onBlur }
                      }) => (
                        <ComboBox
                          labelAttribute="user_name"
                          valueAttribute="id"
                          id={name}
                          value={parseInt(value)}
                          onChange={onChange}
                          options={compactCpanels}
                          label="Nhân viên chăm sóc"
                          size={defaultSize}
                          onBlur={onBlur}
                          disabled={searchOnlyKeyword}
                        />
                      )}
                    />
                  </FormControl>
                  <Button
                    style={{ width: 200, marginTop: '10px' }}
                    variant="contained"
                    type="Submit"
                    disabled={
                      loading ||
                      (rangeDate !== undefined ? rangeDate.error : false)
                    }
                  >
                    Tìm kiếm
                  </Button>
                </Stack>
              </Stack>
            </form>
          </Paper>

          <DataTable
            columns={columns(paygates)}
            items={items !== undefined && items.length > 0 ? items : []}
            limit={defaultLimit}
            stickyHeader
            mode="normal"
            page={page}
            pageCount={pageCount}
            onChange={onPageChange}
          />
        </Box>
      </MainContent>
    </>
  );
};
export default Invoices;
