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
import * as yup from 'yup';
import { classified_source } from 'utils';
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
  DialogActions
} from '@mui/material';
import { toast } from 'react-toastify';
import { DateFilterForm } from 'components/common/date-filter';
import { resetTime } from 'utils';
import { formatISO } from 'date-fns';

const defaultWidth = { width: 200 };
const defaultSx = { width: 200 };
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

const timeData = [
  {
    value: '00',
    label: '00'
  },
  {
    value: '01',
    label: '01'
  },
  {
    value: '03',
    label: '03'
  },
  {
    value: '04',
    label: '04'
  },
  {
    value: '05',
    label: '05'
  },
  {
    value: '06',
    label: '06'
  },
  {
    value: '07',
    label: '07'
  },
  {
    value: '08',
    label: '08'
  },
  {
    value: '09',
    label: '09'
  },
  {
    value: '10',
    label: '10'
  },
  {
    value: '11',
    label: '11'
  },
  {
    value: '12',
    label: '12'
  },
  {
    value: '13',
    label: '13'
  },
  {
    value: '14',
    label: '14'
  },
  {
    value: '15',
    label: '15'
  },
  {
    value: '16',
    label: '16'
  },
  {
    value: '17',
    label: '17'
  },
  {
    value: '18',
    label: '18'
  },
  {
    value: '19',
    label: '19'
  },
  {
    value: '20',
    label: '20'
  },
  {
    value: '21',
    label: '21'
  },
  {
    value: '22',
    label: '22'
  },
  {
    value: '23',
    label: '23'
  }
];

const minsData = [
  {
    value: '00',
    label: '00'
  },
  {
    value: '01',
    label: '01'
  },
  {
    value: '03',
    label: '03'
  },
  {
    value: '04',
    label: '04'
  },
  {
    value: '05',
    label: '05'
  },
  {
    value: '06',
    label: '06'
  },
  {
    value: '07',
    label: '07'
  },
  {
    value: '08',
    label: '08'
  },
  {
    value: '09',
    label: '09'
  },
  {
    value: '10',
    label: '10'
  },
  {
    value: '11',
    label: '11'
  },
  {
    value: '12',
    label: '12'
  },
  {
    value: '13',
    label: '13'
  },
  {
    value: '14',
    label: '14'
  },
  {
    value: '15',
    label: '15'
  },
  {
    value: '16',
    label: '16'
  },
  {
    value: '17',
    label: '17'
  },
  {
    value: '18',
    label: '18'
  },
  {
    value: '19',
    label: '19'
  },
  {
    value: '20',
    label: '20'
  },
  {
    value: '21',
    label: '21'
  },
  {
    value: '22',
    label: '22'
  },
  {
    value: '23',
    label: '23'
  },
  {
    value: '24',
    label: '24'
  },
  {
    value: '25',
    label: '25'
  },
  {
    value: '26',
    label: '26'
  },
  {
    value: '27',
    label: '27'
  },
  {
    value: '28',
    label: '28'
  },
  {
    value: '29',
    label: '29'
  },
  {
    value: '30',
    label: '30'
  },
  {
    value: '31',
    label: '31'
  },
  {
    value: '32',
    label: '32'
  },
  {
    value: '33',
    label: '33'
  },
  {
    value: '34',
    label: '34'
  },
  {
    value: '35',
    label: '35'
  },
  {
    value: '36',
    label: '36'
  },
  {
    value: '37',
    label: '37'
  },
  {
    value: '38',
    label: '38'
  },
  {
    value: '39',
    label: '39'
  },
  {
    value: '40',
    label: '40'
  },
  {
    value: '41',
    label: '41'
  },
  {
    value: '42',
    label: '42'
  },
  {
    value: '43',
    label: '43'
  },
  {
    value: '44',
    label: '44'
  },
  {
    value: '45',
    label: '45'
  },
  {
    value: '46',
    label: '46'
  },
  {
    value: '47',
    label: '47'
  },
  {
    value: '48',
    label: '48'
  },
  {
    value: '49',
    label: '49'
  },
  {
    value: '50',
    label: '50'
  },
  {
    value: '51',
    label: '51'
  },
  {
    value: '52',
    label: '52'
  },
  {
    value: '53',
    label: '53'
  },
  {
    value: '54',
    label: '54'
  },
  {
    value: '55',
    label: '55'
  },
  {
    value: '56',
    label: '56'
  },
  {
    value: '57',
    label: '57'
  },
  {
    value: '58',
    label: '58'
  },
  {
    value: '59',
    label: '59'
  }
];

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
    label: 'Số điện thoại'
  },
  {
    value: 'classifiedsid',
    label: 'Mã tin'
  }
];

const process_state_type = [
  { label: 'Tất cả trạng thái', value: 0 },
  { label: 'Chờ duyệt', value: 1 },
  { label: 'Được đăng', value: 2 },
  { label: 'Không đăng', value: 3 },
  { label: 'Đã xóa', value: 4 }
];

