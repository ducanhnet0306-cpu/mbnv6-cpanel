import { useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import {
  cityAction,
  classifiedAction,
  categoryAction,
  serviceAction,
  userAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DataTable, Title, Truncate } from 'components/common';
import { ButtonCellsClassified } from 'components/common/data-table/button-cells-classified';
import * as yup from 'yup';
import {
  classified_source,
  DATE_RANGE_TYPES,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  TextField,
  Stack,
  Select,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete
} from '@mui/material';
import { toast } from 'react-toastify';
import { DateFilterForm } from 'components/common/date-filter';
import { formatISO } from 'date-fns';
import { genHourOptions, genIncreamentDropdownData } from 'utils/util';
import useGetUsernameById from 'hooks/useGetUsernameById';
import Link from 'next/link';
import { getStatus, getProcessState, getServices } from 'utils/util';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import { IconTextField } from 'components/common/select-icon/iconTextField';
import Search from '@mui/icons-material/Search';

const defaultWidth = { width: 200 };
const defaultSx = { width: 415 };
const defaultSxTime = { width: 100 };
const defaultSize = 'small';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 100
    }
  }
};

const BC_data = [{ label: 'Tin đăng' }, { label: 'Quản lí tin' }];
const WaitForReview_data = [{ label: 'Tin đăng' }, { label: 'Tin chờ duyệt' }];

const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string()
  })
  .required();

const timeData = genHourOptions(true);
const minsData = genIncreamentDropdownData(60);

const dateTypes = [
  {
    value: 'created',
    label: 'Ngày tạo'
  },
  {
    value: 'upLatest',
    label: 'Ngày đăng'
  },
  {
    value: 'updated',
    label: 'Ngày sửa'
  }
];

const keywordTypes = [
  {
    value: 'phone',
    label: 'SĐT liên hệ'
  },
  {
    value: 'classifiedsid',
    label: 'Mã tin'
  },
  {
    value: 'userId',
    label: 'Mã người đăng'
  }
];

const keywordTypesStaff = [
  {
    value: 'updatedBy',
    label: 'Nhân viên sửa'
  },
  {
    value: 'processeBy',
    label: 'Nhân viên duyệt'
  },
  {
    value: 'manageBy',
    label: 'Nhân viên chăm sóc'
  }
];

const process_state_type = [
  { label: 'Tất cả', value: 0 },
  { label: 'Máy duyệt', value: 1 },
  { label: 'Chờ duyệt', value: 2 },
  { label: 'Đăng trước duyệt sau', value: 3 },
  { label: 'Chờ duyệt lại', value: 4 },
  { label: 'Được đăng', value: 6 },
  { label: 'Không đăng', value: 8 }
];

const status_type = [
  { label: 'Tất cả', value: 0 },
  { label: 'Đang hiển thị', value: 555 },
  { label: 'Cần mua dịch vụ', value: 556 },
  { label: 'Tin lỗi', value: 557 },
  { label: 'Tin khác', value: 558 }
];

const defaultCity = [{ id: 0, code: 0, code_url: '', name: 'Tất cả' }];

const defaultCompact = [{ id: 0, user_name: 'Tất cả' }];

const MUABAN_URL = process.env.MBNV6_FE_ROOT;

