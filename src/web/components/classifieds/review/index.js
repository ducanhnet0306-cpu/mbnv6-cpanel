import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { parse, stringify } from 'query-string';
import { categoryAction, cityAction, classifiedAction } from 'redux/actions';
import {
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Grid,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { useRouter } from 'next/router';
import { LoadingButton } from '@mui/lab';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  formatDateTime,
  MSG_TYPES,
  phonePattern,
  REFER_TYPES,
  CLASSIFIED_STATES
} from 'utils';
import {
  FieldInput,
  PhoneInput,
  Upload,
  LabelWrapper
} from 'components/common';
import { classifiedServices, postingServices } from 'services';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { ActionWrapper } from './styles';

const MUABAN_URL = process.env.MUABAN_URL;

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 350 };

const titleMaxLength = 70;
const bodyMaxLength = 4000;

const refer_type_id = REFER_TYPES.CLASSIFIEDS;
const dateTimeFormat = 'HH:mm dd/MM/yyyy';

const buttonIds = { save: 'save', save_and_next: 'save_and_next' };

const errorOptions = [
  { label: '0 - Lỗi Trùng Lặp Nội Dung (Spam)', value: 0 },
  { label: '1 - Lỗi Dùng Tiếng Việt Không Dấu', value: 1 },
  { label: '2 - Lỗi In Hoa Nội Dung', value: 2 },
  { label: '3 - Lỗi Nội Dung Quá Ngắn', value: 3 },
  { label: '4 - Lỗi Hình Ảnh', value: 4 },
  { label: '5 - Lỗi Thiếu Giấy Tờ', value: 5 },
  { label: '6 - Lỗi Quy Định Chung', value: 6 },
  { label: '7 - Ngưng theo yêu cầu khách', value: 7 }
];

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
    phone: yup
      .string()
      .matches(phonePattern, resources.common.phoneIsInvalidLength)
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
  covers: [''],
  images: '',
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
  is_property: true,
  is_job: true,
  is_vehicle: true,

  classified_id: '',
  property_type: 0,
  property_subtype: 0,
  street_id: '',
  project_id: '',
  bedroom: 0,
  bathroom: 0,
  area: 0,
  land_area: 0,
  living_area: 0,
  width: 0,
  length: 0,
  road_width: 0,
  street_number: '',
  street_number_display: true,
  unit_number: '',
  unit_number_display: true,
  block: '',
  floor_number: 0,
  floors: 0,
  direction_id: 0,
  balcony_direction_id: '',
  legal_id: '',
  features: [0],
  furnishing: 0,
  latitude: 0,
  longitude: 0,
  is_owner: true,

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

  status_id: CLASSIFIED_STATES.APPROVED,
  errors: []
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
    getReview: { classified, message: getClassifiedMessage }
  } = useSelector(state => state.classified);

  const [districts, setDistricts] = useState([]);
  const [postingConfigs, setPostingConfigs] = useState(undefined);
  const [images, setImages] = useState([]);
  const [loadingButtons, setLoadingButtons] = useState({
    [buttonIds.save]: false,
    [buttonIds.save_and_next]: false
  });

  const errorsRef = useRef(null);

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

  // Fetch cities config.
  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
    if (!getCategoryConfig) {
      dispatch(categoryAction.getCategoryConfig.request());
    }
  }, []);

  // Chọn Tỉnh/thành và Quận/Huyện.
  useEffect(() => {
    if (citiesConfigs) {
      // Lấy danh sách Tỉnh/Thành.
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });

      let defaultCityId = cityIds[0];

      // Lấy danh sách Quận/Huyện.
      const districts = [];
      const districtIds = citiesConfigs[defaultCityId]?.childs || [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });

      setDistricts(districts);
      setValue('city_id', defaultCityId);
      setValue('district_id', districtIds[0]);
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
      // Set lại thông tin Tỉnh/Thành, Quận/Huyện.
      const currentValue = getValues();
      let { city_id } = currentValue;
      // Chỉ load lại city, district khi đã bị thay đổi so với mặc định.
      if (currentValue.district_id !== classified.district_id) {
        let city = cities.find(
          city => city.childs && city.childs.includes(classified.district_id)
        );
        if (city && city.id !== city_id) {
          city_id = city.id;
          const districts = [];
          const districtIds = citiesConfigs[city_id]?.childs;
          districtIds.forEach(districtId => {
            districts.push(citiesConfigs[districtId]);
          });
          setDistricts(districts);
        }
      }

      // Thông tin chuyên mục.
      let categoryName = getCategoryConfig[classified.category_id]?.name;
      let subCategoryName = getCategoryConfig[classified.subcategory_id]?.name;
      let category = `${categoryName} > ${subCategoryName}`;

      // Hình ảnh.
      let images = [];
      if (classified.images) {
        if (typeof classified.images === 'string') {
          try {
            images = JSON.parse(classified.images);
          } catch (err) {
            console.error('classified.images', err);
          }
        } else if (typeof classified.images === 'object') {
          images = classified.images;
        }
        setImages(images.map(img => ({ id: img.ImageId, url: img.url })));
      }

      // Reset form data.
      reset({ ...currentValue, ...classified, category, images });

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

  // Scroll tới vùng chọn lỗi.
  useEffect(() => {
    if (watch('status_id') == CLASSIFIED_STATES.REJECTED) {
      errorsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [watch('status_id')]);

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

    if (buttonId === buttonIds.save) {
      await onSave(data);
    } else if (buttonId === buttonIds.save_and_next) {
      await onSaveAndNext(data);
    }

    setLoadingButtons({ ...loadingButtons, [buttonId]: false });
  };

  /** Kiểm tra nếu 1 button đang `loading` thì disable các button còn lại. */
  const disabledButton = () => {
    for (const buttonId in loadingButtons) {
      if (loadingButtons[buttonId] === true) {
        return true;
      }
    }
    return false;
  };

  const onFilesChange = (name, files) => {
    setImages(files);
  };

  const onSave = async data => {
    // TODO: Khi có api cần chỉnh lại images cho phù hợp với input của api.
    const { response, success } = await classifiedServices.review(data);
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

  const onNext = async () => {
    const { success, response } = await classifiedServices.getNext();
    if (success) {
      router.push(
        {
          pathname: '/classifieds/review',
          hash: stringify({ id: response.id })
        },
        null,
        { shallow: true }
      );
      dispatch(classifiedAction.getReview.success({}, response));
    } else {
      toast.error(response.message);
    }
  };

  return (
    <MainContent>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={defaultSpacing} mb={16}>
          {/* Thông tin chính. */}
          <Grid item xs={7}>
            <Stack spacing={defaultSpacing}>
              <div>
                <LabelWrapper>{'Chuyên mục: '}</LabelWrapper>
                {getValues('category')}
              </div>

              <FormControl fullWidth>
                <InputLabel id="city_id_label">Tỉnh/thành</InputLabel>
                <Controller
                  name="city_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="city_id_label"
                      label="Tỉnh/thành"
                      sx={defaultSx}
                      size={defaultSize}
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

              <FormControl fullWidth>
                <InputLabel id="district_id_label">Quận/huyện</InputLabel>
                <Controller
                  name="district_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="district_id_label"
                      label="Quận/huyện"
                      sx={defaultSx}
                      size={defaultSize}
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
                    placeholder="Vui lòng nhập tiếng Việt có dấu"
                    label={`Nội dung (${field.value.length}/${bodyMaxLength})`}
                    size={defaultSize}
                    inputProps={{ maxLength: bodyMaxLength }}
                    error={!!errors.body}
                    helperText={errors.body?.message}
                  />
                )}
              />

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

              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    {...field}
                    sx={defaultSx}
                    label="Số điện thoại"
                    size={defaultSize}
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                  />
                )}
              />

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

              <Upload
                name="images"
                title="Hình ảnh"
                multiple
                refer_type_id={refer_type_id}
                onChange={onFilesChange}
                data={images}
              />

              <Controller
                name="post_id"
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
                name="url"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Link hiển thị"
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />

              <div>
                <LabelWrapper>{'Ngày hiển thị: '}</LabelWrapper>
                {formatDateTime(getValues('publish_at'), dateTimeFormat)}
              </div>
              <div>
                <LabelWrapper>{'Ngày đăng: '}</LabelWrapper>
                {formatDateTime(getValues('created'), dateTimeFormat)}
              </div>
              <div>
                <LabelWrapper>{'Ngày cập nhật: '}</LabelWrapper>
                {formatDateTime(getValues('updated'), dateTimeFormat)}
              </div>

              {/* Lỗi tin đăng. */}
              {watch('status_id') == CLASSIFIED_STATES.REJECTED && (
                <div ref={errorsRef}>
                  <Divider />
                  <FormControl>
                    <FormLabel>Lỗi khi không duyệt</FormLabel>
                    <FormGroup>
                      <Controller
                        name="errors"
                        control={control}
                        render={({ field }) => (
                          <>
                            {errorOptions.map(errorOption => (
                              <FormControlLabel
                                key={errorOption.value}
                                label={errorOption.label}
                                control={
                                  <Checkbox
                                    value={errorOption.value}
                                    checked={field.value.includes(
                                      errorOption.value
                                    )}
                                    onChange={(e, checked) => {
                                      const value = errorOption.value;
                                      if (checked) {
                                        field.onChange([...field.value, value]);
                                      } else {
                                        field.onChange(
                                          field.value.filter(e => e !== value)
                                        );
                                      }
                                    }}
                                  />
                                }
                              />
                            ))}
                          </>
                        )}
                      />
                    </FormGroup>
                  </FormControl>
                </div>
              )}
            </Stack>
          </Grid>

          <Grid item xs="auto">
            <Divider orientation="vertical" />
          </Grid>

          {/* Thông tin mở rộng (vehicles, projects, ...). */}
          <Grid item xs={4}>
            <h2>Thông tin mở rộng</h2>

            <Stack spacing={defaultSpacing}>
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
            </Stack>
          </Grid>
        </Grid>

        {/* Actions */}
        <ActionWrapper>
          <Stack spacing={defaultSpacing} alignItems="center">
            <Controller
              name="status_id"
              control={control}
              render={({ field }) => (
                <RadioGroup {...field} row>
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

            <Stack spacing={defaultSpacing} direction="row">
              <LoadingButton
                id={buttonIds.save}
                type="submit"
                variant="outlined"
                loading={loadingButtons[buttonIds.save]}
                disabled={disabledButton()}
              >
                Lưu tin
              </LoadingButton>

              <LoadingButton
                id={buttonIds.save_and_next}
                variant="outlined"
                type="submit"
                loading={loadingButtons[buttonIds.save_and_next]}
                disabled={disabledButton()}
              >
                Lưu &amp; tin kế
              </LoadingButton>

              <Button
                variant="outlined"
                onClick={onNext}
                disabled={disabledButton()}
              >
                Tin kế
              </Button>

              <Button variant="outlined" disabled={disabledButton()}>
                <Link href={`${MUABAN_URL}sua-tin#id=${classified?.id}`}>
                  <a target="_blank">Sửa tin</a>
                </Link>
              </Button>
            </Stack>
          </Stack>
        </ActionWrapper>
      </form>
    </MainContent>
  );
};

export default ReviewClassified;
