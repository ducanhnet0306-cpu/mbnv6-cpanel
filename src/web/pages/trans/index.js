import { format } from 'date-fns';
import * as yup from 'yup';
import { memo, useEffect, useState } from 'react';
import { Button, Stack, TextField, MenuItem } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { DataTable, PhoneInput } from 'components/common';
import { MainContent } from 'components/layout/common';
import { transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { DatePicker } from '@mui/lab';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import { toast } from 'react-toastify';
import { defaultDateFormat, defaultDateMask } from 'utils';

const defaultLimit = 20;
const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultStartDate = new Date(new Date().setDate(new Date().getDate() - 1));
const defaultEndDate = new Date();

const schema = yup
  .object({
    phone: yup
      .string()
      .matches(/(^$)||\d/, resources.common.phoneIsInvalidLength),
    code_type: yup.string(),
    code: yup.string(),
    paygate_id: yup.string(),
    tran_type_id: yup.string(),
    date_type: yup.string(),
    start_date: yup
      .date()
      .max(yup.ref('end_date'), resources.common.startDateMustLessThanEndDate),
    end_date: yup
      .date()
      .min(yup.ref('start_date'), resources.common.startDateMustLessThanEndDate)
  })
  .required();

const codeTypes = [
  {
    value: '-',
    label: '---'
  },
  {
    value: 'all',
    label: 'Tất cả'
  },
  {
    value: 'invoice_code',
    label: 'Mã hóa đơn'
  },
  {
    value: 'code',
    label: 'Mã giao dịch'
  },
  {
    value: 'bank_code',
    label: 'Mã ngân hàng'
  }
];

const transTypes = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: '1',
    label: 'Nạp tiền'
  },
  {
    value: '3',
    label: 'Thanh toán'
  },
  {
    value: '4',
    label: 'Chuyển tiền'
  },
  {
    value: '51',
    label: 'Hủy nạp tiền'
  },
  {
    value: '53',
    label: 'Hủy thanh toán'
  },
  {
    value: '54',
    label: 'Hủy chuyển tiền'
  }
];

const dateTypes = [
  {
    value: '-',
    label: '---'
  },
  {
    value: 'all',
    label: 'Tất cả'
  },
  {
    value: 'created',
    label: 'Ngày tạo'
  },
  {
    value: 'bank_date',
    label: 'Ngày ngân hàng'
  }
];

const payGates = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Vietcombank'
  },
  {
    value: 2,
    label: 'Momo'
  },
  {
    value: 3,
    label: 'ZaloPay'
  }
];

const actions = cell => {
  const router = useRouter();

  const { id } = cell.row.original;

  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/trans/details',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        >
          Chi tiết
        </Button>
      </Stack>
    </>
  );
};

const columns = [
  {
    Header: '#',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 50
  },
  {
    Header: 'Mã GD',
    accessor: 'code',
    width: 50
  },
  {
    Header: 'Ngày GD',
    accessor: 'tran_date',
    width: 50
  },
  {
    Header: 'Ngày NH',
    accessor: 'bank_date',
    width: 50
  },
  {
    Header: 'Loại GD',
    accessor: 'tran_type_id',
    width: 50
  },
  {
    Header: 'Từ TK',
    accessor: 'from_account_no',
    width: 50
  },
  {
    Header: 'Đến TK',
    accessor: 'to_account_no',
    width: 50
  },
  {
    Header: 'Người tạo',
    accessor: 'created_by',
    width: 50
  },
  {
    Header: 'Mã HĐ',
    accessor: 'invoice_code',
    width: 50
  },
  {
    Header: 'Kênh GD',
    accessor: 'paygate_id',
    width: 50
  },
  {
    Header: 'Số tiền',
    accessor: 'total',
    width: 100
  },
  {
    Header: 'TKC',
    accessor: 'amount',
    width: 100
  },
  {
    Header: 'KM',
    accessor: 'bonus',
    width: 100
  },
  {
    id: 'actions',
    Header: 'Thao tác',
    headerAlign: 'center',
    align: 'center',
    Cell: cell => actions(cell)
  }
];

