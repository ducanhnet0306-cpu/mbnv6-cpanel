import { useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import {
  paygateTransAction,
  userAction,
  cityAction,
  classifiedAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Title } from 'components/common';
import * as yup from 'yup';
import DataTable from 'components/common/data-table';
import { websites, MSG_TYPES, roles } from 'utils';
import { format } from 'date-fns';
import Truncate from 'components/truncate';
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
import router from 'next/router';
import {
  isDateValid,
  formatDateTime,
  resetTime,
  defaultDateFormat,
  defaultDateMask
} from 'utils/datetimeHelper';
import { DatePicker } from '@mui/lab';
import { toast } from 'react-toastify';

const defaultWidth = { width: 200 };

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

const limitDays = 180;
const getEndDateValid = (start_date, end_date, limit) => {
  let startDate = new Date(start_date);
  let endDate = resetTime(end_date, 23, 59, 59, 999);

  let newEndDate = new Date(startDate.setDate(startDate.getDate() + limitDays));
  newEndDate = resetTime(newEndDate, 23, 59, 59, 999);

  const checkDate =
    (newEndDate.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24);

  if (checkDate.toFixed() < 0) {
    return newEndDate;
  } else {
    return endDate;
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
      .when('start_date', (start_date, field, obj) => {
        if (isDateValid(start_date) && isDateValid(obj.value)) {
          let endDateValid = getEndDateValid(start_date, obj.value, limitDays);
          return field.max(
            endDateValid,
            'Ngày kết thúc không được vượt 180 hơn ngày bắt đầu.(' +
              format(endDateValid, 'dd/MM/yyyy') +
              ')'
          );
        }
      })
  })
  .required();

const service_types = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Chưa thanh toán'
  },
  {
    value: 2,
    label: 'Đã thanh toán'
  },
  {
    value: 3,
    label: 'Lỗi'
  }
];

const dateTypes = [
  {
    value: 'created',
    label: 'Ngày tạo'
  },
  {
    value: 'date_submit',
    label: 'Ngày đăng'
  },
  {
    value: 'date_edit',
    label: 'Ngày sửa'
  }
];

const keywordTypes = [
  {
    value: 'phone',
    label: 'Số điện thoại'
  },
  {
    value: 'code',
    label: 'Mã tin'
  },
  {
    value: 'staff_edit',
    label: 'Nhân viên sửa'
  },
  {
    value: 'staff_approval',
    label: 'Nhân viên duyệt'
  }
];

