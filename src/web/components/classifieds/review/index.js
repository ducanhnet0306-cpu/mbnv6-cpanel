import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { parse, stringify } from 'query-string';
import {
  categoryAction,
  cityAction,
  classifiedAction,
  wardAction
} from 'redux/actions';
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  Radio,
  RadioGroup,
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
  defaultDateFormat,
  formatOnlyNumber
} from 'utils';
import {
  FieldInput,
  PhoneInput,
  Upload,
  LabelWrapper,
  CollapseList,
  CustomButton,
  SelectFilter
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
  createMarkup,
  getSite
} from 'utils/util';
import FiberManualRecord from '@mui/icons-material/FiberManualRecord';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import CloseIcon from '@mui/icons-material/Close';
import UploadFiles from './upload-files';
import { ClassifiedType } from 'components/classified';

const MUABAN_URL = process.env.MBNV6_FE_ROOT;
const VIECLAM_URL = process.env.NEXT_PUBLIC_VIECLAM_URL;

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const titleMaxLength = 70;
const bodyMaxLength = 2000;
const errorDetailMaxLength = 300;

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
  'published',
  'min_salary',
  'max_salary',
  'salary_type',
  'price',
  'skills',
  'benefits'
];

//** Danh sách các field sẽ hiển thị dưới dạng input text */
const showTextFields = ['skills', 'benefits'];

const createSchema = user_id => {
  const minLengthTitle = user_id === 3211182 ? 10 : 20;
  const minLengthBody = user_id === 3211182 ? 30 : 70;

  return yup
    .object({
      title: yup
        .string()
        .required('Thiếu thông tin Tiêu đề')
        .min(minLengthTitle, `Tiêu đề phải từ ${minLengthTitle}-70 ký tự`),

      body: yup
        .string()
        .required('Thiếu thông tin Nội dung')
        .max(bodyMaxLength, 'Nội dung tối đa 2000 ký tự')
        .min(minLengthBody, `Nội dung phải từ ${minLengthBody}-2000 ký tự`),

      // phone: yup
      //   .string()
      //   .matches(phone11Pattern, resources.common.phone11)

      error_id: yup.number().when('process_state', {
        is: process_state => process_state == CLASSIFIED_STATES.REJECTED,
        then: schema => schema.moreThan(0, 'Thiếu thông báo lỗi')
      })
    })
    .required();
};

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
  error_detail: '',
  error_id: 0,
  error_ids: [],
  error_times: 0,
  customer_id: 0,
  classified_user_id: 0,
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
  min_salary: 0,
  max_salary: 0,
  salary_type: 0,
  price: 0,
  skills: '',
  benefits: '',

  status_id: 0,
  category: '',
  new_area: '',
  category_display: ''
};
const SOURCE_ID_JOB = 3;

