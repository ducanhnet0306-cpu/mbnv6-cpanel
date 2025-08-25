import {
  Avatar,
  Button,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  DateFilterForm,
  getDateRange,
  SelectFilter,
  SimpleTable
} from 'components/common';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { orgServices } from 'services';
import { storage } from 'services/storage';
import { addIndex, apiHelper, DATE_RANGE_TYPES, FilterKeys } from 'utils';
import { Opacity } from '@mui/icons-material';

const breadcrumbs = [{ label: 'Yêu cầu xuất VAT' }];
const defaultSize = 'small';
const defaultSxFilter = { width: 200, background: 'white' };
const inputConfig = {
  sx: { width: '250px', background: 'white' },
  size: 'small'
};

const renderOrg = row => (
  <Stack spacing={1} direction="row" alignItems="center">
    <Avatar
      alt={row.org_name}
      src={row.org_logo ?? '/images/default-org.png'}
    />
    <span>{row.org_name}</span>
  </Stack>
);

const renderStatus = row => (
  <Chip
    label={row.audit_status_display}
    sx={{
      backgroundColor: '#ECF6FE',
      color: '#0B74E5'
    }}
  />
);

const keywordTypes = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Tên doanh nghiệp', value: 'org_name' },
  { label: 'Mã số thuế', value: 'tax_code' }
];

const processStatuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa xuất hóa đơn', value: 1 },
  { label: 'Chờ xác nhận', value: 2 },
  { label: 'Đã xác nhận', value: 3 },
  { label: 'Đã xuất hóa đơn', value: 4 },
  { label: 'Không hỗ trợ', value: 5 },
  { label: 'Quá hạn', value: 6 },
  { label: 'Đã xuất hóa đơn nháp', value: 7 }
];

// còn điều chỉnh
const paymentMethods = [
  { label: 'Tất cả', value: 0 },
  { label: 'Momo', value: 1 },
  { label: 'ZaloPay', value: 2 },
  { label: 'Chuyển khoản', value: 3 }
];

const processStatusesUpdate = [
  { label: 'Xác nhận', value: 1 },
  { label: 'Từ chối', value: 2 },
  { label: 'Đã xuất hóa đơn', value: 3 },
  { label: 'Đã xuất hóa đơn nháp', value: 4 }
];

const dateTypes = [
  { label: 'Ngày tạo yêu cầu', value: 0 },
  { label: 'Ngày duyệt', value: 1 }
];

