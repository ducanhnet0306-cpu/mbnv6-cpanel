import * as yup from 'yup';
import { memo, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  TextField,
  MenuItem,
  Autocomplete,
  FormControl,
  Dialog,
  Typography,
  IconButton
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  DateFilterForm,
  getDateRange,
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
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  formatCurrency,
  formatDateTime,
  getTranTypes,
  defaultDateTimeFormat,
  parseHashLocation,
  copyToClipboard,
  websitesV2,
  MSG_TYPES
} from 'utils';
import { toast } from 'react-toastify';
import GetTransaction from './details';
import { device } from 'styles/break-points';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';
import { Close } from '@mui/icons-material';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { taxInvoicesServices } from 'services';
import { ModalInfoVATUser } from 'components/vat/modal';

const defaultLimit = 20;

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
  { value: 'all', label: 'Tất cả' },
  { value: 'invoice_code', label: 'Mã hóa đơn' },
  { value: 'code', label: 'Mã giao dịch' },
  { value: 'bank_code', label: 'Mã ngân hàng' }
];

const transTypes = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Nạp tiền' },
  { value: '3', label: 'Thanh toán' },
  { value: '4', label: 'Chuyển tiền' },
  { value: '5', label: 'Phí' },
  { value: '6', label: 'Hết hạn sử dụng' },
  { value: '51', label: 'Hủy nạp tiền' },
  { value: '53', label: 'Hủy thanh toán' },
  { value: '54', label: 'Hủy chuyển tiền' },
  { value: '55', label: 'Hủy giao dịch phí' },
  { value: '56', label: 'Hủy hết hạn sử dụng' }
];

const transChannels = [
  { value: '0', label: 'Tất cả' },
  { value: '6', label: 'Ngân hàng' },
  { value: '5', label: 'Nhân viên' },
  { value: '8', label: 'Ví điện tử' }
];

const dateTypes = [
  { value: 'tran_date', label: 'Ngày giao dịch' },
  { value: 'created', label: 'Ngày tạo' },
  { value: 'bank_date', label: 'Ngày ngân hàng' }
];

const renderTranType = tranTypeId => {
  return <>{getTranTypes(tranTypeId)}</>;
};

const handleUrlWebsite = item => {
  const { site_id } = item;
  const foundSite = websitesV2.find(site => site.value === site_id);
  return <a>{foundSite.label}</a>;
};

const defaultRangeDate = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const defaultValues = {
  code: '',
  phone: '',
  code_type: codeTypes[0].value,
  paygate_id: 0,
  tran_type_id: transTypes[0].value,
  tran_channel_id: transChannels[0].value,
  date_type: dateTypes[0].value,
  start_date: '',
  end_date: '',
  key_date: DATE_RANGE_TYPES.WEEK_CURRENT,
  manage_data: { manage_id: NaN },
  site_id: websitesV2[0].value
};

