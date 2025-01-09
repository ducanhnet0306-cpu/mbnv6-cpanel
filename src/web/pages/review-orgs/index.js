import { Avatar, Chip, FormControl, Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  getDateRange,
  NVCSSelection,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { orgServices } from 'services';
import {
  addIndex,
  apiHelper,
  DATE_RANGE_TYPES,
  parseHashLocation
} from 'utils';

const breadcrumbs = [{ label: 'Xác minh tài khoản thuộc doanh nghiệp' }];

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

const StatusColorMapping = {
  11: '#9FB1B8', // Chờ duyệt xác minh.
  12: '#00AB56', // Đã duyệt cấp 2.
  13: '#078959', // Đã duyệt cấp 3.
  14: '#BF1D28', // Đang chờ bổ sung.
  15: '#FFC400', // Đang chờ xác thực.
  16: '#212325', // Đã hủy liên kết.
  17: '#9FB1B8' // Chờ duyệt thiếu thông tin.
};

const renderStatus = row => (
  <Chip
    label={row.audit_status_display}
    sx={{
      backgroundColor: StatusColorMapping[row.audit_status],
      color: '#fff'
    }}
  />
);

const keywordTypes = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Tên doanh nghiệp', value: 'org_name' },
  { label: 'Mã số thuế', value: 'tax_code' }
];

const reviewStatuses = [
  { label: 'Tất cả', value: 10 },
  { label: 'Chờ duyệt xác minh', value: 11 },
  { label: 'Chờ duyệt thiếu thông tin', value: 17 },
  { label: 'Đã duyệt cấp 2', value: 12 },
  { label: 'Đã duyệt cấp 3', value: 13 },
  { label: 'Đang chờ bổ sung', value: 14 },
  { label: 'Đang chờ xác thực', value: 15 },
  { label: 'Đã hủy liên kết', value: 16 }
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
  status_approved: reviewStatuses[0].value,
  date_type: dateTypes[0].value,
  // manage_data: { type: -1, manage_id: -1 },
  offset: 0,
  limit: 20,

  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const ReviewOrgs = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ items: [], total: 0 });

  const [dateRange, setDateRange] = useState(defaultDateRange);

  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues
  });

  useEffect(() => {
    if (location.hash) {
      const hash = parseHashLocation(location.hash, ['keyword']);
      const formValues = {
        ...defaultValues,
        ...hash
        // manage_data: { type: +hash.manage_type, manage_id: +hash.manage_id }
      };

      if (hash.key_date) {
        setDateRange({
          error: false,
          keyDate: hash.key_date,
          beginDate: hash.start_date,
          endDate: hash.end_date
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

    router.push({ pathname: router.pathname, hash: stringify(data) }, null, {
      shallow: true
    });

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
    const hash = location.hash;
    const query = { id: row.id };
    router.push({ pathname, hash, query });
  };

  const columns = [
    { id: 'index', label: 'STT', align: 'center', width: 20 },
    { id: 'phone', label: 'Tài khoản liên kết', minWidth: 140 },
    { id: 'org_name', label: 'Doanh nghiệp liên kết', render: renderOrg },
    { id: 'updated_display', label: 'Ngày cập nhật', minWidth: 170 },
    { id: 'status', label: 'Trạng thái', render: renderStatus },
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
      // manage_id: data.manage_data.manage_id,
      // manage_type: data.manage_data.type,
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
              label="Trạng thái duyệt"
              value={watch('status_approved')}
              onChange={v => setValue('status_approved', v)}
              dataSource={reviewStatuses}
              {...inputConfig}
            />

            {/* <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              managerSx={inputConfig.sx}
              managerTypeSx={inputConfig.sx}
            /> */}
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
        <title>Doanh nghiệp chờ duyệt</title>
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
    </>
  );
};

export default ReviewOrgs;