const defaultDateRange = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const excludeDateTypes = [
  DATE_RANGE_TYPES.TOMORROW,
  DATE_RANGE_TYPES.WEEK_AFTER,
  DATE_RANGE_TYPES.SEVEN_DAYS_AFTER,
  DATE_RANGE_TYPES.THIRTY_DAYS_AFTER
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  process_status: processStatuses[0].value,
  payment_method: paymentMethods[0].value,
  date_type: dateTypes[0].value,
  offset: 0,
  limit: 20,

  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const VATInvoiceRequest = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ items: [], total: 0 });
  const [transactionCount, setTransactionCount] = useState(0);
  const [itemSelected, setItemSelected] = useState([]);
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [processStatusUpdate, setProcessStatusUpdate] = useState();
  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues
  });

  useEffect(() => {
    const savedFilters = storage.getCache(FilterKeys.ReviewOrg);

    if (savedFilters) {
      const formValues = {
        ...defaultValues,
        ...savedFilters
      };

      if (savedFilters.key_date) {
        setDateRange({
          error: false,
          keyDate: savedFilters.key_date,
          beginDate: savedFilters.start_date,
          endDate: savedFilters.end_date
        });
      }

      reset(formValues);

      getListing(formValues);
    } else {
      getListing(defaultValues);
    }
  }, []);

  useEffect(() => {
    if (dateRange !== undefined) {
      setValue('key_date', dateRange.keyDate);
      setValue('start_date', dateRange.beginDate);
      setValue('end_date', dateRange.endDate);
    }
  }, [dateRange]);

  const getListing = async data => {
    setLoading(true);

    storage.setCache(FilterKeys.ReviewOrg, data);

    const { success, response } = await apiHelper(orgServices.getList, data);
    if (success && response) {
      const items = [...(response?.items || [])];
      addIndex(items, data.offset);
      setData({ total: response.total, items });
    } else {
      setData({ items: [], total: 0 });
    }

    setLoading(false);
  };

  const onViewDetail = row => {
    const pathname = `${router.pathname}/review`;
    const query = { id: row.id };
    router.push({ pathname, query });
  };

  const handleChangeCheckbox = row => {
    const isChecked = itemSelected.some(item => item.id === row.id); // Giả sử mỗi item có id duy nhất

    if (isChecked) {
      const newItems = itemSelected.filter(item => item.id !== row.id);
      setItemSelected(newItems);
      setTransactionCount(prev => prev - 1);
    } else {
      setItemSelected([...itemSelected, row]);
      setTransactionCount(prev => prev + 1);
    }
  };
  console.log('itemSelected', itemSelected);

  // testing
  const columns = [
    {
      id: 'selection',
      label: '',
      align: 'left',
      width: 20,
      render: row =>
        !row?.is_email_verified ? (
          <FormControlLabel
            control={
              <Checkbox
                checked={itemSelected.some(item => item.id === row.id)}
                onChange={() => handleChangeCheckbox(row)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 20, paddingLeft: 2.7 }}
              />
            }
            label=""
          />
        ) : (
          <HorizontalRuleIcon fontSize="small" sx={{ width: 20 }} />
        )
    },
    { id: 'index', label: 'STT', align: 'center', width: 20 },
    { id: 'phone', label: 'Tài khoản liên kết', minWidth: 140 },
    { id: 'org_name', label: 'Doanh nghiệp liên kết', render: renderOrg },
    { id: 'updated_display', label: 'Ngày cập nhật', minWidth: 170 },
    { id: 'status', label: 'Trạng thái', align: 'left', render: renderStatus },
    {
      id: 'fn',
      label: 'Thao tác',
      minWidth: 180,
      render: row => (
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Xem chi tiết"
            onClick={() => onViewDetail(row)}
          />
        </Stack>
      )
    }
  ];

  const onPageChange = page => {
    const values = getValues();
    const offset = (page - 1) * values.limit;
    const newParams = { ...values, offset };
    setValue('offset', offset);
    getListing(newParams);
  };

  const onSubmit = data => {
    const offset = 0;

    let keyword = data.keyword?.trim() || '';

    const body = {
      ...data,
      offset,
      keyword
    };
    setValue('offset', offset);
    setValue('keyword', keyword);
    getListing(body);
  };

  const offset = watch('offset');
  const limit = watch('limit');

  const renderFilter = () => (
    <Box fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <Stack gap={2} direction="row" flexWrap="wrap">
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => {
                setValue('keyword_type', v);
                setValue('keyword', '');
              }}
              dataSource={keywordTypes}
              {...inputConfig}
            />

            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="keyword"
                  label="Từ khóa"
                  {...inputConfig}
                />
              )}
            />

            <SelectFilter
              label="Trạng thái xử lý"
              value={watch('process_status')}
              onChange={v => setValue('process_status', v)}
              dataSource={processStatuses}
              {...inputConfig}
            />

            <SelectFilter
              label="Phương thức thanh toán"
              value={watch('payment_method')}
              onChange={v => setValue('payment_method', v)}
              dataSource={paymentMethods}
              {...inputConfig}
            />
          </Stack>

          <Stack gap={2} direction="row" flexWrap="wrap">
            <SelectFilter
              label="Loại ngày"
              value={watch('date_type')}
              onChange={v => setValue('date_type', v)}
              dataSource={dateTypes}
              {...inputConfig}
            />

            <FormControl>
              <DateFilterForm
                value={dateRange}
                onChange={setDateRange}
                {...inputConfig.sx}
                excludeOptions={excludeDateTypes}
              />
            </FormControl>

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              disabled={loading}
            />
          </Stack>
        </Stack>
      </form>
    </Box>
  );

  return (
    <>
      <Head>
        <title>Yêu cầu xuất VAT</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={breadcrumbs} />}>
        {renderFilter()}

        {data.items.length > 0 && (
          <Box fullWidth>
            <SimpleTable
              total={data.total}
              columns={columns}
              rows={data.items}
              page={1 + Math.floor(offset / limit)}
              count={Math.ceil(data.total / limit)}
              onPageChange={onPageChange}
            />
          </Box>
        )}
      </Page>
      <Stack
        direction="column"
        sx={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          zIndex: 1000,
          position: 'fixed',
          bottom: 10,
          left: '35%'
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#F2F2F2',
            width: 'fit-content',
            border: '1px solid #ddd',
            borderRadius: '12px',
            padding: '12px 16px'
          }}
        >
          <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
            Số giao dịch: {transactionCount}
          </Typography>
          <ComboBox
            options={processStatusesUpdate}
            label="Trạng thái"
            onChange={v => setProcessStatusUpdate(v)}
            value={processStatusUpdate}
            sx={defaultSxFilter}
            size={defaultSize}
          />
          <Button
            variant="contained"
            sx={{ width: 100, backgroundColor: '#D14200' }}
          >
            Lưu
          </Button>
        </Stack>
      </Stack>
    </>
  );
};

export default VATInvoiceRequest;
