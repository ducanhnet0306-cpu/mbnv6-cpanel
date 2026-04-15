import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  DeviceWidth,
  formatDateTime,
  copyToClipboard
} from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  getDateRange,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { invoiceAction, paygateAction } from 'redux/actions';
import { device } from 'styles/break-points';
import { Modal } from 'components/common';
import {
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  Stack,
  TextField,
  useMediaQuery,
  Dialog,
  Checkbox,
  Typography,
  IconButton
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import Head from 'next/head';
import { tenDaysAgo } from 'components/common/date-filter/date';
import InvoiceDetails from './details';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { Close } from '@mui/icons-material';
import { serviceServices } from 'services';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Link from 'next/link';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultSxForMobile = { width: 180 };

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

const softTypes = [
  {
    value: 'default',
    label: 'Mặc định'
  },
  {
    value: 'amount',
    label: 'Số tiền'
  }
];

const invoiceStatus = [
  {
    value: 1,
    label: 'Đã thanh toán'
  },
  {
    value: 2,
    label: 'Chưa thanh toán'
  }
];

const SiteIds = [
  { label: 'Tất cả', value: 0 },
  { label: 'Muaban.net', value: 1 },
  { label: 'Vieclam.net', value: 3 }
];

const onCopyCode = content => {
  copyToClipboard(content);
  toast.success(`Đã sao chép mã hóa đơn: "${content}"`);
};

const renderCode = (row, callback) => (
  <Typography variant="subtitle2" sx={{ color: '#1976d2' }} noWrap>
    <span style={{ cursor: 'pointer' }} onClick={() => callback(row)}>
      {row.code}{' '}
    </span>
    <IconButton onClick={() => onCopyCode(row.code)} sx={{ padding: '4px' }}>
      <ContentCopyIcon sx={{ color: '#1976d2' }} fontSize="small" />
    </IconButton>
  </Typography>
);

// Define array services cho ViecLam.Net
const VLN_SERVICES = [7001, 7002, 7004, 7008, 7016, 6999, 8001, 8002, 8004];

const handleUrlWebsite = item => {
  const { service_id } = item;
  if (VLN_SERVICES.includes(service_id)) {
    return <a>Vieclam.net</a>;
  } else {
    return <a>Muaban.net</a>;
  }
};

const renderPaymentDate = row =>
  row.is_paid ? (
    <>{formatDateTime(row.payment_date)}</>
  ) : (
    <Link href={`/invoices/details#id=${row.id}`}>
      <a style={{ color: '#1976d2' }}>Thanh toán</a>
    </Link>
  );

const renderQuantity = row => {
  return (
    <>
      {row?.service_cart ? (
        row?.service_cart.map(service => (
          <p key={service.service_id}>{service.quantity}</p>
        ))
      ) : (
        <p>{row.quantity}</p>
      )}
    </>
  );
};

const renderServiceName = row => {
  return (
    <>
      {row?.service_cart ? (
        row?.service_cart.map(service => (
          <>
            <p>{service.service_name}</p>
          </>
        ))
      ) : (
        <p>{row.service_name}</p>
      )}
    </>
  );
};

const columns = (paygates, onOpenDetail) => [
  {
    label: 'Stt',
    id: 'index',
    type: 'index',
    minWidth: 20
  },
  {
    label: 'Mã hóa đơn',
    id: 'code',
    minWidth: 70,
    render: row => renderCode(row, onOpenDetail)
  },
  {
    id: 'site_id',
    label: 'Website',
    minWidth: 70,
    render: item => handleUrlWebsite(item)
  },
  {
    label: 'Số tiền',
    id: 'amount',
    minWidth: 70,
    type: 'money',
    align: 'right'
  },
  {
    label: 'Loại dịch vụ',
    id: 'service_name',
    minWidth: 70,
    render: row => renderServiceName(row)
  },
  {
    label: 'Số ngày',
    id: 'quantity',
    minWidth: 50,
    render: row => renderQuantity(row)
  },
  {
    label: 'Mã tin',
    id: 'classified_id',
    minWidth: 70
  },
  {
    label: 'Tài khoản',
    id: 'user_name',
    minWidth: 70
  },
  {
    label: 'NVCS',
    id: 'manage_name',
    minWidth: 70
  },
  {
    label: 'Ngày tạo',
    id: 'created',
    minWidth: 70,
    type: 'datetime'
  },
  {
    label: 'Ngày thanh toán',
    id: 'payment_date',
    minWidth: 70,
    render: row => renderPaymentDate(row)
  },
  {
    label: 'Cổng thanh toán',
    id: 'paygate_id',
    minWidth: 70,
    render: item => (
      <>
        {paygates.find(p => p.id == item.paygate_id) !== undefined
          ? paygates.find(p => p.id == item.paygate_id)?.name
          : ''}
      </>
    )
  }
];

const defaultRangeDate = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const defaultValues = {
  date_type: dateTypes[0].value,
  start_date: '',
  end_date: '',
  paygate_id: 0,
  status: paymentStatus[0].value,
  keyword_type: keywordTypes[0].value,
  keyword: '',
  key_date: 1,
  manage_data: { manage_id: NaN },
  invoice_status: 0,
  service_id: 0,
  site_id: 0,
  sort_type: 'default',
  order_asc: false,
  offset: 0
};

const Invoices = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [searchOnlyKeyword, setSearchOnlyKeyword] = useState(false);
  const [sortTypeAmount, setSortTypeAmount] = useState(false);
  const [keywordTypeIsPhone, setKeywordTypeIsPhone] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [invoiceIdForModal, setInvoiceIdForModal] = useState(0);
  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const {
    self: { id: user_id }
  } = useSelector(state => state.user);
  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const { invoices } = useSelector(state => state.invoice);
  const { items, message, loading, total } = invoices;
  const { compactCpanels } = useSelector(state => state.user);
  const { paygates } = useSelector(state => state.paygate);

  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);
  const [useFilter, setUseFilter] = useState(false);

  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);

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
    if (location.hash) {
      const data = getValues();
      const params = parse(location.hash, { parseNumbers: false });
      const { manage_by, manage_type } = params;
      params.manage_data = { manage_id: +manage_by, type: +manage_type };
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

      if (params.keyword) {
        fetchInvoices(
          {
            ...data,
            keyword: params.keyword,
            keyword_type: params.keyword_type
          },
          0,
          defaultLimit
        );
        reset({
          ...data,
          keyword: params.keyword,
          keyword_type: params.keyword_type
        });
      } else {
        fetchInvoices(params, params.offset, params.limit);
      }
    } else {
      setRangeDate(defaultRangeDate);
    }

    dispatch(paygateAction.getPaygates.request());
    getServices();
  }, []);

  useEffect(() => {
    if (getValues('keyword') === '') {
      setSearchOnlyKeyword(false);
    } else {
      setSearchOnlyKeyword(true);
    }
  }, [watch('keyword')]);

  useEffect(() => {
    if (getValues('keyword_type') !== 'phone') {
      setKeywordTypeIsPhone(false);
    } else {
      setKeywordTypeIsPhone(true);
    }
  }, [watch('keyword_type')]);

  useEffect(() => {
    if (getValues('sort_type') !== 'amount') {
      setSortTypeAmount(false);
    } else {
      setSortTypeAmount(true);
    }
  }, [watch('sort_type')]);

  const fetchInvoices = (params, offset, limit) => {
    params.offset = offset > 0 ? offset : 0;
    setValue('offset', params.offset);
    params.limit = limit;
    params.manage_by = params.manage_data.manage_id;
    if (params.manage_by == null) return;
    params.manage_type = params.manage_data.type;

    const keyword = params.keyword?.trim();
    router.push(
      {
        pathname: '/invoices',
        hash: stringify({ ...params, keyword: keyword })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      invoiceAction.getInvoices.request({ ...params, keyword: keyword })
    );
  };

  const getServices = async () => {
    const { response, success } = await serviceServices.getServices();
    if (success) {
      const updatedServices = [
        ...response,
        {
          id: 6999,
          name: 'Thanh toán giỏ hàng',
          code: 'CART_PAYMENT',
          site_id: 3
        },
        {
          id: 6998,
          name: 'Thanh toán giỏ MBN',
          code: 'CART_PAYMENT_MBN',
          site_id: 1
        }
      ];

      if (watch('site_id') > 0) {
        const filtered = updatedServices.filter(
          service => service.site_id === watch('site_id')
        );
        setFilteredServices(filtered);
      } else {
        setFilteredServices(updatedServices);
      }
      setServices(updatedServices);
    } else {
      toast.error(response.message || 'Không lấy được Danh sách mã dịch vụ');
    }
  };

  useEffect(() => {
    if (watch('site_id') > 0) {
      const filtered = services.filter(
        service => service.site_id === watch('site_id')
      );
      setFilteredServices(filtered);
    } else {
      setFilteredServices(services);
    }
    setValue('service_id', 0);
  }, [watch('site_id')]);

  const onFilterInvoices = values => {
    fetchInvoices(values, 0, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onFilterInvoices)();
  };

  function onPageChange(type) {
    const values = getValues();
    return v => fetchInvoices(values, (v - 1) * defaultLimit, defaultLimit);
  }

  // handle modal invoice detail
  const openDetail = row => {
    setOpenModal(true);
    setInvoiceIdForModal(row.id);
  };

  // handle modal
  useEffect(() => {
    // code ẩn modal khi màng hình lớn.
    if (!isMobile) {
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();
    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        manage_data: { type: 0, manage_id: user_id },
        keyword: getValues('keyword'),
        keyword_type: getValues('keyword_type'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    setUseFilter(true);
    if (!useDefault) {
      setOpenFilterModal(false);
      fetchInvoices(params, 0, defaultLimit);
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

  const renderContent = () => {
    return (
      <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControl style={defaultWidth}>
            <InputLabel id="status_label">Trạng thái thanh toán</InputLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="Trạng thái thanh toán"
                  label="Trạng thái thanh toán"
                  variant="outlined"
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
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
          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size="small"
            direction={!isMobile ? 'row' : 'column'}
            managerTypeSx={defaultWidth}
            managerSx={defaultWidth}
            spacing={{ xs: 1, sm: 2, md: 2 }}
          />

          <FormControl style={defaultWidth}>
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
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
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
          {/* <FormControl style={{ with: 190 }}>
              <Controller
                name="manage_by"
                control={control}
                render={({ field: { onChange, value, name, onBlur } }) => (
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
            </FormControl> */}
        </Stack>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControl fullWidth sx={defaultWidth} size={defaultSize}>
            <InputLabel id="site_id_label">Website</InputLabel>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <Select {...field} labelId="site_id_label" label="Website">
                  {SiteIds.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <FormControl style={defaultWidth}>
            <InputLabel id="service_id_label">Dịch vụ</InputLabel>
            <Controller
              name="service_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="service_id_label"
                  label="Dịch vụ"
                  size={defaultSize}
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
                >
                  <MenuItem key={0} value={0}>
                    Tất cả
                  </MenuItem>
                  {filteredServices.map(item => {
                    const prefix =
                      item.site_id === 1 ? '(Muaban.net) ' : '(Vieclam.net) ';
                    return (
                      <MenuItem key={item.id} value={item.id}>
                        {watch('site_id') === 0 ? (
                          <Stack
                            direction="row"
                            gap={`4px`}
                            alignItems="center"
                          >
                            <Typography fontSize={12} color={`#B1B3B5`}>
                              {prefix}
                            </Typography>
                            <p>{item.name}</p>
                          </Stack>
                        ) : (
                          <>{item.name}</>
                        )}
                      </MenuItem>
                    );
                  })}
                </Select>
              )}
            />
          </FormControl>
          <FormControl style={defaultWidth}>
            <InputLabel id="invoice_status_label">Trạng thái</InputLabel>
            <Controller
              name="invoice_status"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="invoice_status_label"
                  label="Trạng thái"
                  size={defaultSize}
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
                >
                  <MenuItem key={0} value={0}>
                    Tất cả
                  </MenuItem>
                  {invoiceStatus.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <FormControl style={defaultWidth}>
            <InputLabel id="sort_type_id_label">Sắp xếp</InputLabel>
            <Controller
              name="sort_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="sort_type_id_label"
                  label="Sắp xếp"
                  size={defaultSize}
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
                >
                  {softTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          {sortTypeAmount === true &&
          !(searchOnlyKeyword && !keywordTypeIsPhone) ? (
            <FormControl>
              <Controller
                name="order_asc"
                control={control}
                render={({ field }) => (
                  <Stack
                    direction="row"
                    justifyContent="flex-start"
                    alignItems="center"
                    spacing={0}
                  >
                    <Checkbox
                      {...field}
                      inputProps={{ 'aria-label': 'controlled' }}
                      sx={{ width: 50 }}
                      disabled={searchOnlyKeyword && !keywordTypeIsPhone}
                    />
                    <p>Sắp xếp tăng dần</p>
                  </Stack>
                )}
              />
            </FormControl>
          ) : null}
        </Stack>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          marginTop={2}
        >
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
                  disabled={searchOnlyKeyword && !keywordTypeIsPhone}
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
            width={200}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            size={defaultSize}
            value={rangeDate}
            onChange={setRangeDate}
            disabled={searchOnlyKeyword && !keywordTypeIsPhone}
          />
        </Stack>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 4 }}
          alignItems="center"
          marginTop={2}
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
      </Stack>
    );
  };

  return (
    <>
      <Head>
        <title>Danh sách hóa đơn</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Hóa đơn' }]} />}>
        <Box fullWidth>
          <form onSubmit={onSubmit}>
            <Stack>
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
              >
                <FormControl sx={!isMobile ? defaultWidth : defaultSxForMobile}>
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
                      sx={!isMobile ? { width: 630 } : defaultSxForMobile}
                      id="keyword"
                      label="Từ khóa"
                      size={defaultSize}
                    />
                  )}
                />
                <CustomButton
                  theme="buttonSearchSm"
                  type="submit"
                  disabled={
                    loading ||
                    (rangeDate?.error !== undefined ? rangeDate.error : false)
                  }
                  content="Tìm kiếm"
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
            </Stack>
          </form>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={false}
        style={{
          marginBottom: -14,
          overflow: 'visible'
        }}
      >
        <SimpleTable
          total={total}
          columns={columns(paygates, openDetail)}
          rows={items || []}
          page={1 + Math.floor(getValues('offset') / defaultLimit)}
          count={Math.ceil(total / defaultLimit)}
          onPageChange={onPageChange('page')}
        />
      </Box>
      <Modal
        isVisible={openModal}
        isShowButtonClose={true}
        renderHeader={() => (
          <BreadCrumb options={[{ label: 'Hóa đơn' }, { label: 'Chi tiết' }]} />
        )}
        onClose={() => {
          setOpenModal(false);
          setInvoiceIdForModal(0);
        }}
        cssBody={`
            ${device.down.sm`
              max-width: px;
            `}
            max-width: 1000px;
          `}
        renderContent={() => {
          return openModal ? (
            <InvoiceDetails isModal={true} invoiceId={invoiceIdForModal} />
          ) : (
            <></>
          );
        }}
      />
    </>
  );
};
export default Invoices;
