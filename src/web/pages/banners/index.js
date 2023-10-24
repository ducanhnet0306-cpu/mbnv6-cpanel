import { yupResolver } from '@hookform/resolvers/yup';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery,
  Dialog
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { BackdropLoading, Confirmation } from 'components/common';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';
import { BreadCrumb, Box, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { bannerAction } from 'redux/actions';
import { resources } from 'resources';
import { DeviceWidth, MSG_TYPES } from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Banners' }];

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { label: 'Vieclam.net', value: 3 }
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
    getBanners: {
      total,
      pageCount,
      banners,
      loading,
      message: getBannersMessage
    },
    deleteBanner: deleteBannerMessage,
    publishBanner: publishBannerMessage,
    loadSysCodes: loadSysCodesMessage
  } = useSelector(state => state.banner);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const [openFilterModal, setOpenFilterModal] = useState(false);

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

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);
  // Khi màn hình xoay ngang có height < DeviceWidth.Mobile thì isMobileHorizontal là true
  const isMobileHorizontal = useMediaQuery(
    `(max-height:${DeviceWidth.Mobile}px)`
  );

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
    // const { start_date, end_date } = data  ;
    // if (start_date !== null && end_date !== null) {
    //   data.start_date = formatDateTime(start_date, dateFormat);
    //   data.end_date = formatDateTime(end_date, dateFormat);
    // }
    // status kiểu bool nên treat chỗ này.
    if (data.status === 0) {
      data.status = '';
    }
    dispatch(
      bannerAction.getBanners.request({ ...data, page: data.page.trim() })
    );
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
    router.push(
      {
        pathname: '/banners',
        hash: stringify({ ...data, page: data.page.trim() })
      },
      undefined,
      {
        shallow: true
      }
    );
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

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetBanners(data, page);
  };

  const onLoadBanners = useCallback(() => {
    dispatch(bannerAction.loadSysCodes.request({ site_id: 0, page: '' }));
  });

  const columns = [
    { label: 'STT', id: 'index', width: 70, align: 'center' },
    { label: 'Tên', id: 'name', width: 170 },
    { label: 'Trang', id: 'page', width: 170 },
    { label: 'Vị trí', id: 'code', width: 170, overflow: 'hidden' },
    {
      label: 'Hiệu lực',
      id: 'publish',
      type: 'checkbox'
    },
    {
      label: 'Thứ tự',
      id: 'sort',
      minWidth: 110
    },
    {
      label: 'Ngày bắt đầu',
      id: 'publish_at',
      type: 'date'
    },
    {
      label: 'Ngày hết hạn',
      id: 'expired_at',
      type: 'date'
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      type: 'datetime'
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => renderFunctions(item)
    }
  ];

  const renderFunctions = item => {
    const { id, publish } = item;
    return (
      <Stack spacing={defaultSpacing} direction="row">
        <CustomButton
          content={publish ? 'Ẩn' : 'Hiện'}
          onClick={() => onPublish(id, !publish)}
        />
        <CustomButton
          content="Sửa"
          onClick={() =>
            router.push(
              { pathname: '/banners/edit', hash: stringify({ id }) },
              null,
              { shallow: true }
            )
          }
        />
        <CustomButton content="Xoá" onClick={() => onDelete(id)} />
      </Stack>
    );
  };

  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...formDefaultValues,
        limit: defaultLimit,
        offset: 0
      };
      reset(params);
    }

    // setUseFilter(true);
    if (!useDefault) {
      onSubmit(params);
      setOpenFilterModal(false);
    }
  };

  const renderContent = () => {
    return (
      <>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={defaultSpacing}
          alignItems="center"
        >
          <FormControl sx={defaultSx}>
            <InputLabel id="site_id_label">Website</InputLabel>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="site_id_label"
                  label="Website"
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

          <FormControl sx={defaultSx}>
            <InputLabel id="status_label">Trạng thái</InputLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="status_label"
                  label="Trạng thái"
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
                label="Trang"
                sx={defaultSx}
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
                label="Từ khóa"
                sx={defaultSx}
                size={defaultSize}
              />
            )}
          />
        </Stack>
        <Stack
          direction="row"
          spacing={defaultSpacing}
          alignItems="center"
          justifyContent="center"
          mt={2}
        >
          <CustomButton
            content="Xóa bộ lọc"
            hidden={!isMobile}
            onClick={() => handleFilterModal(true)}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            hidden={!isMobile}
            onClick={() => {
              handleFilterModal(false);
            }}
          />
        </Stack>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>{`${resources.banner.pageTitle} | ${resources.banner.listPageTitle}`}</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile ? (
              <Dialog
                fullScreen
                open={openFilterModal}
                onClose={handleCloseModal}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  margin={2}
                >
                  <h2>Bộ lọc</h2>
                  <Close onClick={handleCloseModal} />
                </Stack>
                <br />
                {renderContent()}
              </Dialog>
            ) : (
              <>{renderContent()}</>
            )}
            <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
              {isMobile ? (
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Từ khóa"
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />
              ) : null}
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
              <CustomButton content="Áp dụng" onClick={() => onLoadBanners()} />
              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                hidden={!isMobile}
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
              />
              <CustomButton
                theme="buttonCreateSm"
                content="Thêm mới"
                onClick={onAdd}
                sx={{ mb: '10px' }}
              />
            </Stack>
          </form>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{
            marginBottom: -14,
            overflow: 'visible'
          }}
        >
          <SimpleTable
            columns={columns}
            rows={banners}
            page={curPage}
            count={pageCount}
            limit={defaultLimit}
            total={total}
            onPageChange={pageChangeHandler}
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
        </Box>
      </Page>
    </>
  );
};

export default Banners;
