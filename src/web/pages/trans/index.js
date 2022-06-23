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
import { stringify } from 'query-string';
import {
  DataTable,
  DateFilterForm,
  Modal,
  NVCSSelection,
  PhoneInput,
  Title
} from 'components/common';
import { MainContent } from 'components/layout/common';
import { depositAction, transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import {
  DATE_RANGE_TYPES,
  formatCurrency,
  formatDateTime,
  getTranTypes
} from 'utils';
import { toast } from 'react-toastify';
import GetTransaction from './details';
import { device } from 'styles/break-points';

const defaultLimit = 20;
const defaultStartDate = new Date(
  new Date().setDate(new Date().getDate() - 10)
);
const defaultEndDate = new Date();
let isFirstLoad = true;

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
    value: '5',
    label: 'Phí'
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
  },
  {
    value: '55',
    label: 'Hủy giao dịch phí'
  }
];

const transChannels = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: '6',
    label: 'Ngân hàng'
  },
  {
    value: '5',
    label: 'Nhân viên'
  },
  {
    value: '8',
    label: 'Ví điện tử'
  }
];

const dateTypes = [
  {
    value: 'tran_date',
    label: 'Ngày giao dịch'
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

const actions = cell => {
  const { id } = cell.row.original;
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={() => setOpenModal(true)}
        >
          Chi tiết
        </Button>
      </Stack>

      <Modal
        isVisible={openModal}
        isShowButtonClose={true}
        renderHeader={() => <Title name="Chi tiết giao dịch" />}
        onClose={() => setOpenModal(false)}
        cssBody={`
          ${device.down.sm`
            max-width: px;
          `}
          max-width: 1000px;
        `}
        renderContent={() =>
          openModal ? <GetTransaction isOpen={openModal} id={id} /> : <></>
        }
      />
    </>
  );
};

const renderTranType = cell => {
  const { original } = cell.row;

  return <>{getTranTypes(original.tran_type_id)}</>;
};

const renderAmount = cell => {
  const { original } = cell.row;

  return (
    <>
      <p>TKC: {formatCurrency(original.amount)}</p>
      <p>KM: {formatCurrency(original.bonus)}</p>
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
    Cell: cell => formatDateTime(cell.row.original.tran_date)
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
    Header: 'Mã HĐ',
    accessor: 'invoice_code',
    width: 50
  },
  {
    Header: 'Cổng thanh toán',
    accessor: 'paygate_name',
    width: 50
  },
  {
    Header: 'Số tiền',
    accessor: 'total',
    width: 100,
    Cell: cell => renderAmount(cell)
  },
  {
    Header: 'Thao tác',
    width: 50,
    Cell: cell => actions(cell)
  }
];

const GetTransactions = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      phone: '',
      code_type: codeTypes[0].value,
      paygate_id: 0,
      tran_type_id: transTypes[0].value,
      tran_channel_id: transChannels[0].value,
      date_type: dateTypes[0].value,
      start_date: defaultStartDate,
      end_date: defaultEndDate,
      manage_data: { manage_id: NaN }
    }
  });

  const dispatchGetPaygates = source_id =>
    dispatch(depositAction.getPaygates.request({ source_id }));
  const {
    getTransactions: { results, loading, message }
  } = useSelector(state => state.trans);
  const { getPaygates } = useSelector(state => state.deposit);
  const [gate, setGate] = useState(null);
  const pay_source = watch('tran_channel_id');
  const [rangeDate, setRangeDate] = useState({
    error: false,
    keyDate: DATE_RANGE_TYPES.TEN_DAYS,
    beginDate: defaultStartDate,
    endDate: defaultEndDate
  });
  const [paygates, setPaygates] = useState([
    {
      id: 0,
      name: 'Tất cả'
    }
  ]);

  // Effects.
  useEffect(() => {
    handleGet();

    return () => (isFirstLoad = true);
  }, []);

  useEffect(() => {
    if (!isFirstLoad && message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    setValue('start_date', new Date(rangeDate.beginDate));
    setValue('end_date', new Date(rangeDate.endDate));
    setValue('key_date', new Date(rangeDate.keyDate));
  }, [rangeDate]);

  useEffect(() => {
    dispatchGetPaygates(pay_source);
  }, [pay_source]);

  useEffect(() => {
    if (getPaygates.paygates.length === 0) {
      setPaygates([
        {
          id: 0,
          name: 'Tất cả'
        }
      ]);
    } else {
      setPaygates([...getPaygates.paygates]);
    }

    setGate(paygates[0]);
    setValue('paygate_id', paygates[0].id);
  }, [getPaygates]);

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
      manage_id: queries.manage_data.manage_id,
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
    isFirstLoad = false;
    if (data.manage_data.manage_id == null) return;
    handleGet();
  };

  // Render.
  return (
    <MainContent style={{ paddingTop: 0 }}>
      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <h1>Lịch sử giao dịch</h1>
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
                    {...field}
                    sx={{ minWidth: 250 }}
                    label="Số điện thoại"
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
                    sx={{ minWidth: 250 }}
                    type="text"
                    id={name}
                    label="Mã tìm kiếm"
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

            <Stack direction="row" gap={2}>
              <Controller
                name="tran_type_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    select
                    sx={{ minWidth: 250 }}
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
                name="tran_channel_id"
                control={control}
                render={({ field: { value, name, onBlur, onChange } }) => (
                  <TextField
                    select
                    sx={{ minWidth: 250 }}
                    id={name}
                    label="Kênh giao dịch"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                  >
                    {transChannels.map(option => (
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
                value={gate}
                options={paygates}
                renderInput={params => (
                  <TextField
                    {...params}
                    sx={{ minWidth: 250 }}
                    id="paygate_id"
                    label="Cổng thanh toán"
                  />
                )}
                getOptionLabel={option => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_event, newPayGates) => {
                  if (newPayGates) {
                    setValue('paygate_id', newPayGates.id);
                    setGate(newPayGates);
                  }
                }}
              />

              <div
                style={{ display: 'flex', margin: -8, flex: 1, minWidth: 350 }}
              >
                <NVCSSelection
                  value={watch('manage_data')}
                  onChange={v => setValue('manage_data', v)}
                />
              </div>
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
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
        <>
          <DataTable
            stickyHeader
            mode="normal"
            loading={loading}
            columns={columns}
            onChange={handleGet}
            {...results}
          />
        </>
      )}
    </MainContent>
  );
};

export default memo(GetTransactions);