const ClassifiedApproval = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const curDate = new Date();
  const defaultStartDate = new Date(curDate.setDate(curDate.getDate() - 180));

  // Render.
  const renderContent = cell => {
    const { original } = cell.row;
    const [isShow, setIsShow] = useState(false);

    function handleShow() {
      console.log('eee');
      setIsShow(!isShow);
    }
    return (
      <>
        <Typography variant="h5" color="blue">
          {original.title}
        </Typography>
        <Typography variant="subtitle1">{original.content}</Typography>
        <Typography variant="subtitle1" color="gray">
          Mức lương: {original.price} đ
        </Typography>
        <Typography variant="subtitle1">
          {isShow ? (
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Perferendis, non ipsam! Facere necessitatibus ea vel quidem
              ratione unde suscipit atque amet obcaecati excepturi accusantium
              magnam incidunt quos, error deleniti laboriosam. Lorem, ipsum
              dolor sit amet consectetur adipisicing elit. Perferendis, non
              ipsam! Facere necessitatibus ea vel quidem ratione unde suscipit
              atque amet obcaecati excepturi accusantium magnam incidunt quos,
              error deleniti laboriosam. Lorem, ipsum dolor sit amet consectetur
              adipisicing elit. Perferendis, non ipsam! Facere necessitatibus ea
              vel quidem ratione unde suscipit atque amet obcaecati excepturi
              accusantium magnam incidunt quos, error deleniti laboriosam.
            </p>
          ) : (
            <Truncate line="3">
              <p>
                Lorem, ipsum dolor sit amet consectetur adipisicing elit.
                Perferendis, non ipsam! Facere necessitatibus ea vel quidem
                ratione unde suscipit atque amet obcaecati excepturi accusantium
                magnam incidunt quos, error deleniti laboriosam. Lorem, ipsum
                dolor sit amet consectetur adipisicing elit. Perferendis, non
                ipsam! Facere necessitatibus ea vel quidem ratione unde suscipit
                atque amet obcaecati excepturi accusantium magnam incidunt quos,
                error deleniti laboriosam. Lorem, ipsum dolor sit amet
                consectetur adipisicing elit. Perferendis, non ipsam! Facere
                necessitatibus ea vel quidem ratione unde suscipit atque amet
                obcaecati excepturi accusantium magnam incidunt quos, error
                deleniti laboriosam.
              </p>
            </Truncate>
          )}
          <Button color="primary" type="submit" onClick={handleShow}>
            {isShow ? 'Thu gọn' : 'Xem thêm  '}
          </Button>
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Chuyên mục: {original.cate}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Khu vực: {original.address}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Người duyệt: {original.user_approve}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Người sửa: {original.user_edit}
        </Typography>
      </>
    );
  };

  const renderInformation = cell => {
    const { original } = cell.row;
    return (
      <>
        <Typography variant="subtitle1">
          Ngày gửi đăng: {original.date_post}
        </Typography>
        <Typography variant="subtitle1">..............</Typography>
        <Typography variant="subtitle1" color="gray">
          Mã tin: {original.code}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Nguồn đăng: {original.website}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Thời điểm Up: {original.UP_time}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Lượt xem: {original.view}
        </Typography>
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
        width: 150,
        Cell: cell => renderContent(cell)
      },
      {
        Header: 'Thông tin',
        width: 70,
        Cell: cell => renderInformation(cell)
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
      date_type: dateTypes[0].value,
      site_id: websites[0].value,
      start_date: defaultStartDate,
      end_date: new Date(),
      keyword: keywordTypes[0].value,
      manage_by: 0,
      serviceTypes: 0,
      city_id: 0
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { cpanel } = useSelector(state => state.user);
  const { cities } = useSelector(state => state.city);
  const {
    getClassifiedApproval: { classifiedApproval, page, pageCount },
    loading,
    defaultLimit
  } = useSelector(state => state.classified);

  let cityItems = cities || [];

  console.log('classifiedApproval', classifiedApproval);

  const getCpanels = () => {
    let params = {
      keyword_type: 'Tên đăng nhập',
      keyword: '',
      status: 'Hiệu lực',
      role_id: roles.cpanels
    };

    dispatch(userAction.getCpanels.request(params));
  };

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

  const onPageChange = (e, page) => {
    const values = getValues();
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchPaygateTrans(values, offset, defaultLimit);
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

  // useEffect(() => {
  //     if (
  //         message !== null &&
  //         (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
  //     ) {
  //         let { type, content } = message;

  //         toast(content, {
  //             type
  //         });
  //         dispatch(paygateTransAction.paygateTranscleanMessage());
  //     }
  // }, [message]);

  // useEffect(() => {
  //     if (refesh) {
  //         const values = getValues();
  //         fetchPaygateTrans(values, values.offset, values.limit);
  //     }
  // }, [refesh]);

  const fetchClassifieds = (params, offset, limit) => {
    console.log('params', params);
    params.offset = offset;
    params.limit = limit;

    const { start_date, end_date } = params;
    if (start_date !== null && end_date !== null) {
      // Ngày bắt đầu cần có time là '00:00:00'.
      params.start_date = resetTime(start_date, 0, 0, 0).toISOString();
      // Ngày kết thúc cần có time là '23:59:59'.
      params.end_date = resetTime(end_date, 23, 59, 59, 999).toISOString();
    }
    router.push(
      {
        pathname: '/classifieds/wait-for-approval',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(classifiedAction.getClassifiedApproval.request(params));
  };
  return (
    <Box m={4}>
      <Title name="Danh sách giao dịch" />
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Paper sx={{ padding: 2 }}>
        <form onSubmit={onSubmit}>
          <Stack direction="row" spacing={2} style={{ padding: '10px' }}>
            <FormControl style={defaultWidth}>
              <InputLabel id="site_id_label">Website</InputLabel>
              <Controller
                name="site_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="site_id_label"
                    label="Website"
                    variant="outlined"
                  >
                    {websites.map(option => (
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
                    x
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
                name="serviceTypes"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="service_type_label"
                    label="Loại dịch vụ"
                    variant="outlined"
                  >
                    {service_types.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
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
            <FormControl style={defaultWidth}>
              <InputLabel id="manage_by_label">Nhân viên chăm sóc</InputLabel>
              <Controller
                name="manage_by"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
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
              <InputLabel id="keyword_label">Loại từ khóa</InputLabel>
              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="keyword_label"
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
      <DataTable
        columns={columns}
        items={classifiedApproval}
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
export default ClassifiedApproval;
