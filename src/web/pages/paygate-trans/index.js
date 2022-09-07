import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { paygateAction, paygateTransAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { CustomButton, DateFilterForm, SimpleTable } from 'components/common';
import * as yup from 'yup';
import {
  websites,
  MSG_TYPES,
  dateTypes,
  isDateValid,
  formatDateTime,
  resetTime,
  DATE_RANGE_TYPES,
  dateOnlyFormat
} from 'utils';
import { format } from 'date-fns';
import {
  Backdrop,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  TextField,
  Stack,
  Select,
  Dialog
} from '@mui/material';
import router from 'next/router';
// import { DatePicker } from '@mui/lab';
import { toast } from 'react-toastify';
import Head from 'next/head';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import { Close } from '@mui/icons-material';
import { tenDaysAgo } from 'components/common/date-filter/date';

const defaultWidth = { width: 250 };
const defaultSize = 'small';
const limitDays = 180;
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

const renderStatus = item => {
  const { is_paid, is_error } = item;
  return is_error ? 'Lỗi' : is_paid ? 'Đã thanh toán' : 'Chưa thanh toán';
};
const renderActions = ({ item, dispatch }) => {
  const { id, is_paid } = item;

  const checkPaygateTranStatusHandler = e => {
    e.preventDefault();

    dispatch(paygateTransAction.checkPaygateTranStatus.request({ id: id }));
  };

  return (
    <Stack spacing={0.5} direction="row" justifyContent="flex-end">
      {!is_paid && (
        <CustomButton
          content="Cập nhật"
          onClick={checkPaygateTranStatusHandler}
        />
      )}

      <CustomButton
        content="Chi tiết"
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
      />

      <CustomButton
        content="Hủy giao dịch"
        onClick={() =>
          dispatch(paygateTransAction.refundPaygateTrans.request({ id }))
        }
      />
    </Stack>
  );
};
const curDate = new Date();
const defaultStartDate = new Date(curDate.setDate(curDate.getDate() - 180));
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const defaultValues = {
  date_type: dateTypes[0].value,
  site_id: websites[0].value,
  start_date: defaultStartDate,
  end_date: new Date(),
  paygate_id: 0,
  status: status[0].value,
  keyword_type: keywordTypes[0].value,
  keyword: ''
};
const PaygateTrans = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [searchOnlyKeyword, setSearchOnlyKeyword] = useState(false);
  const [keywordTypeIsPhone, setKeywordTypeIsPhone] = useState(false);
  const isMobile = useIsMobile();

  const [openFilterModal, setOpenFilterModal] = useState(false);

  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const [useFilter, setUseFilter] = useState(false);

  // Render
  const columns = [
    {
      label: 'Stt',
      type: 'index',
      id: 'index',
      minWidth: 10
    },
    {
      label: 'Mã giao dịch',
      id: 'code',
      minWidth: 120
    },
    {
      label: 'Mã hóa đơn',
      id: 'invoice_code',
      minWidth: 70
    },
    {
      label: 'Mã GD ví',
      id: 'wallet_tran_code',
      minWidth: 70
    },
    {
      label: 'Số tiền',
      id: 'amount',
      minWidth: 70,
      type: 'money'
    },
    {
      label: 'Khuyến mãi',
      id: 'bonus',
      minWidth: 70,
      type: 'money'
    },
    {
      label: 'Trạng thái',
      id: 'status',
      minWidth: 70,
      render: item => renderStatus(item)
    },
    {
      label: 'Ngày thanh toán',
      id: 'payment_date',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Thao tác',
      id: 'functions',
      align: 'right',
      render: item => renderActions({ item, dispatch })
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
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const {
    paygateTrans,
    loading,
    message,
    defaultLimit,
    refesh,
    refundPaygateTrans
  } = useSelector(state => state.paygateTran);

  const { getWalletPaygates } = useSelector(state => state.paygate);

  const { items, total, page, pageCount } = paygateTrans;

  useEffect(() => {
    dispatch(
      paygateAction.getWalletPaygates.request({
        source_id: 8
      })
    );
    return () => dispatch(paygateTransAction.resetState);
  }, []);

  // Handle error of refundPaygateTrans action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = refundPaygateTrans;
    if (!loading && type) {
      toast.error(message);
    }
  }, [refundPaygateTrans.loading]);

  // Handle success of refundPaygateTrans action
  useEffect(() => {
    const { result } = refundPaygateTrans;
    if (result) {
      const { message } = result;
      toast.success(message);
      onSubmit({ preventDefault: x => x });
    }
  }, [refundPaygateTrans.result]);

  // Handle search only keyword
  useEffect(() => {
    if (getValues('keyword') !== '') {
      setSearchOnlyKeyword(true);
    } else {
      setSearchOnlyKeyword(false);
    }
  }, [watch('keyword')]);

  useEffect(() => {
    if (getValues('keyword_type') !== 'phone') {
      setKeywordTypeIsPhone(false);
    } else {
      setKeywordTypeIsPhone(true);
    }
  }, [watch('keyword_type')]);

  const [rangeDate, setRangeDate] = useState(() => {
    const params = parse(location.hash, { parseNumbers: true });

    const nextParams = {
      error: false,
      keyDate: DATE_RANGE_TYPES.TEN_DAYS,
      beginDate: new Date(), // Ngày default cho ô Ngày bắt đầu
      endDate: new Date() // Ngày default cho ô Ngày ngày kết thúc
    };
    if (params.key_date) {
      nextParams.keyDate = params.key_date;
    }
    if (params.start_date) {
      nextParams.beginDate = new Date(params.start_date);
    }
    if (params.end_date) {
      nextParams.endDate = new Date(params.end_date);
    }
    return nextParams;
  });

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });

      reset(params);
      fetchPaygateTrans(params, params.offset, params.limit);
    }
  }, []);

  const onPageChange = v => {
    const values = getValues();
    return fetchPaygateTrans(values, (v - 1) * defaultLimit, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();

    handleSubmit(onGetPaygateTrans)();
  };

  const onGetPaygateTrans = values => {
    fetchPaygateTrans(values, 0, defaultLimit);
  };

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
    ) {
      let { type, content } = message;

      toast(content, {
        type
      });
      dispatch(paygateTransAction.paygateTranscleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      const values = getValues();
      fetchPaygateTrans(values, values.offset, values.limit);
    }
  }, [refesh]);

  const fetchPaygateTrans = (params, offset, limit) => {
    params.offset = offset > 0 ? offset : 0;
    params.limit = limit;

    const {
      beginDate: start_date,
      endDate: end_date,
      keyDate: key_date
    } = rangeDate;
    if (start_date !== null && end_date !== null) {
      // Ngày bắt đầu cần có time là '00:00:00'.
      params.start_date = resetTime(
        new Date(start_date),
        0,
        0,
        0
      ).toISOString();
      // Ngày kết thúc cần có time là '23:59:59'.
      params.end_date = resetTime(
        new Date(end_date),
        23,
        59,
        59,
        999
      ).toISOString();
      params.key_date = key_date;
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
      fetchPaygateTrans(params, 0, defaultLimit);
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

  const renderContent = () => {
    return (
      <>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControl sx={defaultWidth}>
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

          <FormControl>
            <DateFilterForm
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              width={250} // Độ dài của ô ngày tháng mặc định là 300
              size={defaultSize} // Kích thước của ô (small/medium) mặc định là medium
              value={rangeDate}
              onChange={setRangeDate}
              disabled={searchOnlyKeyword && !keywordTypeIsPhone}
            />
          </FormControl>
        </Stack>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          marginTop={2}
        >
          <FormControl sx={defaultWidth}>
            <InputLabel id="status_label">Trạng thái giao dịch</InputLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="status_label"
                  label="Trạng thái giao dịch"
                  variant="outlined"
                  size={defaultSize}
                  disabled={searchOnlyKeyword}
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
          <FormControl sx={defaultWidth}>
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
                  disabled={searchOnlyKeyword}
                >
                  {
                    <MenuItem key={0} value={0}>
                      Tất cả
                    </MenuItem>
                  }
                  {getWalletPaygates.results.items.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.code}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <FormControl sx={defaultWidth}>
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
                  disabled={searchOnlyKeyword}
                >
                  {websites.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <Stack direction="row" spacing={2} marginTop={3}>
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
    );
  };
  return (
    <>
      <Head>
        <title>Đối soát kênh thu hộ</title>
      </Head>
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Đối soát kênh thu hộ' }]} />
        }
      >
        <Box fullWidth>
          <form onSubmit={onSubmit}>
            <Stack spacing={2}>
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
                renderContent()
              )}
              <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
                <FormControl sx={defaultWidth}>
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
                <FormControl sx={defaultWidth}>
                  <Controller
                    name="keyword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size={defaultSize}
                        label="Từ khóa"
                        id="keyword"
                      />
                    )}
                  />
                </FormControl>

                <CustomButton
                  showOnlyStartIcon={isMobile}
                  theme="buttonSearchSm"
                  content="Tìm kiếm"
                  type="submit"
                  disabled={loading}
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
        style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
      >
        <SimpleTable
          columns={columns}
          rows={items}
          onPageChange={v => onPageChange(v)}
          page={page}
          count={pageCount}
        />
      </Box>
    </>
  );
};
export default PaygateTrans;
