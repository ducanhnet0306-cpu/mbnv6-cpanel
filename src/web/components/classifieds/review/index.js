import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { parse, stringify } from 'query-string';
import { categoryAction, cityAction, classifiedAction } from 'redux/actions';
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  InputLabel,
  List,
  ListItem,
  ListItemIcon,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  formatDateTime,
  MSG_TYPES,
  REFER_TYPES,
  CLASSIFIED_STATES,
  defaultDateFormat
} from 'utils';
import {
  FieldInput,
  PhoneInput,
  Upload,
  LabelWrapper,
  CollapseList,
  CustomButton
} from 'components/common';
import { classifiedServices, postingServices } from 'services';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { WarningMessageWrapper } from './styles';
import WarningIcon from '@mui/icons-material/Warning';
import useGetUsernameById from 'hooks/useGetUsernameById';
import {
  getStatus,
  getProcessState,
  getServices,
  createMarkup
} from 'utils/util';
import FiberManualRecord from '@mui/icons-material/FiberManualRecord';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';

const MUABAN_URL = process.env.MBNV6_FE_ROOT;

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const titleMaxLength = 70;
const bodyMaxLength = 2000;

const refer_type_id = REFER_TYPES.CLASSIFIEDS;

const buttonIds = { save: 'save', save_and_next: 'save_and_next' };

/** Danh sách key của trường nằm ở mục chính (Có thể cho chỉnh sửa). */
const mainFields = [
  'category_id',
  'sub_category_id',
  'city_id',
  'district_id',
  'title',
  'body',
  'contact_name',
  'phone',
  'video_url',
  'images',
  'url',
  'created',
  'updated',
  'published'
];

const schema = yup
  .object({
    title: yup
      .string()
      .required('Thiếu thông tin Tiêu đề')
      .min(30, 'Tiêu đề phải từ 30-70 ký tự'),
    body: yup
      .string()
      .required('Thiếu thông tin Nội dung')
      .max(bodyMaxLength, 'Nội dung tối đa 4000 ký tự'),
    // phone: yup
    //   .string()
    //   .matches(phone11Pattern, resources.common.phone11IsInvalidLength),
    error_id: yup.number().when('process_state', {
      is: process_state => process_state == CLASSIFIED_STATES.REJECTED,
      then: s => s.moreThan(0, 'Thiếu thông báo lỗi')
    })
  })
  .required();

const formDefaultValues = {
  id: 0,
  post_id: '',
  source_id: 0,
  category_id: '',
  subcategory_id: '',
  subcategory_code: '',
  flow_id: 0,
  transtype_id: 0,
  city_id: '',
  district_id: '',
  ward_id: '',
  url: '',
  title: '',
  summary: '',
  body: '',
  address: '',
  phone: '',
  contact_name: '',
  price: 0,
  covers: [],
  images: [],
  video_url: '',
  total_images: 0,
  has_video: true,
  is_anonymous: true,
  is_seo: true,
  is_indexed: true,
  is_deleted: true,
  priority: 0,
  process_state: 0,
  processed_at: '',
  processed_by: 0,
  error_message: '',
  error_id: 0,
  error_times: 0,
  customer_id: 0,
  user_id: 0,
  agent_id: 0,
  refer_id: 0,
  refer_updated: 0,
  attributes: '',
  location: '',
  created_ip: '',
  created_by: 0,
  updated_by: 0,
  created: '',
  updated: '',

  publish: true,
  publish_at: '',
  is_hidden: true,
  hidden_at: '',
  is_expired: true,
  expired_at: '',
  service_id: 0,
  service_sort: 0,
  service_start: '',
  service_end: '',
  service_expired: true,
  up_schedule: '',
  up_latest: '',
  total_views: 0,
  total_favorites: 0,

  status_id: 0,
  category: ''
};

let cities = [];

