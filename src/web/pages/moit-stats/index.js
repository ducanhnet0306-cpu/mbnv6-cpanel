import { DatePicker } from '@mui/lab';
import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { moitStatsAction } from 'redux/actions';
import {
  dateOnlyFormat,
  defaultDateFormat,
  FilterKeys,
  formatDateTime,
  websites
} from 'utils';

const BC_data = [{ label: 'Báo cáo tích hợp' }];
const defaultLimit = 20;
const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';

const firstDayInYear = new Date(new Date().getFullYear(), 0, 1);
const siteOptions = [
  { label: '...', value: 0 },
  ...websites,
  { label: 'Vieclam.net', value: 3 }
];

const defaultRangeDate = {
  error: false,
  //Ngày default của ô Ngày bắt đầu
  beginDate: formatDateTime(firstDayInYear, dateOnlyFormat),
  //Ngày default của ô Ngày kết thúc
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  site_id: 0,
  start_date: '',
  end_date: '',
  offset: 0,
  limit: defaultLimit
};

const MoitStats = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const { moitStats, total, loading, message, onDeleteSuccess } = useSelector(
    x => x.moitStats
  );

  const { self } = useSelector(x => x.user);
  const { is_operator } = self;

  const { reset, getValues, setValue, watch, control, handleSubmit } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  // ---------------Effect--------------
  useEffect(() => {
    //fetch data with localStorage
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.MoitStats));
    if (dataFilter) {
      getMoitStats(dataFilter, dataFilter.offset, dataFilter.limit);
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
    }
  }, []);

  // Get message
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Fetch data after delete
  useEffect(() => {
    const data = getValues();
    if (onDeleteSuccess) {
      let page = 1 + Math.floor(total / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      let offset = data.offset;

      if (page > 1 && numberOfRecord === 1) {
        offset = data.offset - defaultLimit;
      }

      getMoitStats(data, offset, data.limit);
    }
  }, [onDeleteSuccess]);

  useEffect(() => {
    if (rangeDate !== undefined) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  // ---------------Function--------------
  // Create
  const onAdd = () => {
    router.push({ pathname: '/moit-stats/add' }, undefined, { shallow: true });
  };

  // Edit
  const onUpdate = (e, id) => {
    e.preventDefault();
    router.push(
      { pathname: '/moit-stats/edit', hash: stringify({ id: id }) },
      null,
      { shallow: true }
    );
  };

  // Delete
  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(moitStatsAction.deleteMoitStats.request({ id: id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  //fetch data
  const getMoitStats = (data, offset, limit, isTotal = true) => {
    data.offset = offset > 0 ? offset : 0;
    setValue('offset', offset);
    data.limit = limit;

    router.push(
      {
        pathname: '/moit-stats',
        hash: stringify(data)
      },
      undefined,
      { shallow: true }
    );

    dispatch(moitStatsAction.getMoitStats.request(data, offset, limit));
    localStorage.setItem(FilterKeys.MoitStats, JSON.stringify(data));

    if (isTotal) {
      dispatch(moitStatsAction.getTotalMoitStats.request(data));
    }
  };

  const onPageChange = () => {
    const data = getValues();
    return v => getMoitStats(data, (v - 1) * defaultLimit, defaultLimit, false);
  };

  const onSubmit = data => {
    if (data.site_id === 0) {
      toast.error('Website chưa được chọn');
      return;
    } else {
      // Khi Tim kiem se tro lai trang dau tien
      getMoitStats(data, 0, data.limit);
    }
  };

  const handleClean = () => {
    dispatch(moitStatsAction.clearAllGetMoitStats());
  };

  const onDateChange = (newValue, field) => {
    const newDate = formatDateTime(newValue, dateOnlyFormat);
    field.onChange(newDate);
  };

  const renderFunction = row => {
    const { id } = row;
    return (
      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <CustomButton
          content="Sửa"
          sx={{ background: '#0096FF' }}
          onClick={e => onUpdate(e, id)}
        />
        <CustomButton
          content="Xóa"
          sx={{ background: '#47B5FF' }}
          onClick={() => onDelete(id)}
        />
      </Stack>
    );
  };

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    { id: 'ymd', label: 'Ngày báo cáo', minWidth: 50, type: 'date' },
    { id: 'visitor', label: 'Số lượng truy cập', minWidth: 100 },
    { id: 'seller', label: 'Số người bán', minWidth: 100 },
    { id: 'new_seller', label: 'Số người bán mới', minWidth: 100 },
    { id: 'product', label: 'Tổng số sản phẩm', minWidth: 70 },
    { id: 'new_product', label: 'Số sản phẩm mới', minWidth: 70 },
    { id: 'quantity', label: 'Số lượng giao dịch', minWidth: 70 },
    { id: 'tran_succeed', label: 'Tổng số đơn hàng thành công', minWidth: 130 },
    {
      id: 'tran_failed',
      label: 'Tổng số đơn hàng không thành công',
      minWidth: 150
    },
    { id: 'amount', label: 'Tổng giá trị giao dịch', minWidth: 130 },
    {
      id: 'functions',
      label: 'Thao tác',
      align: 'right',
      render: row => renderFunction(row)
    }
  ];

  return (
    <>
      {is_operator ? (
        <>
          <Head>
            <title>Báo cáo tích hợp</title>
          </Head>

          <BackdropLoading loading={loading} />

          <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
                mb={1}
              >
                <SelectFilter
                  label="Website"
                  value={watch('site_id')}
                  onChange={v => setValue('site_id', v)}
                  dataSource={siteOptions}
                  sx={defaultSx}
                  size={defaultSize}
                />

                <Controller
                  name="start_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      label="Ngày bắt đầu"
                      inputFormat={defaultDateFormat}
                      onChange={newValue => onDateChange(newValue, field)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          size={defaultSize}
                          sx={defaultSx}
                        />
                      )}
                    />
                  )}
                />

                <Controller
                  name="end_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      label="Ngày kết thúc"
                      inputFormat={defaultDateFormat}
                      onChange={newValue => onDateChange(newValue, field)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          size={defaultSize}
                          sx={defaultSx}
                        />
                      )}
                    />
                  )}
                />

                <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
                  <CustomButton
                    content="Tìm kiếm"
                    theme="buttonSearchSm"
                    type="submit"
                  />

                  <CustomButton
                    content="Thêm mới"
                    theme="buttonCreateSm"
                    onClick={onAdd}
                  />
                </Stack>
              </Stack>
            </form>

            <Box
              fullWidth
              isPadding={false}
              style={{ marginBottom: 14, overflow: 'visible' }}
            >
              <SimpleTable
                columns={columns}
                rows={moitStats}
                count={Math.ceil(total / defaultLimit)}
                page={1 + Math.floor(getValues('offset') / defaultLimit)}
                total={total}
                onPageChange={onPageChange()}
              />
            </Box>
          </Page>

          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa chứ?"
            open={openConfirmation}
            data={idToDelete}
            onConfirm={onConfirmDelete}
            onCancel={onCancelDelete}
          />
        </>
      ) : (
        <p>Tài khoản của bạn không đủ quyền hạn để truy cập </p>
      )}
    </>
  );
};

export default MoitStats;