const Classified = ({ isClassifiedApproval }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const curDate = new Date();
  const defaultStartDate = new Date(curDate.setDate(curDate.getDate() - 180));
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
    resetTime(new Date(), inputTime.hour, inputTime.minute, 0, 0);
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

  const [rangeDate, setRangeDate] = useState({
    error: false,
    keyDate: 1,
    beginDate: new Date(),
    endDate: new Date()
  });

  // Render.
  const renderContent = cell => {
    const { original } = cell.row;
    const [isShow, setIsShow] = useState(false);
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
          Chuyên mục: {original.category_name}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Khu vực: {original.location}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Người duyệt: {original.processed_by}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Người sửa: {original.updated_by}
        </Typography>
      </>
    );
  };

  const renderInformation = cell => {
    const { original } = cell.row;
    return (
      <>
        <Typography variant="subtitle1">
          Ngày gửi đăng: {original.created_display}
        </Typography>
        <Typography variant="subtitle1">..............</Typography>
        <Typography variant="subtitle1" color="gray">
          Mã tin: {original.id}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Nguồn đăng: {original.source_name}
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
        <Stack direction="row" spacing={2}>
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
          </Button>
          <Button
            color="primary"
            size="small"
            variant="contained"
            onClick={handleClickOpen(up_schedule_display, id)}
          >
            Thởi gian up
          </Button>
          <Button
            color="secondary"
            size="small"
            variant="contained"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/classifieds/service_history',
                  hash: stringify({ id: id, offset: 0, limit: 20 })
                },
                null,
                { shallow: true }
              );
            }}
          >
            Lịch sử dịch vụ
          </Button>
        </Stack>
      </>
    );
  };

  const columns = useMemo(
    () => [
      {
        Header: '#',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 50
      },
      {
        Header: 'Nội Dung',
        width: 300,
        Cell: cell => renderContent(cell)
      },
      {
        Header: 'Thông tin',
        width: 150,
        Cell: cell => renderInformation(cell)
      },
      {
        id: 'actions',
        Header: 'Thao tác',
        width: 50,
        Cell: cell => renderActions(cell)
      }
    ],
    []
  );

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
      keyword_type: '',
      keyword: '',
      manage_by: 0,
      processed_by: 0,
      updated_by: 0,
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
    getClassifiedsWaitForReview,
    loading,
    defaultLimit,
    getClassifieds,
    refesh
  } = useSelector(state => state.classified);

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);

  let cityItems = cities || [];

  useEffect(() => {
    if (refesh == true) {
      const data = getValues();
      fetchClassifieds(data, data.offset, data.limit);
      console.log('test');
    }
  }, [refesh]);

  useEffect(() => {
    dispatch(categoryAction.getCategoryConfig.request());
    dispatch(serviceAction.getServices.request());
    dispatch(cityAction.getCities.request());
  }, []);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      reset(params);
      fetchClassifieds(params, params.offset, params.limit);
    } else if (!isClassifiedApproval) {
      fetchClassifieds();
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
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
    setValue('key_date', rangeDate.keyDate);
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
    if (isClassifiedApproval) {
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
      dispatch(classifiedAction.getClassifiedsWaitForReview.request());
    }
  };

  const tableItems = isClassifiedApproval
    ? getClassifieds
    : getClassifiedsWaitForReview;

  return (
    <Box m={4}>
      {isClassifiedApproval ? (
        <Title name="Quản lý tin" />
      ) : (
        <Title name="Tin chờ duyệt" />
      )}
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      {isClassifiedApproval && (
        <Paper sx={{ padding: 2 }}>
          <form onSubmit={onSubmit}>
            <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
              {isClassifiedApproval && (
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
                        MenuProps={MenuProps}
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
              )}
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

              <DateFilterForm
                width={200}
                spacing={2}
                direction="row"
                value={rangeDate}
                onChange={setRangeDate}
              />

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
              <FormControl style={defaultWidth}>
                <InputLabel id="city_id_label">Tỉnh thành</InputLabel>
                <Controller
                  name="city_id"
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
                      labelId="city_id_label"
                      label="Tỉnh thành"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
                      <MenuItem key={0} value={0}>
                        Tất cả
                      </MenuItem>
                      {cityItems.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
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
                <InputLabel id="manage_by_label">Nhân viên chăm sóc</InputLabel>
                <Controller
                  name="manage_by"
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
                      labelId="manage_by_label"
                      label="Nhân viên chăm sóc"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
                      <MenuItem key={0} value={0}>
                        Tất cả
                      </MenuItem>
                      {compactCpanels.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.user_name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
              <FormControl style={defaultWidth}>
                <InputLabel id="processed_by_label">Nhân viên duyệt</InputLabel>
                <Controller
                  name="processed_by"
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
                      labelId="processed_by_label"
                      label="Nhân viên duyệt"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
                      <MenuItem key={0} value={0}>
                        Tất cả
                      </MenuItem>
                      {compactCpanels.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.user_name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
              <FormControl style={defaultWidth}>
                <InputLabel id="updated_by_label">Nhân viên sửa</InputLabel>
                <Controller
                  name="updated_by"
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
                      labelId="updated_by_label"
                      label="Nhân viên sửa"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
                      <MenuItem key={0} value={0}>
                        Tất cả
                      </MenuItem>
                      {compactCpanels.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.user_name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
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
                      label="Số ĐT, Mã tin, Nhân viên sửa, Nhân viên chăm duyệt"
                      variant="outlined"
                      sx={defaultSx}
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
        mode={isClassifiedApproval ? 'normal' : 'none'}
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
            <h5>Thởi điểm UP:</h5>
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