const GetTransactions = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getTransactions,
    getTransactions: { results, loading, message }
  } = useSelector(state => state.trans);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      phone: '',
      code_type: codeTypes[0].value,
      paygate_id: payGates[0].value,
      tran_type_id: transTypes[0].value,
      date_type: dateTypes[0].value,
      start_date: defaultStartDate,
      end_date: defaultEndDate
    }
  });

  const [input, setInput] = useState({
    codeType: '-',
    dateType: '-'
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      let params = parse(location.hash, { parseNumbers: false });
      setInput({
        dateType: params.date_type,
        codeType: params.code_type
      });
      reset({
        ...params,
        start_date: new Date(params.start_date),
        end_date: new Date(params.end_date)
      });
    }
    handleGet();
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const GetTransactions = params => {
    dispatch(transAction.getTransactions.request(params));
  };

  const handleSelect = value => e => {
    setInput({ ...input, [value]: e.target.dataset.value || '-' });
  };

  const handleGet = (e, page = 1) => {
    let offset = (page - 1) * defaultLimit;
    let queries = getValues();
    let startDate = format(queries.start_date, 'yyyy-MM-dd');
    let endDate = format(queries.end_date, 'yyyy-MM-dd');

    let params = {
      ...queries,
      start_date: startDate,
      end_date: endDate,
      offset: offset,
      limit: defaultLimit
    };

    router.push(
      {
        pathname: '/trans',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    GetTransactions(params);
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    handleGet();
  };

  // Render.
  return (
    <MainContent>
      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <h1>Lịch sử giao dịch</h1>

        <Button variant="contained" onClick={() => router.push('/')}>
          Back
        </Button>
      </Stack>

      <br />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <>
            <Stack direction="row" spacing={2}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    sx={{ minWidth: 250 }}
                    {...field}
                    label="Số điện thoại"
                    error={!!errors.phone}
                    helperText={errors.phone ? errors.phone.message : ''}
                  />
                )}
              />

              <Controller
                name="tran_type_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    select
                    fullWidth
                    id={name}
                    label="Loại giao dịch"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.tran_type_id}
                    helperText={
                      errors.tran_type_id ? errors.tran_type_id?.message : ''
                    }
                    inputRef={ref}
                  >
                    {transTypes.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <Controller
                name="paygate_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    select
                    fullWidth
                    id={name}
                    label="Cổng thanh toán"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.paygate_id}
                    helperText={
                      errors.paygate_id ? errors.paygate_id?.message : ''
                    }
                    inputRef={ref}
                  >
                    {payGates.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>

            <Stack direction="row" spacing={2}>
              <Controller
                name="code_type"
                control={control}
                render={({ field: { value, name, ref, onChange } }) => (
                  <TextField
                    select
                    fullWidth
                    id={name}
                    label="Loại mã"
                    value={value}
                    onChange={onChange}
                    onClick={handleSelect('codeType')}
                    error={!!errors.code_type}
                    helperText={
                      errors.code_type ? errors.code_type?.message : ''
                    }
                    inputRef={ref}
                  >
                    {codeTypes.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <Controller
                name="code"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    fullWidth
                    disabled={input.codeType === '-'}
                    type="text"
                    id={name}
                    label="Mã"
                    value={value}
                    inputProps={{ maxLength: 15 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.code}
                    helperText={errors.code ? errors.code?.message : ''}
                    inputRef={ref}
                  />
                )}
              />
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
              <Controller
                name="date_type"
                control={control}
                render={({ field: { value, name, ref, onChange } }) => (
                  <TextField
                    sx={{ width: '25ch' }}
                    select
                    id={name}
                    label="Loại ngày"
                    value={value}
                    onChange={onChange}
                    onClick={handleSelect('dateType')}
                    error={!!errors.date_type}
                    helperText={
                      errors.date_type ? errors.date_type?.message : ''
                    }
                    inputRef={ref}
                  >
                    {dateTypes.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <Controller
                name="start_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    disabled={input.dateType === '-'}
                    label="Ngày bắt đầu"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    // maxDate={watch('end_date') || defaultEndDate}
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
                    disabled={input.dateType === '-'}
                    label="Ngày kết thúc"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    minDate={watch('start_date')}
                    // maxDate={defaultEndDate}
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
              <Button
                type="submit"
                sx={{ height: '3.5rem' }}
                variant="contained"
                color="primary"
                disabled={isSubmitting}
              >
                Hiển thị
              </Button>
            </Stack>
          </>
        </Stack>
      </form>

      {results.total > 0 && (
        <DataTable
          stickyHeader
          mode="normal"
          loading={loading}
          columns={columns}
          onChange={handleGet}
          {...results}
        />
      )}
    </MainContent>
  );
};

export default memo(GetTransactions);