const GetTransactions = () => {
  // Init.
  const [openModal, setOpenModal] = useState(false);
  const [openFilterModal, setOpenFilterModal] = useState(false);

  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const [useFilter, setUseFilter] = useState(false);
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
    defaultValues: defaultValues
  });

  const {
    getTransactions: { results, loading, message }
  } = useSelector(state => state.trans);
  const { getPaygates } = useSelector(state => state.deposit);
  const [gate, setGate] = useState(null);
  const pay_source = watch('tran_channel_id');
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const [paygates, setPaygates] = useState([]);
  const [openVAT, setOpenVAT] = useState(false);
  const [vatInfo, setVatInfo] = useState({ item: {}, vat: {} });

  // clear message getTransactions
  useEffect(() => {
    return () => dispatch(transAction.clearMessageGetTransactions());
  }, []);

  // Get data form page Paygate-banks
  useEffect(() => {
    const paramsPath = parseHashLocation(location.hash, ['phone']);

    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath,
        manage_data: getValues('manage_data'),
        date_type: watch('date_type'),
        site_id: watch('site_id'),
        paygate_id: 0,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      });
      handleGet();
    }
  }, []);

  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      dispatch(transAction.clearMessageGetTransactions());
    }
  }, [message]);

  useEffect(() => {
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
    setValue('key_date', rangeDate.keyDate);
  }, [rangeDate]);

  useEffect(() => {
    dispatchGetPaygates(pay_source);
  }, [pay_source]);

  useEffect(() => {
    const allOption = { id: 0, name: 'Tất cả' };
    const paygates = [allOption, ...getPaygates.paygates];

    setPaygates(paygates);

    setGate(paygates[0]);
    setValue('paygate_id', paygates[0].id);
  }, [getPaygates]);

  const dispatchGetPaygates = source_id =>
    dispatch(depositAction.getPaygates.request({ source_id }));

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
    if (data.manage_data.manage_id == null) return;
    handleGet();
  };

  const handleShow = id => {
    setOpenModal(true);
    setDetailById(id);
  };

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    setUseFilter(true);
    if (!useDefault) {
      GetTransactions(params);
      setOpenFilterModal(false);
    }
  };

  const handleCloseModal = () => {
    if (!useFilter) {
      // if not apply, undo filters
      undo();
    }
    setOpenFilterModal(false);
    setUseFilter(false);
  };

  const handleOpenModal = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenFilterModal(true);
  };

  const undo = () => {
    if (oldFilter) reset(oldFilter);
    if (oldRangeDate) setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOldRangeDate(undefined);
  };

  const onCopy = item => {
    copyToClipboard(item);
    toast.success('Copy thành công!');
  };

  const handleOpenVAT = async item => {
    await getInfoVatByUser(item);
    setOpenVAT(true);
  };

  // Lấy thông tin xuất hóa đơn
  const getInfoVatByUser = async item => {
    const { user_id } = item;
    let result = {};
    const resp = await taxInvoicesServices.getVatByUser({
      request_user_id: user_id
    });
    if (resp.success) {
      result = resp.response;
      setVatInfo({
        item,
        vat: { ...resp.response }
      });
    } else {
      setVatInfo({ item: {}, vat: {} });
    }
    return { success: resp.success, response: result };
  };

  const RenderPayment = ({ item }) => {
    const date = formatDateTime(item?.bank_date, defaultDateTimeFormat);
    return (
      <Stack direction={'column'}>
        <div>{item?.paygate_name}</div>
        <div>
          {item?.bank_code && item?.bank_code} {item?.bank_date && ` - ${date}`}
        </div>
      </Stack>
    );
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
        minWidth: 50,
        render: row => (
          <Stack spacing={1} direction="row" alignItems="center">
            <Typography
              component="span"
              onClick={() => handleShow(row.id)}
              sx={{
                fontSize: '12px',
                cursor: 'pointer',
                color: 'blue',
                textDecoration: 'underline'
              }}
            >
              {row.code}
            </Typography>
            <IconButton
              onClick={() => onCopy(row.code)}
              sx={{ padding: isMobile ? 0 : 1 }}
            >
              <ContentCopyIcon sx={{ color: 'blue' }} fontSize="small" />
            </IconButton>
          </Stack>
        )
      },
      {
        id: 'site_id',
        label: 'Website',
        minWidth: 70,
        render: item => handleUrlWebsite(item)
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
        label: 'Loại GD',
        id: 'tran_type_id',
        minWidth: 50,
        render: (row, index) => renderTranType(row.tran_type_id)
      },
      {
        label: 'Ngày GD',
        id: 'tran_date',
        minWidth: 50,
        type: 'datetime'
      },
      {
        label: 'Mã HĐ',
        id: 'invoice_code',
        minWidth: 50
      },
      {
        label: 'Thụ hưởng',
        id: 'commission_by',
        minWidth: 50
      },
      {
        label: 'Từ TK đến TK',
        id: 'from_account_no',
        minWidth: 150,
        render: item => (
          <>
            <span>
              Từ {item.from_account_no} <br /> đến {item.to_account_no}
            </span>
          </>
        )
      },
      {
        label: 'Cổng thanh toán',
        id: 'paygate_name',
        minWidth: 100,
        render: item => {
          return <RenderPayment item={item} />;
        }
      }
    ];
  }, []);

  const renderContent = () => {
    return (
      <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
        <>
          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
          >
            <Controller
              name="tran_type_id"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  select
                  sx={{ width: 250 }}
                  id={name}
                  label="Loại giao dịch"
                  size="small"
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
                  sx={{ width: 250 }}
                  id={name}
                  label="Kênh giao dịch"
                  size="small"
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
                  sx={{ width: 250 }}
                  id="paygate_id"
                  size="small"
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
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
          >
            <Controller
              name="site_id"
              control={control}
              render={({ field: { value, name, ref, onChange } }) => (
                <TextField
                  select
                  sx={{ width: 250 }}
                  id={name}
                  size="small"
                  value={value}
                  onChange={onChange}
                  label="Site"
                  defaultValue={websitesV2[0].value}
                  error={!!errors.site_id}
                  helperText={errors.site_id ? errors.site_id?.message : ''}
                >
                  {websitesV2.map(x => (
                    <MenuItem key={x.value} value={x.value}>
                      {x.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <NVCSSelection
              value={watch('manage_data')}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              onChange={v => setValue('manage_data', v)}
              direction={isMobile ? 'column' : 'row'}
              managerTypeSx={{ width: 250 }}
              managerSx={{ width: 250 }}
              size="small"
            />
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
          >
            <FormControl sx={{ width: 250 }}>
              <Controller
                name="date_type"
                control={control}
                render={({ field: { value, name, ref, onChange } }) => (
                  <TextField
                    select
                    id={name}
                    label="Loại ngày"
                    size="small"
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
                spacing={{ xs: 1, sm: 2, md: 2 }}
                size="small"
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                value={rangeDate}
                onChange={setRangeDate}
              />
            </FormControl>
          </Stack>
          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 4 }}
            alignItems="center"
            marginTop={3}
          >
            <Stack direction="row" spacing={1}>
              <CustomButton
                content="Xóa bộ lọc"
                hidden={!isMobile}
                onClick={() => handleFilterModal(true)}
              />
              <CustomButton
                content="Áp dụng"
                hidden={!isMobile}
                onClick={() => {
                  handleFilterModal(false);
                }}
              />
            </Stack>
          </Stack>
        </>
      </Stack>
    );
  };
  // Render.
  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <Head>
        <title>Danh sách giao dịch</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Box fullWidth>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mb={{ xs: 1, sm: 2, md: 2 }}
        >
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneInput
                {...field}
                label="Số điện thoại"
                error={!!errors.phone}
                size="small"
                sx={{ width: 250 }}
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
                sx={{ width: 250 }}
                id={name}
                label="Loại tìm kiếm"
                size="small"
                value={value}
                onChange={onChange}
                error={!!errors.code_type}
                helperText={errors.code_type ? errors.code_type?.message : ''}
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
                sx={{ width: 250 }}
                type="text"
                id={name}
                label="Mã tìm kiếm"
                size="small"
                value={value}
                inputProps={{ maxLength: 36 }}
                onBlur={onBlur}
                onChange={onChange}
                error={!!errors.code}
                helperText={errors.code ? errors.code?.message : ''}
                inputRef={ref}
              />
            )}
          />
        </Stack>

        <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile ? (
              <Dialog
                fullScreen
                open={openFilterModal}
                onClose={handleCloseModal}
              >
                <Stack
                  margin={2}
                  direction="row"
                  justifyContent="space-between"
                >
                  <>Bộ lọc</>
                  <Close onClick={handleCloseModal} />
                </Stack>
                <br />
                {renderContent()}
              </Dialog>
            ) : (
              <>{renderContent()}</>
            )}
            <Stack
              direction={{ xs: 'row', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
              justifyContent={isMobile ? 'center' : ''}
            >
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                disabled={isSubmitting}
                showOnlyStartIcon={isMobile}
              />

              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                hidden={!isMobile}
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </form>
        </Stack>
      </Box>
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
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
      </Box>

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
              max-width: 750px;
            `}
        renderContent={() =>
          openModal ? (
            <GetTransaction
              isOpen={openModal}
              id={detailById}
              handleOpenVAT={handleOpenVAT}
            />
          ) : (
            <></>
          )
        }
      />

      {openVAT && (
        <ModalInfoVATUser
          open={openVAT}
          vatInfo={vatInfo}
          setModal={setOpenVAT}
          getInfoVatByUser={getInfoVatByUser}
          setOpenModalDetail={setOpenModal}
        />
      )}
    </Page>
  );
};

export default memo(GetTransactions);
