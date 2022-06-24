import { useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import {
  cityAction,
  classifiedAction,
  categoryAction,
  serviceAction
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
  Backdrop,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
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

  // Render.
  const renderContent = cell => {
    const { original } = cell.row;
    const [isShow, setIsShow] = useState(false);
    const getUsernameById = useGetUsernameById();

    function handleShow() {
      setIsShow(!isShow);
    }
    return (
      <>
        <Typography variant="h5" color="blue">
          {original.title}
        </Typography>
        <Typography variant="subtitle1">{original.content}</Typography>
        <Typography variant="subtitle1" color="gray">
          Giá: {original.price_display}
        </Typography>
        <Typography variant="subtitle1">
          {isShow ? (
            <p>{original.body}</p>
          ) : (
            <Truncate line="3">
              <p>{original.body}</p>
            </Truncate>
          )}
          <Button color="primary" type="submit" onClick={handleShow}>
            {isShow ? 'Thu gọn' : 'Xem thêm  '}
          </Button>
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Chuyên mục: {original.category_name} - Khu vực:{' '}
          {citiesConfigs !== undefined && citiesConfigs !== null && (
            <>
              {citiesConfigs[`${original.city_id}`].name}
              {original.city_id > 0
                ? ' - ' + citiesConfigs[`${original.district_id}`].name
                : ''}
            </>
          )}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Người sửa: {getUsernameById(original.updated_by)} - Thời gian sửa:{' '}
          {formatDateTime(original.updated)}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Người tạo: {getUsernameById(original.created_by)} - Ngày tạo:{' '}
          {formatDateTime(original.created)}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Người duyệt: {getUsernameById(original.processed_by)} - Thời gian
          duyệt: {formatDateTime(original.processed_at)}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Trạng thái: {getProcessState(original.process_state)} - Trạng thái
          tin: {getStatus(original.status_id)}
        </Typography>
      </>
    );
  };

  const renderInformation = cell => {
    const { original } = cell.row;
    const getUsernameById = useGetUsernameById();

    console.log('original', original);
    return (
      <>
        <Typography variant="subtitle1" color="gray">
          Ngày hiển thị: {formatDateTime(original.publish_at)}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Mã tin: {original.id}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Dịch vụ: {getServices(original.service_id)}
        </Typography>

        {original.service_id > 0 && (
          <Typography variant="subtitle1" color="gray">
            Ngày dịch vụ: Từ {formatDateTime(original.service_start)} đến{' '}
            {formatDateTime(original.service_end)}
          </Typography>
        )}

        <Typography variant="subtitle1" color="gray">
          Điện thoại liên hệ: {original.phone}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Tên liên hệ: {original.contact_name}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Nhân viên chăm sóc:{' '}
          {original.manage_by == 0 || original.manage_by == undefined
            ? 'Không có'
            : getUsernameById(original.manage_by)}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Thời điểm Up: {original.up_schedule_display}
        </Typography>

        <Typography variant="subtitle1" color="gray">
          Lượt xem: {original.total_views}
        </Typography>
      </>
    );
  };

  const renderActions = cell => {
    const { id, up_schedule_display } = cell.row.original;

    return (
      <>
        <ButtonCellsClassified
          buttons={[
            <Button
              color="warning"
              size="small"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/classifieds/review',
                    hash: stringify({ id: id })
                  },
                  null,
                  { shallow: true }
                );
              }}
            >
              Duyệt tin
            </Button>,

            <Button variant="contained" color="success">
              <Link href={`${MUABAN_URL}/dang-tin#id=${id}`}>
                <a target="_blank">Sửa tin</a>
              </Link>
            </Button>,

            <Button
              color="primary"
              size="small"
              variant="contained"
              onClick={handleClickOpen(up_schedule_display, id)}
            >
              Thời điểm up
            </Button>,

            <Button
              color="secondary"
              size="small"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/classifieds/service-history',
                    hash: stringify({ id: id, offset: 0, limit: 20 })
                  },
                  null,
                  { shallow: true }
                );
              }}
            >
              Lịch sử dịch vụ
            </Button>,

            <Button variant="contained" color="info">
              <Link href={`${MUABAN_URL}/mua-dich-vu#classified_id=${id}`}>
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
                    id: id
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
  };

  const columns = [
    {
      Header: '#',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 50
    },
    {
      Header: 'Nội Dung',
      width: 750,
      Cell: cell => renderContent(cell)
    },
    {
      Header: 'Thông tin',
      width: 300,
      Cell: cell => renderInformation(cell)
    },
    {
      id: 'actions',
      Header: 'Thao tác',
      width: 10,
      Cell: cell => renderActions(cell)
    }
  ];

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
      const params = parse(location.hash, { parseNumbers: false });
      reset(params);

      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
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

  const onPageChange = (e, page) => {
    const values = getValues();
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchClassifieds(values, offset, defaultLimit);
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

  return (
    <Box m={4}>
      {isClassifiedWaitForReview ? (
        <Stack direction="row" spacing={2}>
          <Title name="Quản lý tin" />
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 'bold', m: 1 }}
            style={{ padding: '15px' }}
          >
            Tổng: {formatOnlyNumber(getClassifieds.total)}
          </Typography>
        </Stack>
      ) : (
        <>
          <Title name="Tin chờ duyệt" />
          <Typography variant="subtitle1">
            Tổng: {getClassifiedsWaitForReview.total}
          </Typography>
        </>
      )}
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      {isClassifiedWaitForReview && (
        <Paper sx={{ padding: 2 }}>
          <form onSubmit={onSubmit}>
            <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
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
                  spacing={2}
                  direction="row"
                  size={defaultSize}
                  value={rangeDate}
                  onChange={setRangeDate}
                />
              )}
            </Stack>

            <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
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

            <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
              <Autocomplete
                id="city_id"
                name="city_id"
                options={[...defaultCity, ...cityItems]}
                defaultValue={{ id: 0, code: 0, code_url: '', name: 'Tất cả' }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label="Tỉnh thành"
                    variant="outlined"
                  />
                )}
                getOptionLabel={option => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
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
                  <TextField {...params} label="Nhân viên" variant="outlined" />
                )}
                getOptionLabel={option => option.user_name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                style={{ width: 200 }}
                size={defaultSize}
                onChange={(_event, newCompactCpanels) => {
                  if (newCompactCpanels) {
                    setValue('keyword_staff', newCompactCpanels.id);
                  }
                }}
              />
            </Stack>

            <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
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
                    <TextField
                      {...field}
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
        </Paper>
      )}

      <DataTable
        columns={columns}
        limit={defaultLimit}
        stickyHeader
        mode="normal"
        onChange={onPageChange}
        items={tableItems.items || []}
        page={tableItems.page}
        pageCount={tableItems.pageCount}
        hiddenColumns={['id', 'is_error', 'is_paid']}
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
    </Box>
  );
};
export default Classified;
