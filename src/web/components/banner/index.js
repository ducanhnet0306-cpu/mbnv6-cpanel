import {
  Checkbox,
  fabClasses,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import { BreadCrumb, Box, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { bannerAction } from 'redux/actions';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DatePicker } from '@mui/lab';
import {
  defaultDateFormat,
  defaultDateMask,
  DeviceWidth,
  formatDateTime,
  MSG_TYPES,
  REFER_TYPES
} from 'utils';
import { parse } from 'query-string';
import CustomButton from 'components/common/custom-button';
import { BackdropLoading, Upload } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const banner_refer_type_id = REFER_TYPES.BANNERS;

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { label: 'Vieclam.net', value: 3 }
];
const mediaTypes = [
  { label: 'Image', value: 'image' },
  { label: 'Video', value: 'video' }
];

const formDefaultValues = {
  id: '',
  site_id: 1,
  page: '',
  code: '',
  name: '',
  title: '',
  url: '',
  ga_category: '',
  ga_action: '',
  no_follow: false,
  target_blank: false,
  publish: false,
  publish_at: null,
  expired_at: null,
  sort: 0,
  media_type: mediaTypes[0].value,
  media_url: '',
  media_tablet_url: '',
  media_mobile_url: '',
  width: 0,
  height: 0,
  description: '',
  created_by: 0,
  updated_by: 0,
  created: '',
  updated: ''
};

const defaultImages = {
  media_url: [],
  media_mobile_url: [],
  media_tablet_url: []
};

const schema = yup
  .object({
    page: yup.string().required(resources.banner.pageIsRequired),
    publish_at: yup
      .date()
      .nullable()
      .typeError(resources.banner.publisAtIsInvalid)
      .default(null),
    expired_at: yup
      .date()
      .nullable()
      .typeError(resources.banner.expiredAtIsInvalid),
    code: yup.string().required(resources.banner.codeIsRequired),
    url: yup.string().required(resources.banner.urlIsRequired),
    width: yup.number().moreThan(0, resources.banner.widthMustGreaterThanZero),
    height: yup.number().moreThan(0, resources.banner.heightMustGreaterThanZero)
  })
  .required();

