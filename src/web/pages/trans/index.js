import { format } from 'date-fns';
import * as yup from 'yup';
import { memo, useEffect, useState } from 'react';
import {
  Button,
  Stack,
  TextField,
  MenuItem,
  Autocomplete
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { DataTable, DateFilterForm, PhoneInput } from 'components/common';
import { MainContent } from 'components/layout/common';
import { depositAction, transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import { toast } from 'react-toastify';
import { DATE_RANGE_TYPES, formatCurrency, formatDateTime } from 'utils';

import { getTranTypes } from 'utils/util';

const defaultLimit = 20;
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
    value: '6',
    label: 'Ngân hàng'
  },
  {
    value: '5',
    label: 'Nạp tiền mặt'
  },
  {
    value: '8',
    label: 'Ví điện tử'
  }
];

const dateTypes = [
  {
    value: 'created',
    label: 'Ngày tạo'
  },
  {
    value: 'bank_date',
    label: 'Ngày ngân hàng'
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

const renderTranType = cell => {
  const { original } = cell.row;
  return <>{getTranTypes(original.tran_type_id)}</>;
};

const renderPaygate = cell => {
  const { original } = cell.row;
  return <>{getTranTypes(original.tran_type_id)}</>;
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
    Cell: cell => formatDateTime(cell.row.original.tran_date)
  },
  {
    Header: 'Ngày NH',
    accessor: 'bank_date',
    width: 50,
    Cell: cell => formatDateTime(cell.row.original.bank_date)
  },
  {
    Header: 'Loại GD',
    accessor: 'tran_type_id',
    width: 50,
    Cell: cell => renderTranType(cell)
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
    width: 100,
    Cell: cell => formatCurrency(cell.value)
  },
  {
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

  const { getPaygates } = useSelector(state => state.deposit);
  const [gate, setGate] = useState(null);

  const [phone, setPhone] = useState(null);
  const [code, setCode] = useState(null);

  const {
    getWalletPaygate: { result }
  } = useSelector(state => state.paygate);

  const getWalletPaygate = ({ id }) => {
    dispatch(paygateAction.getWalletPaygate.request({ id }));
  };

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
      code_type: phone == null ? codeTypes[0].value : 0,
      paygate_id: phone == null ? '' : 0,
      tran_type_id: phone == null ? transTypes[0].value : 0,
      date_type: dateTypes[0].value,
      start_date: '',
      end_date: ''
    }
  });

  const pay_source = watch('tran_type_id');

  const dispatchGetPaygates = source_id =>
    dispatch(depositAction.getPaygates.request({ source_id }));

  useEffect(() => {
    dispatchGetPaygates(pay_source);
  }, [pay_source]);

  useEffect(() => {
    if (getPaygates.paygates.length > 0) {
      setGate(getPaygates.paygates[0]);
      setValue('paygate_id', getPaygates.paygates[0].id);
    } else {
      setGate(null);
    }
  }, [getPaygates]);

  useEffect(() => {
    if (getValues('phone').length > 0) {
      setPhone(getValues('phone'));
    } else {
      setPhone(null);
    }
  }, [getValues('phone')]);

  useEffect(() => {
    if (getValues('code').length > 0) {
      setCode(getValues('code'));
    } else {
      setCode(null);
    }
  }, [getValues('code')]);

  const [rangeDate, setRangeDate] = useState({
    error: false,
    keyDate: DATE_RANGE_TYPES.TEN_DAYS,
    beginDate: '',
    endDate: ''
  });

  useEffect(() => {
    setValue('start_date', new Date(rangeDate.beginDate));
    setValue('end_date', new Date(rangeDate.endDate));
    setValue('key_date', new Date(rangeDate.keyDate));
  }, [rangeDate]);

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

  // useEffect(() => {
  //   handleGet();
  // }, []);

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
    let startDate = format(queries.start_date, 'yyyy-MM-dd');
    let endDate = format(queries.end_date, 'yyyy-MM-dd');

    let params = {
      ...queries,
      start_date: code == null ? startDate : '',
      end_date: code == null ? endDate : '',
      offset: offset,
      limit: defaultLimit,
      code_type: phone == null ? codeTypes[0].value : 0,
      paygate_id:
        (phone == null && code == null) || (phone && code)
          ? getPaygates.paygates[0]
          : 0,
      tran_type_id:
        (phone == null && code == null) || (phone && code)
          ? transTypes[0].value
          : 0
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
                    disabled={getValues('code') !== '' ? true : false}
                    sx={{ minWidth: 250 }}
                    {...field}
                    label="Số điện thoại"
                    value={getValues('code') !== '' ? '' : field.value}
                    error={!!errors.phone}
                    helperText={errors.phone ? errors.phone.message : ''}
                  />
                )}
              />

              <Controller
                name="code_type"
                control={control}
                render={({ field: { value, name, ref, onChange } }) => (
                  <TextField
                    disabled={getValues('phone') !== '' ? true : false}
                    select
                    sx={{ minWidth: 250 }}
                    id={name}
                    label="Loại tìm kiếm"
                    value={value}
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
                    disabled={getValues('phone') !== '' ? true : false}
                    sx={{ minWidth: 250 }}
                    type="text"
                    id={name}
                    label="Mã tìm kiếm"
                    value={getValues('phone') !== '' ? '' : value}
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

            <Stack direction="row" spacing={2}>
              <Controller
                name="tran_type_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    disabled={
                      getValues('phone') !== '' || getValues('code') !== ''
                        ? true
                        : false
                    }
                    select
                    sx={{ minWidth: 250 }}
                    id={name}
                    label="Loại giao dịch"
                    value={
                      getValues('phone') !== '' || getValues('code') !== ''
                        ? ''
                        : value
                    }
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

              <Autocomplete
                id="paygate_id"
                name="paygate_id"
                value={
                  (phone == null && code == null) || (phone && code)
                    ? gate
                    : null
                }
                options={getPaygates.paygates}
                renderInput={params => (
                  <TextField
                    {...params}
                    sx={{ minWidth: 250 }}
                    id="paygate_id"
                    label="Cổng thanh toán"
                  />
                )}
                disabled={
                  getValues('phone') !== '' || getValues('code') !== ''
                    ? true
                    : false
                }
                getOptionLabel={option => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_event, newPayGates) => {
                  if (newPayGates) {
                    setValue('paygate_id', newPayGates.id);
                    setGate(newPayGates);
                  }
                }}
              />
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
              {getValues('code') === '' && (
                <>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field: { value, name, ref, onChange } }) => (
                      <TextField
                        sx={{ minWidth: 250 }}
                        select
                        id={name}
                        label="Loại ngày"
                        value={value}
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

                  <DateFilterForm
                    width={250}
                    spacing={2}
                    direction="row"
                    value={rangeDate}
                    onChange={setRangeDate}
                  />
                </>
              )}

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
