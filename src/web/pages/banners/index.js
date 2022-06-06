import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker, LoadingButton } from '@mui/lab';
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import {
  Confirmation,
  DataTable,
  RenderIsActive,
  RenderDate
} from 'components/common';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { bannerAction } from 'redux/actions';
import { resources } from 'resources';
import {
  defaultDateFormat,
  defaultDateMask,
  formatDateTime,
  MSG_TYPES
} from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
const defaultLimit = 20;
const defaultPage = 1;

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 }
];
const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Không hiển thị', value: false },
  { label: 'Hiển thị', value: true }
];
// const dateFields = [
//   { label: 'Ngày hiển thị', value: 'publish_at' },
//   { label: 'Ngày hết hạn', value: 'expired_at' },
//   { label: 'Ngày tạo', value: 'created' }
// ];

const dateFormat = 'yyyy-MM-dd';

const schema = yup
  .object({
    // start_date: yup
    //   .date()
    //   .required(resources.banner.startDateIsRequired)
    //   .nullable()
    //   .typeError(resources.banner.startDateIsInvalid),
    // end_date: yup
    //   .date()
    //   .required(resources.banner.endDateIsRequired)
    //   .nullable()
    //   .typeError(resources.banner.endDateIsInvalid)
  })
  .required();

const formDefaultValues = {
  site_id: 1,
  status: statuses[0].value,
  page: '',
  // date_field: dateFields[0].value,
  // start_date: null,
  // end_date: null,
  keyword: ''
};

