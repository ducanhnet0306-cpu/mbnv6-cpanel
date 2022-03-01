import * as yup from 'yup';
import { memo, useEffect } from 'react';
import { Button, Stack, TextField, MenuItem } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { PhoneInput } from 'components/common';
import { MainContent } from 'components/layout/common';
import { transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { DatePicker } from '@mui/lab';
import DataTable from 'components/common/data-table';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import { phoneNumber } from 'utils';
import { toast } from 'react-toastify';
import {
  isDateValid,
  formatDateTime,
  defaultDateFormat,
  defaultDateMask
} from 'utils/datetimeHelper';

const defaultLimit = 5;
const defaultSize = 'small';
const defaultWidth = { width: 200 };

const schema = yup
  .object({
    phone: yup
      .string()
      .required(resources.common.phoneIsRequired)
      .matches(phoneNumber, resources.common.phoneIsInvalidLength),
    code_type: yup.string().required(resources.transaction.codeTypeIsRequired),
    code: yup.string().required(resources.transaction.codeIsRequired),
    pay_gate_id: yup
      .string()
      .required(resources.transaction.tranTypeIsRequired),
    tran_type_id: yup
      .string()
      .required(resources.transaction.tranTypeIsRequired),
    date_type: yup.string().required(resources.transaction.dateTypeIsRequired),
    start_date: yup
      .date()
      .nullable()
      .typeError(resources.common.startDateIsInvalid)
      .max(yup.ref('end_date'), resources.common.startDateMustLessThanEndDate),
    end_date: yup
      .date()
      .nullable()
      .typeError(resources.common.endDateIsInvalid)
      .min(
        yup.ref('start_date'),
        resources.common.endDateMustGreaterThanStartDate
      )
  })
  .required();

const codeTypes = [
  {
    value: 'invoiceCode',
    label: 'Mã hóa đơn'
  },
  {
    value: 'transCode',
    label: 'Mã giao dịch'
  },
  {
    value: 'bankCode',
    label: 'Mã ngân hàng'
  }
];

const transTypes = [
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
    value: 'creationDate',
    label: 'Ngày tạo'
  },
  {
    value: 'bankDate',
    label: 'Ngày ngân hàng'
  }
];

const payGates = [
  {
    value: 0,
    label: 'Vietcombank'
  },
  {
    value: 1,
    label: 'Momo'
  },
  {
    value: 2,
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
    width: 50,
    Cell: cell => <>{formatDateTime(cell.row.values.tran_date)}</>
  },
  {
    Header: 'Ngày NH',
    accessor: 'bank_date',
    width: 50,
    Cell: cell => <>{formatDateTime(cell.row.values.bank_date)}</>
  },
  {
    Header: 'Loại GD',
    accessor: 'tran_type_name',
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
    accessor: 'paygate_name',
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
    getTransactions: { results, loading, message }
  } = useSelector(state => state.trans);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      phone: '',
      code_type: '',
      pay_gate_id: '',
      tran_type_id: '',
      date_type: '',
      startDate: null,
      endDate: null
    }
  });

  // Effects.
  useEffect(() => {
    handleGet();
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const GetTransactions = params => {
    dispatch(transAction.getTransactions.request(params));
  };

  const handleGet = (e, page = 1) => {
    let offset = (page - 1) * defaultLimit;
    let queries = getValues();
    let params = { ...queries, offset: offset, limit: defaultLimit };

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

    let params = { ...data, offset: 0, limit: defaultLimit };

    GetTransactions(params);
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
                    fullWidth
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
                name="pay_gate_id"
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
                    error={!!errors.pay_gate_id}
                    helperText={
                      errors.pay_gate_id ? errors.pay_gate_id?.message : ''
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    select
                    fullWidth
                    id={name}
                    label="Loại mã"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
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
                    type="text"
                    id={name}
                    label="Mã"
                    value={value}
                    inputProps={{ maxLength: 10 }}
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    sx={{ width: '25ch' }}
                    select
                    id={name}
                    label="Loại ngày"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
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
            </Stack>
          </>

          <Button
            type="submit"
            sx={{ height: '3.5rem' }}
            variant="contained"
            color="primary"
            disabled={!isDirty || isSubmitting}
          >
            Hiển thị
          </Button>
        </Stack>
      </form>

      {results.page > 0 && (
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
