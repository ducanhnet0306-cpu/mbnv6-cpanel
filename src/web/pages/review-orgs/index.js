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
import { apiHelper, DATE_RANGE_TYPES, parseHashLocation } from 'utils';

const breadcrumbs = [{ label: 'Doanh nghiệp chờ duyệt' }];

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
  1: '#9FB1B8', // Chờ duyệt.
  2: '#2DC26D', // Đã duyệt.
  3: '#FFC400' // Chờ bổ sung.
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
  { label: 'Số điện thoại', value: 1 },
  { label: 'Tên doanh nghiệp', value: 2 }
];

const reviewStatuses = [
  { label: 'Đã duyệt', value: 1 },
  { label: 'Chưa duyệt', value: 2 }
];

const dateTypes = [
  { label: 'Ngày tạo yêu cầu', value: 0 },
  { label: 'Ngày duyệt', value: 1 }
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  status_approved: reviewStatuses[0].value,
  date_type: dateTypes[0].value,
  manage_data: { type: -1, manage_id: -1 },
  tax_code: '',
  offset: 0,
  limit: 20
};

const defaultDateRange = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const ReviewOrgs = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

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
        ...hash,
        manage_data: { type: +hash.manage_type, manage_id: +hash.manage_id }
      };

      if (hash.keyDate) {
        setDateRange({
          error: false,
          keyDate: hash.keyDate,
          beginDate: hash.beginDate,
          endDate: hash.endDate
        });
      }

      reset(formValues);

      getTotal(formValues);
      getListing(formValues);
    } else {
      onSubmit(defaultValues);
    }
  }, []);

  useEffect(() => {
    if (dateRange !== undefined) {
      setValue('start_date', dateRange.beginDate);
      setValue('end_date', dateRange.endDate);
    }
  }, [dateRange]);

  const getTotal = async data => {
    const { success, response } = await apiHelper(orgServices.getTotal, data, {
      toastIfError: false
    });
    if (success && response) {
      setTotal(response.total);
    }
  };

  const getListing = async data => {
    setLoading(true);

    router.push({ pathname: router.pathname, hash: stringify(data) }, null, {
      shallow: true
    });

    const { success, response } = await apiHelper(orgServices.getList, data);
    if (success && response?.items) {
      setItems([...response.items]);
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
    { id: 'index', type: 'index', label: 'STT', minWidth: 20 },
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
    reset({ ...values, offset });
    getListing(newParams);
  };

  const onSubmit = data => {
    const body = {
      ...data,
      manage_id: data.manage_data.manage_id,
      manage_type: data.manage_data.type
    };
    getTotal(body);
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

            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              managerSx={inputConfig.sx}
              managerTypeSx={inputConfig.sx}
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
              />
            </FormControl>

            <Controller
              name="tax_code"
              control={control}
              render={({ field }) => {
                return (
                  <TextField
                    {...field}
                    id="tax_code"
                    label="Mã số thuế"
                    {...inputConfig}
                  />
                );
              }}
            />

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

        {items.length > 0 && (
          <Box fullWidth>
            <SimpleTable
              total={total}
              columns={columns}
              rows={items}
              page={1 + Math.floor(offset / limit)}
              count={Math.ceil(total / limit)}
              onPageChange={onPageChange}
            />
          </Box>
        )}
      </Page>
    </>
  );
};

export default ReviewOrgs;