const Banner = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    loading,
    message: modifyBannerMessage,
    id
  } = useSelector(state => state.banner.modifyBanner);
  const { banner, message: getBannerMessage } = useSelector(
    state => state.banner.getBanner
  );

  const [pageTitle] = useState(
    isAdd ? resources.banner.addPageTitle : resources.banner.updatePageTitle
  );
  const [getBannerError, setGetBannerError] = useState(false);
  const [images, setImages] = useState(defaultImages);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  // Clear all when unmount.
  useEffect(() => {
    return () => dispatch(bannerAction.clearAllModifyBanner());
  }, []);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(bannerAction.getBanner.request({ id }));
      }
    }
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (banner) {
      reset({ ...formDefaultValues, ...banner });
      // Reset images.
      const newImages = { ...images };
      if (banner.media_url) {
        newImages.media_url = [{ url: banner.media_url }];
      }
      if (banner.media_mobile_url) {
        newImages.media_mobile_url = [{ url: banner.media_mobile_url }];
      }
      if (banner.media_tablet_url) {
        newImages.media_tablet_url = [{ url: banner.media_tablet_url }];
      }
      setImages(newImages);
    }
  }, [banner]);

  // Thông báo lấy data.
  useEffect(() => {
    if (getBannerMessage.content) {
      const { type, content } = getBannerMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetBannerError(true);
        toast(content, { type });
      } else {
        setGetBannerError(false);
      }
    }
  }, [getBannerMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyBannerMessage.content) {
      const { type, content } = modifyBannerMessage;
      toast(content, { type });

      if (modifyBannerMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          // Thêm mới thành công thì quay về trang danh sách.
          router.back();
        } else if (banner) {
          dispatch(bannerAction.getBanner.request({ id: banner.id }));
        }
      }
    }
  }, [modifyBannerMessage]);

  const onSubmit = data => {
    if (isAdd) {
      dispatch(bannerAction.addBanner.request(data));
    } else {
      dispatch(bannerAction.updateBanner.request(data));
    }
  };

  const onFileChange = (name, files) => {
    let url = '';
    if (files.length > 0) {
      url = files[0].url;
    }
    setValue(name, url, { shouldDirty: true });
    setImages(prev => ({ ...prev, [name]: files }));
  };

  const onBackToList = () => {
    router.back();
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return getBannerError || (!getBannerError && !isDirty);
    }
  };

  return (
    <>
      <Head>
        <title>{`${resources.banner.pageTitle} | ${pageTitle}`}</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { uri: '/banners ', label: 'Banners' },
              { label: isAdd ? 'Thêm mới' : 'Cập nhật' }
            ]}
          />
        }
      >
        <br />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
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
                    disabled={!isAdd}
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

            <Controller
              name="page"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Trang"
                  size={defaultSize}
                  error={!!errors.page}
                  helperText={errors.page?.message}
                  disabled={!isAdd}
                />
              )}
            />

            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Vị trí"
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              )}
            />

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tiêu đề"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Url"
                  size={defaultSize}
                  error={!!errors.url}
                  helperText={errors.url?.message}
                />
              )}
            />

            <Controller
              name="ga_category"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="GA Category"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="ga_action"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="GA Action"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="no_follow"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="No follow"
                  />
                </FormGroup>
              )}
            />

            <Controller
              name="target_blank"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Target blank"
                  />
                </FormGroup>
              )}
            />

            <Controller
              name="publish"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Hiệu lực"
                  />
                </FormGroup>
              )}
            />

            {watch('publish') === true && (
              <>
                <Controller
                  name="publish_at"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      label="Ngày bắt đầu"
                      inputFormat={defaultDateFormat}
                      mask={defaultDateMask}
                      renderInput={params => (
                        <TextField
                          {...params}
                          size={defaultSize}
                          sx={defaultSx}
                          error={!!errors.publish_at}
                          helperText={errors.publish_at?.message}
                        />
                      )}
                    />
                  )}
                />

                <Controller
                  name="expired_at"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      label="Ngày hết hạn"
                      inputFormat={defaultDateFormat}
                      mask={defaultDateMask}
                      renderInput={params => (
                        <TextField
                          {...params}
                          size={defaultSize}
                          sx={defaultSx}
                          error={!!errors.expired_at}
                          helperText={errors.expired_at?.message}
                        />
                      )}
                    />
                  )}
                />
              </>
            )}

            <Controller
              name="sort"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  sx={defaultSx}
                  label="Thứ tự"
                  size={defaultSize}
                />
              )}
            />

            <FormControl fullWidth>
              <InputLabel id="media_type_label">Loại</InputLabel>
              <Controller
                name="media_type"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="media_type_label"
                    label="Loại"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {mediaTypes.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="width"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  sx={defaultSx}
                  label="Rộng"
                  size={defaultSize}
                  error={!!errors.width}
                  helperText={errors.width?.message}
                />
              )}
            />

            <Controller
              name="height"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  sx={defaultSx}
                  label="Cao"
                  size={defaultSize}
                  error={!!errors.height}
                  helperText={errors.height?.message}
                />
              )}
            />

            <Upload
              name="media_mobile_url"
              title="Mẫu mobile"
              multiple={false}
              disabled={!isAdd && getBannerError}
              refer_type_id={banner_refer_type_id}
              onChange={onFileChange}
              data={images.media_mobile_url}
              noresize={true}
              rotate={false}
            />

            <Upload
              name="media_tablet_url"
              title="Mẫu tablet"
              multiple={false}
              disabled={!isAdd && getBannerError}
              refer_type_id={banner_refer_type_id}
              onChange={onFileChange}
              data={images.media_tablet_url}
              noresize={true}
              rotate={false}
            />

            <Upload
              name="media_url"
              title="Mẫu desktop"
              multiple={false}
              disabled={!isAdd && getBannerError}
              refer_type_id={banner_refer_type_id}
              onChange={onFileChange}
              data={images.media_url}
              noresize={true}
              rotate={false}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mô tả"
                  size={defaultSize}
                  multiline
                />
              )}
            />

            {banner && (
              <>
                <Controller
                  name="created"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      value={formatDateTime(field.value)}
                      sx={defaultSx}
                      label="Ngày tạo"
                      size={defaultSize}
                      disabled
                    />
                  )}
                />

                <Controller
                  name="updated"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      value={formatDateTime(field.value)}
                      sx={defaultSx}
                      label="Ngày cập nhật"
                      size={defaultSize}
                      disabled
                    />
                  )}
                />
              </>
            )}
            <Stack
              spacing={defaultSpacing}
              direction="row"
              sx={{ marginTop: 2 }}
              alignItems="center"
              justifyContent="space-between"
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Cập nhật'}
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
                type="submit"
                loading={loading}
                disabled={disabledSubmit()}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default Banner;