const ReviewClassified = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { wardById: ward } = useSelector(state => state.ward);
  const {
    getReview: { classified, is_locked, message: getClassifiedMessage },
    classifiedErrors
  } = useSelector(state => state.classified);

  const [postingConfigs, setPostingConfigs] = useState(undefined);
  const [loadingButtons, setLoadingButtons] = useState({
    [buttonIds.save]: false,
    [buttonIds.save_and_next]: false
  });
  const [btnSave, setBtnSave] = useState(false);
  const [files, setFiles] = useState([]);

  const errorsRef = useRef(null);
  const isMobile = useIsMobile();

  const getUsernameById = useGetUsernameById();

  const isTypeJobFromHash = useMemo(
    () => router?.asPath?.includes(`type=${ClassifiedType.RecruitmentNews}`),
    [router]
  );

  const schema = createSchema(classified?.user_id);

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

  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(classifiedAction.getReview.request({ id }));
      }
    }
  }, [router?.asPath]);

  useEffect(() => {
    if (classified) {
      // Gọi api lấy posting configs.
      getConfigByFlowID();
      dispatch(wardAction.getWard.request({ id: classified.ward_id }));
    }
  }, [classified]);

  // Load xong thông tin tin đăng + thông tin phụ trợ.
  useEffect(() => {
    if (classified && citiesConfigs && getCategoryConfig) {
      // Thông tin chuyên mục.
      let categoryName = getCategoryConfig[classified.category_id]?.name;
      let subCategoryName = getCategoryConfig[classified.subcategory_id]?.name;
      let category = `${categoryName} > ${subCategoryName}`;

      // Thông tin khu vực
      let currentCity = citiesConfigs[classified.city_id]?.name || null;
      let currentDistrict = citiesConfigs[classified.district_id]?.name || null;
      let new_area =
        `${currentCity} > ${currentDistrict}` +
        `${ward?.id > 0 ? ` > ${ward.name}` : ''}`;

      // Hình ảnh.
      const images = classified.images || [];

      // Reset form data.
      reset({
        ...formDefaultValues,
        ...classified,
        category,
        new_area,
        images
      });
    }
  }, [classified, citiesConfigs, getCategoryConfig, ward]);

  const getConfigByFlowID = useCallback(() => {
    const isSourceIdJob = classified?.source_id === SOURCE_ID_JOB;
    const loadConfig = async () =>
      await getPostingConfigs(classified?.flow_id, isSourceIdJob);
    loadConfig();
  }, [classified?.flow_id]);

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

  const getPostingConfigs = async (flow_id, isSourceIdJob) => {
    let resp = null;
    if (isSourceIdJob) {
      resp = await postingServices.getJobPostingConfig();
    } else {
      resp = await postingServices.getPostingConfig({
        flow_id
      });
    }

    if (resp?.success) {
      setPostingConfigs(resp?.response);
    } else {
      let message = resp?.response.message;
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
    const body = {
      ...data,
      min_salary: +data.min_salary,
      max_salary: +data.max_salary
    };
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
    let params = '';
    if (isTypeJobFromHash) {
      params = {
        category_id: classified?.category_id || 0
      };
    }
    const { success, response } = await classifiedServices.getNext(params);

    if (success) {
      let hash = { id: response.classified.id };
      if (isTypeJobFromHash) {
        hash = {
          ...hash,
          type: ClassifiedType.RecruitmentNews
        };
      }
      router.push(
        {
          pathname: router.pathname,
          hash: stringify(hash)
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

  const handleChange = (e, field) => {
    const value = e.target.value;
    let displayAmount = String(value);
    let removeSymbol = displayAmount.replaceAll('.', '');
    // Loại bỏ cá ký tự, chỉ giữ số
    let removeChar = removeSymbol.match(/\d+/g);

    if (removeChar) {
      let numberStr = removeChar.join('');
      if (numberStr !== null) {
        field.onChange(parseInt(numberStr));
        return;
      }
    }
    field.onChange(0);
  };

  const handleDeleteValue = (name, type) => {
    if (type === 'number') {
      setValue(name, 0);
    } else {
      setValue(name, '');
    }
  };

  const isCateDelete = useMemo(
    () => classified?.is_cate_delete || false,
    [classified]
  );

  const isCheckCateDelete = useCallback(() => {
    if (isCateDelete) {
      toast.error(
        'Không thể sửa/mua dịch vụ cho tin đăng thuộc nhóm ngành nghề/loại bđs bị xoá'
      );
    }
    return isCateDelete;
  }, [classified]);

  const getSiteEditClassified = i => {
    if (!i?.id) {
      return { url: '', isError: true };
    }
    let url = `${MUABAN_URL}/dang-tin#id=${i.id}`;
    let isError = false;

    if (i?.category_id === 2) {
      if (i?.subcategory_id === 3) {
        url = `${VIECLAM_URL}/dang-tin#id=${i.id}`;
      } else {
        //publish + tin lỗi nhưng chưa hết hạn dịch vụ
        if ((i.status_id === 555 || i.status_id === 556) && !i.is_expired) {
          return { url, isError };
        } else {
          isError = true;
        }
      }
    }
    return { url, isError };
  };

  const ContentButtonEdit = useMemo(() => {
    const editClassified = getSiteEditClassified(classified);
    return (
      <>
        {isCateDelete ? (
          'Sửa tin'
        ) : editClassified.isError ? (
          <div
            style={{}}
            onClick={() => toast.error('Chuyên mục ngừng hoạt động')}
          >
            Sửa tin
          </div>
        ) : (
          <Link href={editClassified.url}>
            <a target="_blank">Sửa tin</a>
          </Link>
        )}
      </>
    );
  }, [classified]);

  // Render danh sách lỗi tin đăng.
  const renderClassifiedErrors = () => (
    <div ref={errorsRef}>
      {/* <Divider /> */}
      <Stack direction="column" spacing={3}>
        <FormControl required error={!!errors.error_id} sx={{ mt: 1 }}>
          <FormLabel>Lỗi khi không duyệt</FormLabel>
          <FormGroup>
            {classifiedErrors.map(errorOption => {
              const { id, name } = errorOption;
              const error_id = watch('error_id');
              const error_ids = watch('error_ids');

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
                        if (checked) {
                          if (!error_ids.includes(id)) {
                            setValue('error_ids', [...error_ids, id]);
                          }
                        } else {
                          setValue(
                            'error_ids',
                            error_ids.filter(errorId => errorId !== id)
                          );
                        }
                      }}
                    />
                  }
                />
              );
            })}
          </FormGroup>
        </FormControl>

        <FormControl required error={!!errors.error_id} sx={{ mt: 1 }}>
          <FormLabel
            sx={{ mb: 2, fontWeight: 600, fontSize: '14px', color: '#222222' }}
          >
            Mô tả chi tiết các lỗi trên
          </FormLabel>
          <FormGroup>
            <Controller
              name="error_detail"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  multiline
                  minRows={5}
                  placeholder="Vui lòng nhập tiếng Việt có dấu"
                  label="Mô tả lỗi"
                  size={defaultSize}
                  inputProps={{ maxLength: errorDetailMaxLength }}
                  sx={defaultSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography
                          sx={{
                            cursor: 'pointer',
                            position: 'absolute',
                            top: '-8px',
                            right: '14px',
                            background: 'white',
                            zIndex: 2,
                            fontSize: '12px'
                          }}
                        >
                          {field.value.length}/{errorDetailMaxLength}
                        </Typography>
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </FormGroup>
        </FormControl>
      </Stack>
      {errors.error_id && (
        <FormHelperText error>{errors.error_id.message}</FormHelperText>
      )}
    </div>
  );

  // url hiển thị cần có domain đọc từ environment.
  // const url = MUABAN_URL + watch('url') + '-id' + classified?.id;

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
            <Controller
              name="category_display"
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

            <Controller
              name="new_area"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Khu vực"
                  size={defaultSize}
                  sx={defaultSx}
                  disabled
                />
              )}
            />

            {classified?.company && (
              <Controller
                name="company"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Doanh nghiệp"
                    size={defaultSize}
                    sx={defaultSx}
                    disabled
                  />
                )}
              />
            )}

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

              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (fieldKey === 'min_salary') {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const item = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (item.parent_id) {
                      const parentKey =
                        postingConfigs.items[item.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }
                    return (
                      <Controller
                        name={item.name}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            {...item}
                            inputProps={{ maxLength: 11 }}
                            key={itemId}
                            parent_value={parent_value}
                            size={defaultSize}
                            sx={defaultSx}
                            value={formatOnlyNumber(field.value)}
                            onChange={e => handleChange(e, field)}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <CloseIcon
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() =>
                                      handleDeleteValue(
                                        item.name,
                                        item.input_type
                                      )
                                    }
                                  />
                                </InputAdornment>
                              )
                            }}
                          />
                        )}
                      />
                    );
                  }
                })}
              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (fieldKey === 'max_salary') {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const item = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (item.parent_id) {
                      const parentKey =
                        postingConfigs.items[item.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }
                    return (
                      <Controller
                        name={item.name}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            {...item}
                            inputProps={{ maxLength: 11 }}
                            key={itemId}
                            parent_value={parent_value}
                            size={defaultSize}
                            sx={defaultSx}
                            value={formatOnlyNumber(field.value)}
                            onChange={e => handleChange(e, field)}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <CloseIcon
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() =>
                                      handleDeleteValue(
                                        item.name,
                                        item.input_type
                                      )
                                    }
                                  />
                                </InputAdornment>
                              )
                            }}
                          />
                        )}
                      />
                    );
                  }
                })}

              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (fieldKey === 'salary_type') {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const item = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (item.parent_id) {
                      const parentKey =
                        postingConfigs.items[item.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }
                    return (
                      <SelectFilter
                        attribute={{ value: 'id', label: 'name' }}
                        label={item.label}
                        value={watch(item.name)}
                        onChange={v => setValue(item.name, v)}
                        dataSource={item.options}
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    );
                  }
                })}

              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (fieldKey === 'price') {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const item = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (item.parent_id) {
                      const parentKey =
                        postingConfigs.items[item.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }
                    return (
                      <Controller
                        name={item.name}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            {...item}
                            inputProps={{ maxLength: 15 }}
                            key={itemId}
                            parent_value={parent_value}
                            size={defaultSize}
                            sx={defaultSx}
                            value={formatOnlyNumber(field.value)}
                            onChange={e => handleChange(e, field)}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <CloseIcon
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() =>
                                      handleDeleteValue(
                                        item.name,
                                        item.input_type
                                      )
                                    }
                                  />
                                </InputAdornment>
                              )
                            }}
                          />
                        )}
                      />
                    );
                  }
                })}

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
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <CloseIcon
                            sx={{
                              cursor: 'pointer',
                              position: 'absolute',
                              top: '8.5px',
                              right: '14px'
                            }}
                            onClick={() => handleDeleteValue('body', 'text')}
                          />
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />

              {classified &&
                postingConfigs &&
                Object.keys(postingConfigs.fields).map(fieldKey => {
                  // Nếu là field mở rộng mới hiển thị.
                  if (showTextFields.includes(fieldKey)) {
                    // id của item trong posting config.
                    const itemId = postingConfigs.fields[fieldKey];
                    const item = postingConfigs.items[itemId];
                    let parent_value = undefined;
                    if (item.parent_id) {
                      const parentKey =
                        postingConfigs.items[item.parent_id]?.name;
                      parent_value = classified[parentKey];
                    }

                    return (
                      <Controller
                        name={item.name}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            {...item}
                            multiline
                            key={itemId}
                            parent_value={parent_value}
                            size={defaultSize}
                            sx={defaultSx}
                            label={`${item.label} ${
                              item?.is_max_length &&
                              `(${field.value.length}/${item.max_length})`
                            }  `}
                            error={!!errors?.[item.name]}
                            helperText={errors?.[item.name]?.message}
                            inputProps={
                              item?.is_max_length && {
                                maxLength: item.max_length
                              }
                            }
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <CloseIcon
                                    sx={{
                                      cursor: 'pointer',
                                      position: 'absolute',
                                      top: '8.5px',
                                      right: '14px'
                                    }}
                                    onClick={() =>
                                      handleDeleteValue(
                                        item.name,
                                        item.input_type
                                      )
                                    }
                                  />
                                </InputAdornment>
                              )
                            }}
                          />
                        )}
                      />
                    );
                  }
                })}

              <Upload
                name="images"
                title="Hình ảnh"
                multiple
                refer_type_id={refer_type_id}
                onChange={onFilesChange}
                data={watch('images')}
              />

              {/* Tạm thời pending tới tháng 4 */}
              {/* <UploadFiles files={files} setFiles={setFiles} /> */}

              <div>
                <LabelWrapper>Link hiển thị:</LabelWrapper>
                <a
                  href={classified?.url_display}
                  target="_blank"
                  style={{ color: '#0671CA' }}
                >
                  {classified?.url_display}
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
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <CloseIcon
                            sx={{ cursor: 'pointer' }}
                            onClick={() =>
                              handleDeleteValue('video_url', 'text')
                            }
                          />
                        </InputAdornment>
                      )
                    }}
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
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <CloseIcon
                            sx={{ cursor: 'pointer' }}
                            onClick={() =>
                              handleDeleteValue('contact_name', 'text')
                            }
                          />
                        </InputAdornment>
                      )
                    }}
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
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <CloseIcon
                              sx={{ cursor: 'pointer' }}
                              onClick={() => handleDeleteValue('phone', 'text')}
                            />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </FormControl>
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
                        Mã tin đăng: {classified?.id}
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
                        Nguồn đăng: {getSite(classified?.source_id)}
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
                </List>
              </CollapseList>
            )}

            {classified && (
              <CollapseList title="Hiệu quả tin">
                <List>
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

                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Lượt gọi: {classified.total_call}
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
                        Lượt chat: {classified.total_chat}
                      </Typography>
                    </ListItemIcon>
                  </ListItem>

                  {classified?.subcategory_id == 3 && (
                    <ListItem>
                      <ListItemIcon>
                        <FiberManualRecord
                          fontSize="small"
                          sx={{ width: 5, m: 0.5 }}
                        />
                        <Typography variant="subtitle1">
                          Lượt ứng tuyển: {classified.total_applies}
                        </Typography>
                      </ListItemIcon>
                    </ListItem>
                  )}

                  <ListItem>
                    <ListItemIcon>
                      <FiberManualRecord
                        fontSize="small"
                        sx={{ width: 5, m: 0.5 }}
                      />
                      <Typography variant="subtitle1">
                        Tổng lượt liên hệ: {classified.total_contacts}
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
                        control={
                          <Radio
                            sx={{
                              '&.Mui-checked': {
                                color: '#D24900'
                              }
                            }}
                          />
                        }
                        label="Duyệt đăng"
                      />
                      <FormControlLabel
                        value={CLASSIFIED_STATES.REJECTED}
                        control={
                          <Radio
                            sx={{
                              '&.Mui-checked': {
                                color: '#D24900'
                              }
                            }}
                          />
                        }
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
                  sx={{
                    backgroundColor: '#D14200',
                    width: 'fit-content',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '150%',
                    padding: '8px 16px'
                  }}
                  content="Lưu tin"
                  type="submit"
                  loading={loadingButtons[buttonIds.save]}
                  disabled={disabledButton()}
                  onClick={() => setBtnSave(true)}
                />

                <CustomButton
                  sx={{
                    backgroundColor: '#D14200',
                    width: 'fit-content',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '150%',
                    padding: '8px 16px'
                  }}
                  content="Lưu và tin kế"
                  type="submit"
                  loading={loadingButtons[buttonIds.save_and_next]}
                  disabled={disabledButton()}
                  onClick={() => setBtnSave(false)}
                />

                <CustomButton
                  sx={{
                    backgroundColor: '#0000001A',
                    width: 'fit-content',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '150%',
                    padding: '8px 16px',
                    color: '#212325'
                  }}
                  content="Tin kế"
                  onClick={onNext}
                  disabled={disabledButton()}
                />

                <CustomButton
                  sx={{
                    backgroundColor: '#0000001A',
                    width: 'fit-content',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '150%',
                    padding: '8px 16px',
                    color: '#212325'
                  }}
                  content={ContentButtonEdit}
                  disabled={disabledButton()}
                  onClick={() => isCateDelete && isCheckCateDelete()}
                />

                <CustomButton
                  sx={{
                    backgroundColor: '#0000001A',
                    width: 'fit-content',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '150%',
                    padding: '8px 16px',
                    color: '#212325'
                  }}
                  content="Quay lại"
                  onClick={onBackToList}
                />
              </Stack>
            </Stack>
          </Stack>
        </>
      </form>
    </Page>
  );
};

export default ReviewClassified;
