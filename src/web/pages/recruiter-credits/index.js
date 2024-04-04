import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  DeviceWidth,
  formatDateTime,
  FilterKeys
} from 'utils';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  SimpleTable
} from 'components/common';
import router, { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import {
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  Stack,
  TextField,
  useMediaQuery,
  Dialog
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import Head from 'next/head';
import { tenDaysAgo } from 'components/common/date-filter/date';
//   import InvoiceDetails from './details';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { Close } from '@mui/icons-material';
import { recruiterServices } from 'services/recruiter-services';
import LinkCustom from 'components/common/link-custom';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultSxForMobile = { width: 180 };
const schema = yup
  .object({
    start_date: yup.string(),
    end_date: yup.string(),
    keyword_type: yup.string(),
    keyword: yup.string()
  })
  .required();

const keywordTypes = [
  {
    value: 'invoice',
    label: 'Mã hóa đơn'
  },
  {
    value: 'phone',
    label: 'Số điện thoại'
  }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const defaultValues = {
  start_date: '',
  end_date: '',
  keyword_type: keywordTypes[0].value,
  keyword: ''
};

const RecuiterCredits = () => {
  // Init.
  const router = useRouter();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [searchOnlyKeyword, setSearchOnlyKeyword] = useState(false);
  const [keywordTypeIsPhone, setKeywordTypeIsPhone] = useState(false);

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);
  const [useFilter, setUseFilter] = useState(false);

  useEffect(() => {
    if (rangeDate !== undefined) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.RecruiterCredits)
    );

    if (location.hash) {
      const data = getValues();
      const params = parse(location.hash, { parseNumbers: false });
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
        fetchRecruiterCredits(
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
        fetchRecruiterCredits(params, params.offset, params.limit);
      }
    } else if (dataFilter) {
      const dataLocalStorage = dataFilter;
      const params = dataFilter;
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
        fetchRecruiterCredits(
          {
            ...dataLocalStorage,
            keyword: params.keyword,
            keyword_type: params.keyword_type
          },
          0,
          defaultLimit
        );
        reset({
          ...dataLocalStorage,
          keyword: params.keyword,
          keyword_type: params.keyword_type
        });
      } else {
        fetchRecruiterCredits(params, params.offset, params.limit);
      }
    } else {
      setRangeDate(defaultRangeDate);
    }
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

  const fetchRecruiterCredits = async (params, offset, limit) => {
    params.offset = offset > 0 ? offset : 0;
    setValue('offset', params.offset);
    params.limit = limit;
    const keyword = params.keyword?.trim();
    router.push(
      {
        pathname: '/recruiter-credits',
        hash: stringify({ ...params, keyword: keyword })
      },
      undefined,
      { shallow: true }
    );
    localStorage.setItem(
      FilterKeys.RecruiterCredits,
      JSON.stringify({ ...params, keyword: keyword })
    );

    const { response, success } = await recruiterServices.getRecruiterCredits({
      ...params,
      keyword: keyword
    });

    if (success) {
      setItems(response.items);
      setTotal(response.total);
    } else {
      let message = response.message;
      setItems([]);
      setTotal(0);
      if (!message) {
        message = 'Không lấy được danh sách recuiter credits';
      }
      toast.error(message);
    }
  };

  const onFilterRecruiterCredit = values => {
    fetchRecruiterCredits(values, 0, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onFilterRecruiterCredit)();
  };

  function onPageChange(type) {
    const values = getValues();
    return v =>
      fetchRecruiterCredits(values, (v - 1) * defaultLimit, defaultLimit);
  }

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
      setOpenFilterModal(false);
      fetchRecruiterCredits(params, 0, defaultLimit);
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

  const handleInvoiceUrl = item => {
    const { invoice_code } = item;
    return (
      <LinkCustom
        name={invoice_code}
        url={
          '/invoices#' +
          stringify({ keyword_type: 'invoice', keyword: invoice_code })
        }
      />
    );
  };
  const handleAccountUrl = item => {
    const { recruiter_id } = item;
    return (
      <LinkCustom
        name={recruiter_id}
        url={'/users/login-info#' + stringify({ id: recruiter_id })}
      />
    );
  };

  const columns = useMemo(() => {
    return [
      {
        label: 'Stt',
        id: 'index',
        type: 'index',
        minWidth: 70
      },
      {
        label: 'Mã hóa đơn',
        id: 'invoice_code',
        align: 'center',
        minWidth: 70,
        render: item => handleInvoiceUrl(item)
      },
      {
        label: 'Tài khoản',
        id: 'recruiter_id',
        align: 'center',
        minWidth: 70,
        render: item => handleAccountUrl(item)
      },

      {
        label: 'Ngày bắt đầu',
        id: 'start_date',
        align: 'center',
        minWidth: 70,
        type: 'datetime'
      },
      {
        label: 'Số lượng',
        id: 'quantity_display',
        align: 'center',
        minWidth: 70
      }
    ];
  }, [router]);

  const renderContent = () => {
    return (
      <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          marginTop={2}
        >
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
        <title>Xem lịch sử mua hồ sơ</title>
      </Head>
      <BackdropLoading />
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Lịch sử mua hồ sơ' }]} />
        }
      >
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
                    rangeDate?.error !== undefined ? rangeDate.error : false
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
          columns={columns}
          rows={items || []}
          page={1 + Math.floor(getValues('offset') / defaultLimit)}
          count={Math.ceil(total / defaultLimit)}
          onPageChange={onPageChange('page')}
        />
      </Box>
    </>
  );
};
export default RecuiterCredits;