const ReviewClassified = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const {
    getReview: { classified, is_locked, message: getClassifiedMessage },
    classifiedErrors
  } = useSelector(state => state.classified);

  const [districts, setDistricts] = useState([]);
  const [postingConfigs, setPostingConfigs] = useState(undefined);
  const [loadingButtons, setLoadingButtons] = useState({
    [buttonIds.save]: false,
    [buttonIds.save_and_next]: false
  });
  const [btnSave, setBtnSave] = useState(false);

  const errorsRef = useRef(null);
  const isMobile = useIsMobile();

  const getUsernameById = useGetUsernameById();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear data when unmount.
  useEffect(() => {
    return () => dispatch(classifiedAction.clearReview());
  }, []);

  // Fetch classified errors.
  useEffect(() => {
    if (!classifiedErrors || classifiedErrors.length === 0) {
      dispatch(classifiedAction.getClassifiedErrors.request());
    }
  }, []);

  // Fetch cities config.
  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
    if (!getCategoryConfig) {
      dispatch(categoryAction.getCategoryConfig.request());
    }
  }, []);

  // Lấy danh sách Tỉnh/Thành.
  useEffect(() => {
    if (citiesConfigs) {
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });
    }
  }, [citiesConfigs]);

  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(classifiedAction.getReview.request({ id }));
      }
    }
  }, []);

  // Load xong thông tin tin đăng + thông tin phụ trợ.
  useEffect(() => {
    if (classified && citiesConfigs && getCategoryConfig) {
      // Load danh sách Quận/Huyện.
      let { city_id } = classified;
      const districts = [];
      const districtIds = citiesConfigs[city_id]?.childs || [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setDistricts(districts);

      // Thông tin chuyên mục.
      let categoryName = getCategoryConfig[classified.category_id]?.name;
      let subCategoryName = getCategoryConfig[classified.subcategory_id]?.name;
      let category = `${categoryName} > ${subCategoryName}`;

      // Hình ảnh.
      const images = classified.images || [];

      // Reset form data.
      reset({ ...formDefaultValues, ...classified, category, images });

      // Gọi api lấy posting configs.
      getPostingConfigs(classified.flow_id);
    }
  }, [classified, citiesConfigs, getCategoryConfig]);

  // Thông báo lấy data.
  useEffect(() => {
    const { type, content } = getClassifiedMessage;
    if (content) {
      toast(content, { type });
    }
  }, [getClassifiedMessage]);

  // Scroll tới vùng chọn lỗi, dùng useEffect vì khi chưa chọn "Không đăng"
  // thì danh sách lỗi chưa được render, nên scroll hoạt động không đúng mong muôn.
  useEffect(() => {
    if (watch('process_state') == CLASSIFIED_STATES.REJECTED) {
      errorsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [watch('process_state')]);

  const getPostingConfigs = async flow_id => {
    const { response, success } = await postingServices.getPostingConfig({
      flow_id
    });
    if (success) {
      setPostingConfigs(response);
    } else {
      let message = response.message;
      if (!message) {
        message = 'Không lấy được posting config của flow_id: ' + flow_id;
      }
      toast.error(message);
    }
  };

  /** Tùy vào id của button mà có action tương ứng. */
  const onSubmit = async (data, e) => {
    const buttonId = e.nativeEvent?.submitter?.id;
    setLoadingButtons({ ...loadingButtons, [buttonId]: true });

    if (btnSave) {
      await onSave(data);
    } else {
      await onSaveAndNext(data);
    }

    setLoadingButtons({ ...loadingButtons, [buttonId]: false });
  };

  const disabledButton = () => {
    if (is_locked) {
      return true;
    }

    for (const buttonId in loadingButtons) {
      if (loadingButtons[buttonId] === true) {
        return true;
      }
    }
    return false;
  };

  const onFilesChange = (name, files) => setValue(name, files);

  const onSave = async data => {
    // Chuẩn bị dữ liệu gọi api.
    const body = { ...data };
    if (body.process_state == CLASSIFIED_STATES.APPROVED) {
      body.is_approved = true;
    } else {
      body.is_rejected = true;
    }

    // Thực hiện gọi api review.
    const { response, success } = await classifiedServices.review(body);
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });

    return success;
  };

  const onSaveAndNext = async data => {
    const success = await onSave(data);
    if (success) {
      onNext();
    }
  };

  const onBackToList = () => {
    router.back();
  };

  const onNext = async () => {
    const { success, response } = await classifiedServices.getNext();
    if (success) {
      router.push(
        {
          pathname: router.pathname,
          hash: stringify({ id: response.classified.id })
        },
        null,
        { shallow: true }
      );
      dispatch(classifiedAction.getReview.success({}, response));
    } else {
      const error = response.message || 'Có lỗi xảy ra khi lấy tin kế tiếp';
      toast.error(error);
    }
  };

  // Render danh sách lỗi tin đăng.
  const renderClassifiedErrors = () => (
    <div ref={errorsRef}>
      {/* <Divider /> */}
      <FormControl required error={!!errors.error_id} sx={{ mt: 1 }}>
        <FormLabel>Lỗi khi không duyệt</FormLabel>
        <FormGroup>
          {classifiedErrors.map(errorOption => {
            const { id, name } = errorOption;
            const error_id = watch('error_id');

            return (
              <FormControlLabel
                key={id}
                label={name}
                control={
                  <Checkbox
                    value={id}
                    checked={(error_id & id) > 0}
                    onChange={(e, checked) => {
                      const currentErrorId = checked
                        ? error_id | id
                        : (error_id | id) ^ id;

                      setValue('error_id', currentErrorId);
                    }}
                  />
                }
              />
            );
          })}
        </FormGroup>
      </FormControl>
      {errors.error_id && (
        <FormHelperText error>{errors.error_id.message}</FormHelperText>
      )}
    </div>
  );

  // url hiển thị cần có domain đọc từ environment.
  const url = MUABAN_URL + watch('url') + '-id' + classified?.id;

  return (
    <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Duyệt tin' }]} />}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={2}
          mb={isMobile ? '180px' : '40px'}
        >
          {/* Thông tin chính. */}

          <Stack
            direction="column"
            gap={2}
            sx={!isMobile ? { width: '60%' } : { maxWidth: 768 }}
          >
            <Stack spacing={defaultSpacing} direction="row">
              <Controller
                name="id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Mã tin đăng"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />

              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Chuyên mục"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />
            </Stack>
            <Stack spacing={defaultSpacing} direction="row">
              <FormControl sx={defaultSx} size={defaultSize}>
                <InputLabel id="city_id_label">Tỉnh/thành</InputLabel>
                <Controller
                  name="city_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="city_id_label"
                      label="Tỉnh/thành"
                      disabled
                    >
                      {cities.map(item => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={defaultSx} size={defaultSize}>
                <InputLabel id="district_id_label">Quận/huyện</InputLabel>
                <Controller
                  name="district_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="district_id_label"
                      label="Quận/huyện"
                      disabled
                    >
                      {districts.map(item => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
            </Stack>
            <Stack spacing={defaultSpacing}>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    placeholder="Vui lòng nhập tiếng Việt có dấu"
                    label={`Tiêu đề (${field.value.length}/${titleMaxLength})`}
                    size={defaultSize}
                    inputProps={{ maxLength: titleMaxLength }}
                    error={!!errors.title}
                    helperText={errors.title?.message}
                    sx={defaultSx}
                  />
                )}
              />

              <Controller
                name="body"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    multiline
                    minRows={3}
                    placeholder="Vui lòng nhập tiếng Việt có dấu"
                    label={`Nội dung (${field.value.length}/${bodyMaxLength})`}
                    size={defaultSize}
                    inputProps={{ maxLength: bodyMaxLength }}
                    error={!!errors.body}
                    helperText={errors.body?.message}
                    sx={defaultSx}
                  />
                )}
              />

              <Upload
                name="images"
                title="Hình ảnh"
                multiple
                refer_type_id={refer_type_id}
                onChange={onFilesChange}
                data={watch('images')}
              />

              <div>
                <LabelWrapper>Link hiển thị:</LabelWrapper>
                <a href={url} target="_blank">
                  {url}
                </a>
              </div>

              <Controller
                name="video_url"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Link youtube"
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
            </Stack>
            <Stack spacing={defaultSpacing} direction="row">
              <Controller
                name="contact_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Tên liên hệ"
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
              <FormControl sx={defaultSx}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      {...field}
                      label="Số điện thoại"
                      sx={defaultSx}
                      error={!!errors.phone}
                      size={defaultSize}
                      allow11Digits
                      helperText={errors.phone?.message}
                    />
                  )}
                />
              </FormControl>
            </Stack>
            <Stack spacing={defaultSpacing} direction="row">
              <Controller
                name="updated_by"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={getUsernameById(field.value)}
                    label="Người sửa"
                    size={defaultSize}
                    sx={defaultSx}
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
                    label="Ngày sửa"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />
            </Stack>
            <Stack spacing={defaultSpacing} direction="row">
              <Controller
                name="created_by"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={getUsernameById(field.value)}
                    label="Người tạo"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />

              <Controller
                name="created"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={formatDateTime(field.value)}
                    label="Ngày tạo"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />
            </Stack>
            <Stack spacing={defaultSpacing} direction="row">
              <Controller
                name="processed_by"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={getUsernameById(field.value)}
                    label="Người duyệt"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />

              <Controller
                name="processed_at"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={formatDateTime(field.value)}
                    label="Ngày duyệt"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />
            </Stack>

            {watch('error_message') && (
              <div style={{ color: 'red' }}>
                <span style={{ fontWeight: 'bold' }}>Lỗi duyệt từ Bot:</span>
                <div
                  dangerouslySetInnerHTML={createMarkup(watch('error_message'))}
                />
              </div>
            )}

            {/* Lỗi tin đăng. */}
            {!isMobile
              ? watch('process_state') == CLASSIFIED_STATES.REJECTED &&
                renderClassifiedErrors()
              : ''}
          </Stack>

          {/* Thông tin mở rộng (vehicles, projects, ...). */}

          <Stack
            direction="column"
            gap={2}
            sx={!isMobile ? { width: '40%' } : { maxWidth: 768 }}
          >
            {classified && (
              <CollapseList title="Thông tin">
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Trạng thái:{' '}
                        {getProcessState(classified?.process_state ?? 0)}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Trạng thái tin: {getStatus(classified?.status_id ?? 0)}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Ngày tạo:{' '}
                        {formatDateTime(
                          classified?.created ?? '',
                          defaultDateFormat
                        )}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Ngày hiển thị:{' '}
                        {formatDateTime(
                          classified?.publish_at ?? '',
                          defaultDateFormat
                        )}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Dịch vụ: {getServices(classified?.service_id ?? 0)}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                  {classified.service_id > 0 && (
                    <>
                      <ListItem>
                        <ListItemIcon>
                          <FiberManualRecord
                            fontSize="small"
                            sx={{ width: 5, m: 0.5 }}
                          />
                          <Typography variant="subtitle1">
                            Ngày dịch vụ: Từ{' '}
                            {formatDateTime(classified.service_start)}
                          </Typography>
                        </ListItemIcon>
                      </ListItem>

                      <ListItem>
                        <ListItemIcon>
                          <FiberManualRecord
                            fontSize="small"
                            sx={{ width: 5, m: 0.5 }}
                          />
                          <Typography variant="subtitle1">
                            Ngày dịch vụ: Đến{' '}
                            {formatDateTime(classified.service_end)}
                          </Typography>
                        </ListItemIcon>
                      </ListItem>
                    </>
                  )}

                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Thời điểm Up: {classified.up_schedule_display}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Lượt xem: {classified.total_views}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>
                </List>
              </CollapseList>
            )}

            <CollapseList title="Thông tin mở rộng" spacing={defaultSpacing}>
              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (!mainFields.includes(fieldKey)) {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const field = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (field.parent_id) {
                      const parentKey =
                        postingConfigs.items[field.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }
                    return (
                      <FieldInput
                        key={itemId}
                        {...field}
                        value={classified[fieldKey]}
                        parent_value={parent_value}
                      />
                    );
                  }
                })}
            </CollapseList>
          </Stack>
          {/* Lỗi tin đăng. */}
          {isMobile
            ? watch('process_state') == CLASSIFIED_STATES.REJECTED &&
              renderClassifiedErrors()
            : ''}
        </Stack>

        {/* Actions */}
        <>
          <Stack spacing={defaultSpacing}>
            <>
              {is_locked && (
                <WarningMessageWrapper>
                  <WarningIcon /> {getClassifiedMessage.content}
                </WarningMessageWrapper>
              )}
            </>

            <Stack
              spacing={defaultSpacing}
              direction={{ xs: 'column', md: 'row' }}
              alignItems="center"
              position="fixed"
              bottom={0}
              left={isMobile ? 0 : '25%'}
              padding={1}
              sx={{ background: '#F2F2F2', zIndex: 10, borderRadius: '10px' }}
            >
              <Stack direction="row" justifyContent={isMobile ? 'center' : ''}>
                <Controller
                  name="process_state"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} row sx={{ flexWrap: 'nowrap' }}>
                      <FormControlLabel
                        value={CLASSIFIED_STATES.APPROVED}
                        control={<Radio />}
                        label="Duyệt đăng"
                      />
                      <FormControlLabel
                        value={CLASSIFIED_STATES.REJECTED}
                        control={<Radio />}
                        label="Không đăng"
                      />
                    </RadioGroup>
                  )}
                />
              </Stack>

              <Stack
                direction="row"
                flexWrap="wrap"
                gap={1}
                justifyContent={isMobile ? 'center' : ''}
              >
                <CustomButton
                  content="Lưu tin"
                  type="submit"
                  loading={loadingButtons[buttonIds.save]}
                  disabled={disabledButton()}
                  onClick={() => setBtnSave(true)}
                />

                <CustomButton
                  content="Lưu &amp; tin kế"
                  type="submit"
                  loading={loadingButtons[buttonIds.save_and_next]}
                  disabled={disabledButton()}
                  onClick={() => setBtnSave(false)}
                />

                <CustomButton
                  content="Tin kế"
                  onClick={onNext}
                  disabled={disabledButton()}
                />

                <CustomButton
                  content={
                    <Link href={`${MUABAN_URL}/dang-tin#id=${classified?.id}`}>
                      <a target="_blank">Sửa tin</a>
                    </Link>
                  }
                  disabled={disabledButton()}
                />

                <CustomButton content="Quay lại" onClick={onBackToList} />
              </Stack>
            </Stack>
          </Stack>
        </>
      </form>
    </Page>
  );
};

export default ReviewClassified;