const Classified = ({ isClassifiedWaitForReview }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [inputTime, setInputTime] = useState({});
  const [classifiedId, setClassifiedId] = useState(null);

  const handleClickOpen = (up_schedule, id) => event => {
    let [hour, minute] = up_schedule.split(':');
    setInputTime({ hour, minute });
    setClassifiedId(id);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const updateUpSchedule = () => {
    setOpen(false);
    dispatch(
      classifiedAction.updateUpSchedule.request({
        id: classifiedId,
        up_schedule: formatISO(
          new Date().setHours(inputTime.hour, inputTime.minute)
        )
      })
    );
  };

  const handleChange = value => event => {
    setInputTime({ ...inputTime, [value]: event.target.value });
  };

  const [rangeDate, setRangeDate] = useState(undefined);

  const columns = useMemo(() => {
    return [
      {
        label: '#',
        id: 'index',
        align: 'center',
        minWidth: 10
      },
      {
        id: 'content',
        label: 'Nội Dung',
        minWidth: 200,
        render: (row, index) => {
          const [isShow, setIsShow] = useState(false);
          function handleShow() {
            setIsShow(!isShow);
          }
          return (
            <>
              <Typography
                variant="h5"
                color="blue"
                sx={{ fontFamily: 'Times New Roman' }}
              >
                {row.title}
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                {row.content}
              </Typography>
              <Typography
                variant="subtitle1"
                color="gray"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                Giá: {row.price_display}
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                {isShow ? (
                  <p>{row.body}</p>
                ) : (
                  <Truncate line="3">
                    <p>{row.body}</p>
                  </Truncate>
                )}
                <Button color="primary" type="submit" onClick={handleShow}>
                  {isShow ? 'Thu gọn' : 'Xem thêm  '}
                </Button>
              </Typography>
            </>
          );
        }
      },
      {
        id: 'info',
        label: 'Thông tin',
        minWidth: 800,
        render: (row, index) => {
          const getUsernameById = useGetUsernameById();
          return (
            <>
              <Typography
                variant="subtitle1"
                color="gray"
                sx={{ mb: '12px', fontFamily: 'Times New Roman', fontSize: 14 }}
              >
                Ngày hiển thị: {formatDateTime(row.publish_at)}
              </Typography>
              <div style={{ border: '1px dashed #DADCDF' }} />
              <Stack direction="row" spacing={2} sx={{ mt: '12px' }}>
                <Stack sx={{ mr: '24px' }}>
                  <Typography variant="subtitle1" color="gray">
                    Mã tin: {row.id}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Chuyên mục: {row.category_name} - Khu vực:{' '}
                    {citiesConfigs !== undefined &&
                      citiesConfigs !== null &&
                      citiesConfigs[`${row.city_id}`].name}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Người sửa: {getUsernameById(row.updated_by)} - Thời gian
                    sửa: {formatDateTime(row.updated)}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Người tạo: {getUsernameById(row.created_by)} - Ngày tạo:{' '}
                    {formatDateTime(row.created)}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Người duyệt: {getUsernameById(row.processed_by)} - Thời gian
                    duyệt: {formatDateTime(row.processed_at)}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Trạng thái: {getProcessState(row.process_state)} - Trạng
                    thái tin: {getStatus(row.status_id)}
                  </Typography>
                </Stack>
                <Stack>
                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Dịch vụ: {getServices(row.service_id)}
                  </Typography>

                  {row.service_id > 0 && (
                    <Typography
                      variant="subtitle1"
                      color="gray"
                      sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                    >
                      Ngày dịch vụ: Từ {formatDateTime(row.service_start)} đến{' '}
                      {formatDateTime(row.service_end)}
                    </Typography>
                  )}

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Điện thoại liên hệ: {row.phone}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Tên liên hệ: {row.contact_name}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Nhân viên chăm sóc:{' '}
                    {row.manage_by == 0 || row.manage_by == undefined
                      ? 'Không có'
                      : getUsernameById(row.manage_by)}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Thời điểm Up: {row.up_schedule_display}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    color="gray"
                    sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
                  >
                    Lượt xem: {row.total_views}
                  </Typography>
                </Stack>
              </Stack>
            </>
          );
        }
      },
      {
        id: 'function',
        label: 'Thao tác',
        minWidth: 150,
        render: (row, index) => {
          return (
            <>
              <ButtonCellsClassified
                buttons={[
                  <Button
                    color="primary"
                    size="small"
                    variant="contained"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/classifieds/review',
                          hash: stringify({ id: row.id })
                        },
                        null,
                        { shallow: true }
                      );
                    }}
                  >
                    Duyệt tin
                  </Button>,

                  <Button variant="contained" color="primary">
                    <Link href={`${MUABAN_URL}/dang-tin#id=${row.id}`}>
                      <a target="_blank">Sửa tin</a>
                    </Link>
                  </Button>,

                  <Button
                    color="primary"
                    size="small"
                    variant="contained"
                    onClick={handleClickOpen(row.up_schedule_display, row.id)}
                  >
                    Thời điểm up
                  </Button>,

                  <Button
                    color="primary"
                    size="small"
                    variant="contained"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/classifieds/service-history',
                          hash: stringify({ id: row.id, offset: 0, limit: 20 })
                        },
                        null,
                        { shallow: true }
                      );
                    }}
                  >
                    Lịch sử dịch vụ
                  </Button>,

                  <Button variant="contained" color="primary">
                    <Link
                      href={`${MUABAN_URL}/mua-dich-vu#classified_id=${row.id}`}
                    >
                      <a target="_blank">Mua dịch vụ</a>
                    </Link>
                  </Button>,

                  <Button
                    color="primary"
                    size="small"
                    variant="contained"
                    onClick={() =>
                      dispatch(
                        classifiedAction.queueUpdateClassifiedService.request({
                          id: row.id
                        })
                      )
                    }
                  >
                    Cập nhật dịch vụ
                  </Button>
                ]}
              />
            </>
          );
        }
      }
    ];
  }, []);

  const {
    control,
    reset,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      process_state: process_state_type[0].value,
      date_type: dateTypes[0].value,
      source_id: classified_source[0].value,
      start_date: '',
      end_date: '',
      keyword_type: keywordTypes[0].value,
      keyword_type_staff: keywordTypesStaff[0].value,
      keyword: '',
      status_id: status_type[0].value,
      keyword_staff: 0,
      service_id: '',
      city_id: 0,
      category_id: 0,
      key_date: 1
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const [categories_1, setCategories_1] = useState([]);

  const { compactCpanels } = useSelector(state => state.user);
  const { cities } = useSelector(state => state.city);
  const {
    getServices: { serviceItems }
  } = useSelector(state => state.service);

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);

  const {
    getClassifiedsWaitForReview,
    loading,
    defaultLimit,
    getClassifieds,
    refesh,
    queueUpdateClassifiedService
  } = useSelector(state => state.classified);

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);
  const { getByPhone } = useSelector(state => state.user);
  let cityItems = cities || [];

  const defaultRangeDate = {
    error: false,
    keyDate: DATE_RANGE_TYPES.TEN_DAYS,
    beginDate: new Date(tenDaysAgo),
    endDate: new Date()
  };

  useEffect(() => {
    if (refesh == true) {
      const data = getValues();
      fetchClassifieds(data, data.offset, data.limit);
    }
  }, [refesh]);

  useEffect(() => {
    dispatch(categoryAction.getCategoryConfig.request());
    dispatch(serviceAction.getServices.request());
    dispatch(cityAction.getCities.request());
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);

  useEffect(() => {
    if (location.hash) {
      let notFetchData = false;
      let params = parse(location.hash, { parseNumbers: false });
      if (params?.get_user_id !== undefined && params?.get_user_id === 'get') {
        dispatch(userAction.getByPhone.request({ phone: params.keyword }));
        setGetUserId(true);
        params = {
          ...params,
          get_user_id: undefined
        };
        notFetchData = true;
      }
      reset(params);

      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
        if (notFetchData) return;
      } else {
        setRangeDate(defaultRangeDate);
      }

      fetchClassifieds(params, params.offset, params.limit);
    } else if (!isClassifiedWaitForReview) {
      fetchClassifieds();
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    if (getClassifieds.message.content) {
      const { content, type } = getClassifieds.message;
      const onClose = () =>
        dispatch(classifiedAction.clearGetClassifiedMessage());
      toast(content, { type, onClose });
    }
  }, [getClassifieds.message]);

  useEffect(() => {
    if (queueUpdateClassifiedService.message.content) {
      const { content, type } = queueUpdateClassifiedService.message;
      const onClose = () =>
        dispatch(classifiedAction.clearQueueUpdateClassifiedServiceMessage());
      toast(content, { type, onClose });
    }
  }, [queueUpdateClassifiedService.message]);

  useEffect(() => {
    if (getClassifiedsWaitForReview.message.content) {
      const { content, type } = getClassifiedsWaitForReview.message;
      toast(content, { type });
    }
  }, [getClassifiedsWaitForReview.message]);

  useEffect(() => {
    if (getCategoryConfig) {
      if (getCategoryConfig[0]) {
        // Lấy danh sách chuyên mục cấp 1.
        const categoriesItems_1 = [];
        getCategoryConfig[0].childs.forEach(item => {
          categoriesItems_1.push(getCategoryConfig[item]);
        });

        let categoriesItems = categoriesItems_1.filter(
          item => item != undefined
        );

        setCategories_1(categoriesItems);
      }
    }
  }, [getCategoryConfig]);

  useEffect(() => {
    if (rangeDate !== undefined) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const onPageChange = type => {
    const values = getValues();
    if (type == 'page') {
      return v => (
        fetchClassifieds(values, (v - 1) * defaultLimit, defaultLimit),
        setInput({ ...input, offset: (v - 1) * defaultLimit })
      );
    }
    return v => setInput({ ...input, [type]: v });
  };

  const onSubmit = e => {
    e.preventDefault();
    if (!rangeDate.error) {
      handleSubmit(onGetClassifieds)();
    }
  };

  const onGetClassifieds = values => {
    fetchClassifieds(values, 0, defaultLimit);
  };

  const fetchClassifieds = (params, offset, limit) => {
    if (isClassifiedWaitForReview) {
      params.offset = offset;
      params.limit = limit;

      router.push(
        {
          pathname: '/classifieds',
          hash: stringify(params)
        },
        undefined,
        { shallow: true }
      );

      dispatch(classifiedAction.getClassifieds.request(params));
    } else {
      dispatch(
        classifiedAction.getClassifiedsWaitForReview.request({
          offset: offset ?? 0
        })
      );
    }
  };

  const tableItems = isClassifiedWaitForReview
    ? getClassifieds
    : getClassifiedsWaitForReview;

  const [input, setInput] = useState(() => {
    const params = parse(location.hash);
    return {
      ...params,
      offset: +params.offset || 0,
      defaultLimit
    };
  });
  // user id of phone, from location.hash when get_user_id = 1
  const [getUserId, setGetUserId] = useState(false);
  const [userId, setUserId] = useState(undefined);

  useEffect(() => {
    if (userId !== undefined && getUserId === true) {
      setValue('keyword_type', 'userId');
      setValue('keyword', userId);
      setGetUserId(false);
    }
  }, [userId]);

  useEffect(() => {
    if (getByPhone.user) {
      let { keyword } = parse(location.hash, { parseNumbers: false });
      if (getByPhone.user.phone === keyword) {
        setUserId(getByPhone.user.id);
      }
    }
  }, [getByPhone.user]);

  return (
    <>
      {isClassifiedWaitForReview ? (
        <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
          <Typography
            sx={{
              fontWeight: '600',
              color: 'rgb(255, 100, 30);',
              fontSize: 20
            }}
          >
            Tổng tin: {formatOnlyNumber(getClassifieds.total)}
          </Typography>
          <Box fullWidth>
            <form onSubmit={onSubmit}>
              <Stack
                direction="row"
                gap={2}
                style={{ padding: '10px' }}
                flexWrap="wrap"
              >
                <FormControl style={defaultWidth}>
                  <InputLabel id="date_type_label">Loại thời gian</InputLabel>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="date_type_label"
                        label="Loại thời gian"
                        variant="outlined"
                        size={defaultSize}
                      >
                        {dateTypes.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                {rangeDate !== undefined && (
                  <DateFilterForm
                    width={200}
                    gap={2}
                    flexWrap="wrap"
                    direction="row"
                    size={defaultSize}
                    value={rangeDate}
                    onChange={setRangeDate}
                  />
                )}
              </Stack>

              <Stack
                direction="row"
                gap={2}
                spacing={0}
                style={{ padding: '10px' }}
                flexWrap="wrap"
              >
                <FormControl style={defaultWidth}>
                  <InputLabel id="source_id_label">Website</InputLabel>
                  <Controller
                    name="source_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="source_id_label"
                        label="Website"
                        variant="outlined"
                        size={defaultSize}
                        value={field.value || 0}
                      >
                        {classified_source.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="process_state">Trạng thái</InputLabel>
                  <Controller
                    name="process_state"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="process_state"
                        label="Trạng thái"
                        sx={defaultWidth}
                        size={defaultSize}
                        MenuProps={MenuProps}
                        value={field.value || 0}
                      >
                        {process_state_type.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="status_id">Trạng thái tin</InputLabel>
                  <Controller
                    name="status_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="status_id"
                        label="Trạng thái tin"
                        sx={defaultWidth}
                        size={defaultSize}
                        MenuProps={MenuProps}
                        value={field.value || 0}
                      >
                        {status_type.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl style={defaultWidth}>
                  <InputLabel id="service_type_label">Loại dịch vụ</InputLabel>
                  <Controller
                    name="service_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        labelId="service_type_label"
                        label="Loại dịch vụ"
                        variant="outlined"
                        value={value || 0}
                        size={defaultSize}
                        onChange={onChange}
                      >
                        <MenuItem key={0} value={0}>
                          Tất cả
                        </MenuItem>
                        {serviceItems.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Stack>

              <Stack
                direction="row"
                gap={2}
                style={{ padding: '10px' }}
                flexWrap="wrap"
              >
                <Autocomplete
                  id="city_id"
                  name="city_id"
                  options={[...defaultCity, ...cityItems]}
                  defaultValue={{
                    id: 0,
                    code: 0,
                    code_url: '',
                    name: 'Tất cả'
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label="Tỉnh thành"
                      variant="outlined"
                    />
                  )}
                  getOptionLabel={option => option.name}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  style={{ width: 200 }}
                  size={defaultSize}
                  onChange={(_event, newCity) => {
                    if (newCity) {
                      setValue('city_id', newCity.id);
                    }
                  }}
                />

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="category_id">Chuyên mục cấp 1</InputLabel>
                  <Controller
                    name="category_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        id={name}
                        value={value || 0}
                        ref={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        labelId="category_id"
                        label="Chuyên mục cấp 1"
                        variant="outlined"
                        sx={defaultWidth}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        <MenuItem key={0} value={0}>
                          Tất cả
                        </MenuItem>
                        {categories_1.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl style={defaultWidth}>
                  <InputLabel id="keyword_type_staff_label">
                    Loại nhân viên
                  </InputLabel>
                  <Controller
                    name="keyword_type_staff"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="keyword_type_staff_label"
                        label="Loại nhân viên"
                        variant="outlined"
                        size={defaultSize}
                      >
                        {keywordTypesStaff.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Autocomplete
                  id="keyword_staff_id"
                  name="keyword_staff"
                  options={[...defaultCompact, ...compactCpanels]}
                  defaultValue={{ id: 0, user_name: 'Tất cả' }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label="Nhân viên"
                      variant="outlined"
                    />
                  )}
                  getOptionLabel={option => option.user_name}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  style={{ width: 200 }}
                  size={defaultSize}
                  onChange={(_event, newCompactCpanels) => {
                    if (newCompactCpanels) {
                      setValue('keyword_staff', newCompactCpanels.id);
                    }
                  }}
                />
              </Stack>

              <Stack
                direction="row"
                gap={2}
                style={{ padding: '10px' }}
                flexWrap="wrap"
              >
                <FormControl style={defaultWidth}>
                  <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                  <Controller
                    name="keyword_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="keyword_type_label"
                        label="Loại từ khóa"
                        variant="outlined"
                        size={defaultSize}
                      >
                        {keywordTypes.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl sx={{ minWidth: 200 }}>
                  <Controller
                    name="keyword"
                    control={control}
                    render={({ field }) => (
                      <IconTextField
                        {...field}
                        iconEnd={<Search />}
                        label="Số ĐT, Mã tin"
                        variant="outlined"
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </FormControl>
                <Button
                  style={{ width: 150 }}
                  variant="contained"
                  type="Submit"
                  disabled={loading}
                >
                  Tìm kiếm
                </Button>
              </Stack>
            </form>
          </Box>
        </Page>
      ) : (
        <>
          <Page BreadcrumbRender={<BreadCrumb options={WaitForReview_data} />}>
            <Typography
              sx={{
                fontWeight: '600',
                color: 'rgb(255, 100, 30);',
                fontSize: 20
              }}
            >
              Tổng: {getClassifiedsWaitForReview.total}
            </Typography>
          </Page>
        </>
      )}

      <SimpleTable
        columns={columns}
        rows={tableItems.items || []}
        page={1 + Math.floor(input?.offset / defaultLimit)}
        count={Math.ceil(tableItems?.total / defaultLimit)}
        onPageChange={onPageChange('page')}
      />

      <Dialog open={open}>
        <DialogTitle>Thay đổi thời điểm UP</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
            <h5>Thời điểm UP:</h5>
            <FormControl>
              <Select
                id="hour"
                select="true"
                MenuProps={MenuProps}
                sx={defaultSxTime}
                size={defaultSize}
                value={inputTime?.hour || ''}
                onChange={handleChange('hour')}
              >
                {timeData.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <p>:</p>
            <FormControl>
              <Select
                id="minute"
                select="true"
                MenuProps={MenuProps}
                sx={defaultSxTime}
                size={defaultSize}
                value={inputTime?.minute || ''}
                onChange={handleChange('minute')}
              >
                {minsData.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={updateUpSchedule}>Lưu thay đổi</Button>
          <Button onClick={handleClose}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
export default Classified;
