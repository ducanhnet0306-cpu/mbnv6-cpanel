import { useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import {
  userAction,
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
import {
  classified_source,
  roles,
  isDateValid,
  resetTime,
  defaultDateFormat,
  defaultDateMask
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
  Typography
} from '@mui/material';
import { DatePicker } from '@mui/lab';
import { toast } from 'react-toastify';

const defaultWidth = { width: 200 };
const defaultSx = { width: 200 };

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup
      .date()
      .nullable()
      .typeError('Ngày bắt đầu không hợp lệ')
      .max(
        yup.ref('end_date'),
        'Ngày bắt đầu không được lớn hơn ngày kết thúc'
      ),
    end_date: yup
      .date()
      .nullable()
      .typeError('Ngày kết thúc không hợp lệ')
      .min(
        yup.ref('start_date'),
        'Ngày kết thúc không được nhỏ hơn ngày bắt đầu'
      )
  })
  .required();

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
    value: 'classifiedsId',
    label: 'Mã tin'
  },
  {
    value: 'updatedBy',
    label: 'Nhân viên sửa'
  },
  {
    value: 'processedBy',
    label: 'Nhân viên duyệt'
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
          Thời điểm Up: {original.up_schedule}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Lượt xem: {original.total_views}
        </Typography>
      </>
    );
  };

  const renderActions = cell => {
    const { id } = cell.row.original;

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
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      process_state: process_state_type[0].value,
      date_type: dateTypes[0].value,
      source_id: classified_source[0].value,
      start_date: defaultStartDate,
      end_date: new Date(),
      keyword_type: '',
      keyword: '',
      manage_by: 0,
      service_id: '',
      city_id: 0,
      category_id: 0
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const [categories_1, setCategories_1] = useState([]);

  const { cpanel } = useSelector(state => state.user);
  const { cities } = useSelector(state => state.city);
  const {
    getServices: { serviceItems }
  } = useSelector(state => state.service);

  const {
    getClassifiedsWaitForReview: { classifiedsWaitForReviewItems },
    loading,
    defaultLimit,
    getClassifieds: {
      classifiedItems,
      page,
      pageCount,
      message: getClassifiedMessage
    }
  } = useSelector(state => state.classified);

  // const getClassifiedsWaitForReview = () => {
  //   dispatch(
  //     classifiedAction.getClassifiedsWaitForReview.request({ offset: 0 })
  //   );
  // };

  useEffect(() => {
    if (!isClassifiedApproval) {
      fetchClassifieds({ offset: 0, limit: 0 }, 0, 20);
    }
  }, []);

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);

  let cityItems = cities || [];

  const getCpanels = () => {
    let params = {
      keyword_type: 'Tên đăng nhập',
      keyword: '',
      status: 'Tất cả',
      role_id: roles.cpanels
    };

    dispatch(userAction.getCpanels.request(params));
  };

  useEffect(() => {
    dispatch(categoryAction.getCategoryConfig.request());
    dispatch(serviceAction.getServices.request());
  }, []);

  useEffect(() => {
    getCpanels();
    dispatch(cityAction.getCities.request());
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      if (params.start_date) {
        params.start_date = new Date(params.start_date);
      }
      if (params.end_date) {
        params.end_date = new Date(params.end_date);
      }
      reset(params);
      fetchClassifieds(params, params.offset, params.limit);
    }
  }, []);

  useEffect(() => {
    if (getClassifiedMessage.content) {
      const { content, type } = getClassifiedMessage;
      const onClose = () =>
        dispatch(classifiedAction.clearGetClassifiedMessage());
      toast(content, { type, onClose });
    }
  }, [getClassifiedMessage]);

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

  const onPageChange = (e, page) => {
    const values = getValues();
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchClassifieds(values, offset, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();

    const [startDate, endDate] = getValues(['start_date', 'end_date']);
    if (startDate !== null || endDate !== null) {
      if (startDate === null || !isDateValid(startDate)) {
        setValue('start_date', new Date());
      } else if (endDate === null || !isDateValid(endDate)) {
        setValue('end_date', new Date());
      }
    }
    handleSubmit(onGetClassifieds)();
  };

  const onGetClassifieds = values => {
    fetchClassifieds(values, 0, defaultLimit);
  };

  const fetchClassifieds = (params, offset, limit) => {
    params.offset = offset;
    params.limit = limit;

    if (isClassifiedApproval) {
      const { start_date, end_date } = params;
      if (start_date !== null && end_date !== null) {
        // Ngày bắt đầu cần có time là '00:00:00'.
        params.start_date = resetTime(start_date, 0, 0, 0).toISOString();
        // Ngày kết thúc cần có time là '23:59:59'.
        params.end_date = resetTime(end_date, 23, 59, 59, 999).toISOString();
      }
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
      router.push(
        {
          pathname: '/classifieds/wait-for-review',
          hash: stringify(params)
        },
        undefined,
        { shallow: true }
      );
      dispatch(classifiedAction.getClassifiedsWaitForReview.request(params));
    }
  };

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
              <Controller
                name="start_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày bắt đầu"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={watch('end_date') || new Date()}
                    onChange={date => {
                      if (date !== null && isDateValid(date)) {
                        const endDate = getValues('end_date');
                        if (endDate === null) {
                          setValue('end_date', new Date());
                        }
                      }
                      field.onChange(date);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        style={defaultWidth}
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
                    maxDate={new Date()}
                    onChange={date => {
                      if (date !== null && isDateValid(date)) {
                        const startDate = getValues('start_date');
                        if (startDate === null) {
                          setValue('start_date', new Date());
                        }
                      }
                      field.onChange(date);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        style={defaultWidth}
                        error={!!errors.end_date}
                        helperText={errors.end_date?.message}
                      />
                    )}
                  />
                )}
              />
              <FormControl style={defaultWidth}>
                <InputLabel id="service_type_label">Loại dịch vụ</InputLabel>
                <Controller
                  name="service_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="service_type_label"
                      label="Loại dịch vụ"
                      variant="outlined"
                    >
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
                      value={value || ''}
                      ref={ref}
                      onBlur={onBlur}
                      onChange={onChange}
                      labelId="city_id_label"
                      label="Tỉnh thành"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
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
                      value={value || ''}
                      ref={ref}
                      onBlur={onBlur}
                      onChange={onChange}
                      labelId="category_id"
                      label="Chuyên mục cấp 1"
                      variant="outlined"
                      sx={defaultWidth}
                      MenuProps={MenuProps}
                    >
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
                      value={value || ''}
                      ref={ref}
                      onBlur={onBlur}
                      onChange={onChange}
                      labelId="manage_by_label"
                      label="Nhân viên chăm sóc"
                      variant="outlined"
                      MenuProps={MenuProps}
                    >
                      {cpanel.cpanels.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.full_name}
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
        items={
          isClassifiedApproval ? classifiedItems : classifiedsWaitForReviewItems
        }
        limit={defaultLimit}
        stickyHeader
        mode="normal"
        onChange={onPageChange}
        page={page}
        pageCount={pageCount}
        hiddenColumns={['id', 'is_error', 'is_paid']}
      />
    </Box>
  );
};
export default Classified;
