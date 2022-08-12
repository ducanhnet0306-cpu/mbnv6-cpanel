import { format } from 'date-fns';
import * as yup from 'yup';
import { memo, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  TextField,
  MenuItem,
  Autocomplete,
  FormControl
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import {
  DateFilterForm,
  Modal,
  NVCSSelection,
  PhoneInput
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { depositAction, transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import {
  DATE_RANGE_TYPES,
  formatCurrency,
  formatDateTime,
  getTranTypes,
  parseHashLocation
} from 'utils';
import { toast } from 'react-toastify';
import GetTransaction from './details';
import { device } from 'styles/break-points';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';
import { useIsMobile } from 'hooks';
import Head from 'next/head';

const defaultLimit = 20;
const defaultStartDate = new Date(
  format(new Date().setDate(new Date().getDate() - 10), 'yyyy-MM-dd')
);
const defaultEndDate = format(new Date(), 'yyyy-MM-dd');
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
    start_date: yup.string(),
    end_date: yup.string()
  })
  .required();
const BC_data = [{ uri: '/trans', label: 'Danh sách giao dịch' }];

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

const renderTranType = tranTypeId => {
  return <>{getTranTypes(tranTypeId)}</>;
};

const GetTransactions = () => {
  // Init.
  const [openModal, setOpenModal] = useState(false);
  const [detailById, setDetailById] = useState(0);
  const isMobile = useIsMobile();
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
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
    if (location.hash) {
      let { phone } = parseHashLocation(location.hash, ['phone']);
      setValue('phone', phone);
    }
    handleGet();

    return () => (isFirstLoad = true);
  }, []);

  useEffect(() => {
    if (!isFirstLoad && message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
    setValue('key_date', rangeDate.keyDate);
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

  function onPageChange() {
    return v => handleGet(v - 1);
  }

  function handleGet(page = 0) {
    let offset = page * defaultLimit;

    let queries = getValues();
    let startDate = queries.start_date;
    let endDate = queries.end_date;
    let params = {
      ...queries,
      manage_id: queries.manage_data.manage_id,
      start_date: startDate,
      end_date: endDate,
      offset: offset,
      limit: defaultLimit
    };

    reset(params);
    router.push(
      {
        pathname: '/trans',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    GetTransactions(params);
  }

  const onSubmit = (data, e) => {
    e.preventDefault();
    isFirstLoad = false;
    if (data.manage_data.manage_id == null) return;
    handleGet();
  };

  const handleShow = id => {
    setOpenModal(true);
    setDetailById(id);
  };

  const columns = useMemo(() => {
    const actions = id => {
      return (
        <>
          <Stack alignItems="flex-end">
            <CustomButton content="Chi tiết" onClick={() => handleShow(id)} />
          </Stack>
        </>
      );
    };

    const renderAmount = (amount, bonus) => {
      return (
        <>
          <p>TKC: {formatCurrency(amount)}</p>
          <p>KM: {formatCurrency(bonus)}</p>
        </>
      );
    };

    return [
      {
        id: 'index',
        type: 'index',
        label: 'Stt',
        minWidth: 50
      },
      {
        label: 'Mã GD',
        id: 'code',
        minWidth: 50
      },
      {
        label: 'Ngày GD',
        id: 'tran_date',
        minWidth: 50,
        type: 'datetime'
      },
      {
        label: 'Loại GD',
        id: 'tran_type_id',
        minWidth: 50,
        render: (row, index) => renderTranType(row.tran_type_id)
      },
      {
        label: 'Từ TK',
        id: 'from_account_no',
        minWidth: 50
      },
      {
        label: 'Đến TK',
        id: 'to_account_no',
        minWidth: 50
      },
      {
        label: 'Mã HĐ',
        id: 'invoice_code',
        minWidth: 50
      },
      {
        label: 'Cổng thanh toán',
        id: 'paygate_name',
        minWidth: 50
      },
      {
        label: 'Số tiền',
        id: 'total',
        minWidth: 100,
        render: (row, index) => {
          return renderAmount(row.amount, row.bonus);
        }
      },
      {
        id: 'function',
        label: 'Thao tác',
        minWidth: 50,
        align: 'right',
        render: (row, index) => {
          return actions(row.id);
        }
      }
    ];
  }, []);
  // Render.
  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <Head>
        <title>Danh sách giao dịch</title>
      </Head>
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            <>
              <Stack direction="row" gap={2} flexWrap="wrap">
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
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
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

              <Stack direction="row" gap={2} flexWrap="wrap">
                <Controller
                  name="tran_type_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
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
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={(_event, newPayGates) => {
                    if (newPayGates) {
                      setValue('paygate_id', newPayGates.id);
                      setGate(newPayGates);
                    }
                  }}
                />

                <NVCSSelection
                  value={watch('manage_data')}
                  onChange={v => setValue('manage_data', v)}
                  direction={isMobile ? 'column' : 'row'}
                  managerTypeSx={{ width: 250 }}
                  managerSx={{ width: 250 }}
                />
              </Stack>

              <Stack direction="row" gap={2} flexWrap="wrap">
                <FormControl sx={{ minWidth: 250 }}>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field: { value, name, ref, onChange } }) => (
                      <TextField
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
                </FormControl>

                <FormControl>
                  <DateFilterForm
                    width={250}
                    gap={2}
                    direction="row"
                    value={rangeDate}
                    onChange={setRangeDate}
                  />
                </FormControl>

                <FormControl>
                  <CustomButton
                    type="submit"
                    content="Tìm kiếm"
                    theme="buttonSearchSm"
                    disabled={isSubmitting}
                  />
                </FormControl>
              </Stack>
            </>
          </Stack>
        </form>
      </Box>
      {results.total > 0 && (
        <>
          <SimpleTable
            columns={columns}
            rows={results?.items}
            page={1 + Math.floor(getValues('offset') / defaultLimit)}
            count={Math.ceil(results?.total / defaultLimit)}
            onPageChange={onPageChange()}
          />
        </>
      )}
      <Modal
        isVisible={openModal}
        isShowButtonClose={true}
        renderHeader={() => (
          <BreadCrumb
            options={[{ label: 'Danh sách giao dịch' }, { label: 'Chi tiết' }]}
          />
        )}
        onClose={() => setOpenModal(false)}
        cssBody={`
              ${device.down.sm`
                max-width: px;
              `}
              max-width: 1000px;
            `}
        renderContent={() =>
          openModal ? (
            <GetTransaction isOpen={openModal} id={detailById} />
          ) : (
            <></>
          )
        }
      />
    </Page>
  );
};

export default memo(GetTransactions);