const Banners = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getBanners: { pageCount, banners, loading, message: getBannersMessage },
    deleteBanner: deleteBannerMessage,
    publishBanner: publishBannerMessage,
    loadSysCodes: loadSysCodesMessage
  } = useSelector(state => state.banner);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      // Parse string sang date.
      // if (data.start_date) {
      //   data.start_date = new Date(data.start_date);
      // }
      // if (data.end_date) {
      //   data.end_date = new Date(data.end_date);
      // }
      // Reset form values, page và thực hiện lấy danh banner.
      reset(data);
      setCurPage(data.offset / data.limit + 1);
      filterBanners(data);
    }
  }, []);

  useEffect(() => {
    if (loadSysCodesMessage.content) {
      const { type, content } = loadSysCodesMessage;
      toast(content, { type });
    }
  }, [loadSysCodesMessage]);

  // Clean reducer when unmount.
  useEffect(() => {
    return () => dispatch(bannerAction.clearAllGetBanners());
  }, []);

  // Get data message.
  useEffect(() => {
    if (getBannersMessage.content) {
      const { content, type } = getBannersMessage;
      toast(content, { type });
    }
  }, [getBannersMessage]);

  // Delete message.
  useEffect(() => {
    if (deleteBannerMessage.content) {
      const { content, type } = deleteBannerMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && banners.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetBanners(data, page);
      }
    }
  }, [deleteBannerMessage]);

  // Publish message.
  useEffect(() => {
    if (publishBannerMessage.content) {
      const { content, type } = publishBannerMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetBanners(data, curPage);
      }
    }
  }, [publishBannerMessage]);

  // Dispatch get banners.
  const filterBanners = data => {
    // const { start_date, end_date } = data;
    // if (start_date !== null && end_date !== null) {
    //   data.start_date = formatDateTime(start_date, dateFormat);
    //   data.end_date = formatDateTime(end_date, dateFormat);
    // }
    // status kiểu bool nên treat chỗ này.
    if (data.status === 0) {
      data.status = '';
    }
    dispatch(bannerAction.getBanners.request(data));
  };

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetBanners(data, defaultPage);
  };

  /** router.push có hash, sau đó dispatch lấy ds banner. */
  const pushRouteAndGetBanners = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/banners', hash: stringify(data) }, undefined, {
      shallow: true
    });
    filterBanners(data);
  };

  const onAdd = () => {
    router.push({ pathname: '/banners/add' }, undefined, { shallow: true });
  };

  const onPublish = useCallback((id, publish) =>
    dispatch(bannerAction.publishBanner.request({ id, publish }))
  );

  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(bannerAction.deleteBanner.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetBanners(data, page);
  };

  const onLoadBanners = useCallback(() => {
    dispatch(bannerAction.loadSysCodes.request({ site_id: 0, page: '' }));
  });

  const columns = useMemo(
    () => [
      { Header: '#', accessor: 'index', width: 70 },
      { accessor: 'id', Header: 'ID' },
      { Header: 'Tên', accessor: 'name', width: 170 },
      { Header: 'Trang', accessor: 'page', width: 170 },
      { Header: 'Vị trí', accessor: 'code', width: 170 },
      { Header: 'Hiệu lực', accessor: 'publish', Cell: RenderIsActive },
      {
        Header: 'Ngày bắt đầu',
        accessor: 'publish_at',
        Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
      },
      {
        Header: 'Ngày hết hạn',
        accessor: 'expired_at',
        Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
      },
      { Header: 'Ngày cập nhật', accessor: 'updated', Cell: RenderDate },
      {
        id: 'commands',
        Header: '',
        Cell: cell => {
          const { id, publish } = cell.row.values;
          return (
            <Stack spacing={defaultSpacing} direction="row">
              <Button
                variant="outlined"
                onClick={() => onPublish(id, !publish)}
              >
                {publish ? 'Ẩn' : 'Hiển thị'}
              </Button>

              <Button
                variant="outlined"
                onClick={() =>
                  router.push(
                    { pathname: '/banners/edit', hash: stringify({ id }) },
                    null,
                    { shallow: true }
                  )
                }
              >
                Sửa
              </Button>

              <Button
                color="error"
                variant="outlined"
                onClick={() => onDelete(id)}
              >
                Xoá
              </Button>
            </Stack>
          );
        }
      }
    ],
    []
  );

  return (
    <>
      <Head>
        <title>{`${resources.banner.pageTitle} | ${resources.banner.listPageTitle}`}</title>
      </Head>

      <MainContent>
        <h1>Quản lý Banner</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth>
              <InputLabel id="site_id_label">Website</InputLabel>
              <Controller
                name="site_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="site_id_label"
                    label="Website"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {siteIds.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="status_label">Trạng thái</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="status_label"
                    label="Trạng thái"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {statuses.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="page"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Trang"
                  size={defaultSize}
                />
              )}
            />

            {/* <FormControl fullWidth>
              <InputLabel id="date_field_label">Loại thời gian</InputLabel>
              <Controller
                name="date_field"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="date_field_label"
                    label="Loại thời gian"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {dateFields.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="start_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày bắt đầu"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  maxDate={watch('end_date') || null}
                  renderInput={params => (
                    <TextField
                      {...params}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.start_date}
                      helperText={errors.start_date?.message}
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
                  mask={defaultDateMask}
                  minDate={watch('start_date')}
                  renderInput={params => (
                    <TextField
                      {...params}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.end_date}
                      helperText={errors.end_date?.message}
                    />
                  )}
                />
              )}
            /> */}

            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Từ khóa"
                  size={defaultSize}
                />
              )}
            />
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton type="submit" variant="outlined" loading={loading}>
              Hiển thị
            </LoadingButton>
            <Button variant="outlined" onClick={onAdd}>
              Thêm mới
            </Button>
            <Button variant="outlined" onClick={() => onLoadBanners()}>
              Áp dụng
            </Button>
          </Stack>
        </form>

        <DataTable
          stickyHeader
          columns={columns}
          items={banners}
          limit={defaultLimit}
          loading={loading}
          mode="normal"
          page={curPage}
          pageCount={pageCount}
          onChange={pageChangeHandler}
        />

        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa banner chứ?"
          open={openConfirmation}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </MainContent>
    </>
  );
};

export default Banners;
