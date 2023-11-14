import {
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField
} from '@mui/material';
import {
  CdrRole,
  ComboBox,
  CustomButton,
  DateFilterForm,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { depositAction, paygateBankAction } from 'redux/actions';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  dateOnlyFormat,
  formatDateTime,
  resetTime
} from 'utils';

const defaultLimit = 100;
const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
// const defaultSxFilterInput = { width: 550 };
const defaultSxFilter = { width: 250, background: 'white' };
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const websites = [
  { label: 'Tất cả', value: 0 },
  { label: 'Muaban', value: 1 },
  { label: 'Mogi', value: 2 }
];

const keywordTypes = [
  {
    value: 0,
    label: 'Mã giao dịch'
  },
  {
    value: 1,
    label: 'Điện thoại'
  },
  {
    value: 2,
    label: 'Mã hóa đơn'
  }
];

const dateTypes = [
  {
    value: 0,
    label: 'Ngày cập nhật'
  },
  {
    value: 1,
    label: 'Ngày giao dịch'
  }
];

const defaultValues = {
  site_id: websites[0].value,
  paygate_id: 0,
  user_id: 0,
  keyword: '',
  keyword_type: keywordTypes[0].value,
  date_type: dateTypes[0].value,
  manage_data: { type: 0, ext_user_id: NaN, ext_group_id: NaN },
  start_date: formatDateTime(Date.now(), dateOnlyFormat),
  end_date: formatDateTime(tenDaysAgo, dateOnlyFormat),
  offset: 0,
  limit: defaultLimit
};

export default function PaygateBanks() {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const router = useRouter();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const { getPaygates } = useSelector(x => x.deposit);
  const { total, filterPaygateBanks } = useSelector(x => x.paygateBanks);
  const { result } = filterPaygateBanks;

  const { control, reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    return () => {
      dispatch(depositAction.clearMessage());
      dispatch(paygateBankAction.clearMessage());
    };
  }, []);

  useEffect(() => {
    const source_id = 6;
    dispatch(depositAction.getPaygates.request({ source_id }));
  }, []);

  // useEffect(() => {
  //   const {
  //     message: { type, message },
  //     loading
  //   } = filterPaygateBanks;
  //   if (!loading && type) {
  //     toast.error(message);
  //   }
  // }, [filterPaygateBanks.message.message]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PaygateBanks)
    );
    const paramsDataFilter = {
      ...dataFilter
    };

    const data = getValues();
    const paramsData = {
      ...data,
      user_id: data?.manage_data?.ext_user_id
    };

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate
      });

      handleFilterData(paramsDataFilter);
    } else {
      handleFilterData(paramsData);
    }
  }, []);

  function handlePageChange() {
    const data = getValues();
    return v => handleFilterData({ ...data, offset: (v - 1) * defaultLimit });
  }

  const handleFilterData = data => {
    setValue('offset', data.offset);
    localStorage.setItem(FilterKeys.PaygateBanks, JSON.stringify(data));

    const { beginDate: start_date, endDate: end_date } = rangeDate;
    let params = {
      ...data,
      user_id: data.manage_data?.ext_user_id,
      start_date: start_date, // Ngày bắt đầu cần có time là '00:00:00'.
      end_date: end_date // Ngày kết thúc cần có time là '23:59:59'.
    };
    delete params.manage_data;

    dispatch(paygateBankAction.filterPaygateBank.request(params));
    dispatch(paygateBankAction.getTotalPaygateBank.request(params));
    router.push('#' + stringify(params), undefined, { shallow: true });
    // setRangeDate(defaultRangeDate);
    console.log(params);
  };

  const columns = [
    {
      id: 'index',
      type: 'index',
      label: 'STT',
      minWidth: 50,
      textAlign: 'center'
    },
    {
      id: 'paygate_name',
      label: 'Tên ngân hàng',
      minWidth: 120
    },
    {
      id: 'code',
      label: 'Mã code',
      minWidth: 70
    },
    {
      id: 'bank_date',
      label: 'Ngày ngân hàng',
      minWidth: 120
    },
    {
      id: 'amount',
      label: 'Tổng giá trị',
      minWidth: 120
    },
    {
      id: 'user_id',
      label: 'Mã người dùng',
      minWidth: 70
    },
    {
      id: 'tran_id',
      label: 'Mã giao dịch',
      minWidth: 70
    },
    {
      id: 'phone',
      label: 'Số điện thoại',
      minWidth: 70
    },
    {
      id: 'description',
      label: 'Mô tả',
      minWidth: 120
    },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      align: 'right',
      render: row => {
        return (
          <Stack spacing={2} direction="row" justifyContent="flex-end">
            <CustomButton
              content="Chi tiết"
              onClick={() =>
                router.push(router.pathname + '/edit#id=' + row.id)
              }
            />
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <Head>
        <title>Danh sách ngân hàng</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Danh mục' }]} />}>
        <Box fullWidth>
          <Stack direction="row" gap={2} flexWrap="wrap">
            <SelectFilter
              label="Website"
              value={watch('site_id')}
              onChange={v => setValue('site_id', v || 0)}
              dataSource={websites}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <CdrRole
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              direction={!isMobile ? 'row' : 'column'}
              managerSx={!isMobile ? defaultSxFilter : defaultSx}
              managerTypeSx={!isMobile ? defaultSxFilter : defaultSx}
              managerGroupSx={!isMobile ? defaultSxFilter : defaultSx}
              spacing={2}
            />
            <ComboBox
              label="Ngân hàng"
              options={getPaygates.paygates}
              labelAttribute="name"
              valueAttribute="id"
              size={defaultSize}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              value={watch('paygate_id')}
              onChange={v => {
                setValue('paygate_id', v || 0);
              }}
            />
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => setValue('keyword_type', v || 0)}
              dataSource={keywordTypes}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <FormControl sx={defaultSxFilter}>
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
            <SelectFilter
              label="Loại ngày"
              value={watch('date_type')}
              onChange={v => setValue('date_type', v || 0)}
              dataSource={dateTypes}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <FormControl>
              <DateFilterForm
                spacing={{ xs: 1, sm: 2, md: 2 }}
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                width={250} // Độ dài của ô ngày tháng mặc định là 300
                size={defaultSize} // Kích thước của ô (small/medium) mặc định là medium
                value={rangeDate}
                onChange={setRangeDate}
                // disabled={searchOnlyKeyword && !keywordTypeIsPhone}
              />
            </FormControl>
            <CustomButton
              sx={{ minWidth: 100 }}
              onClick={() => handleFilterData(getValues())}
              theme="buttonSearchSm"
              content="Tìm kiếm"
            />
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={result?.items}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            onPageChange={handlePageChange}
            total={total}
          />
        </Box>
      </Page>
    </>
  );
}
