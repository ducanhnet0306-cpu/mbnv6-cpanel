import {
  Stack,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography
} from '@mui/material';
import { Fragment, memo, useEffect, useMemo, useState } from 'react';
import { MainContent } from 'components/layout/common';
import { Title } from 'components/common';
import DataTable from 'components/common/data-table';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from '@mui/lab';
import { useDispatch, useSelector } from 'react-redux';
import { cityAction } from 'redux/actions';
import {
  isDateValid,
  defaultDateMask,
  defaultDateFormat
} from 'utils/datetimeHelper';
import { classifiedAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';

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

const defaultSize = 'small';

const defaultLimit = 20;
const defaultPage = 0;

const active = [
  { label: 'Tất cả trạng thái', value: 0 },
  { label: 'Chờ duyệt', value: 1 },
  { label: 'Được đăng', value: 2 },
  { label: 'Không đăng', value: 3 },
  { label: 'Đã xóa', value: 4 }
];

const website = [
  { label: 'Muaban.net', value: 0 },
  { label: 'Mogi.vn', value: 1 }
];

const cate = [{ label: 'Chuyên mục cấp 1', value: 0 }];

const typeService = [
  { label: 'Vip 3', value: 0 },
  { label: 'Vip 2', value: 1 },
  { label: 'Vip 1', value: 2 }
];

const staffcare = [
  { label: 'Chưa có nhân viên chăm sóc', value: 0 },
  { label: 'abc', value: 1 }
];

const code = [
  { label: 'Mã tin', value: 0 },
  { label: 'Số hợp đồng', value: 1 }
];

const staffedit = [
  { label: 'Chưa có nhân viên chăm sóc', value: 0 },
  { label: 'abc', value: 1 }
];

const staffapprove = [
  { label: 'Chưa có nhân viên chăm sóc', value: 0 },
  { label: 'abc', value: 1 }
];

const Classifieds = () => {
  const {
    control,
    watch,
    getValues,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      is_active: active[0].value,
      website: website[0].value,
      cate: cate[0].value,
      typeService: typeService[0].value,
      staffcare: typeService[0].value,
      code: code[0].value,
      staffedit: staffedit[0].values,
      staffapprove: staffapprove[0].values,
      start_date: null,
      date_post: null,
      date_edit: null
    },
    mode: 'onBlur'
  });
  const [curPage, setCurPage] = useState(defaultPage);

  const fetchUsers = params => {
    router.push(
      {
        pathname: '/classifieds',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );

    dispatch(classifiedAction.getClassifieds.request(params));
  };

  const onFilterUsers = values => {
    fetchUsers(values, 0, defaultLimit);
    setCurPage(0);
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    handleSubmit(onFilterUsers)();
  };

  const dispatch = useDispatch();

  const { items, loading } = useSelector(state => state.classified);

  const [value, setValue] = useState(new Date());

  const router = useRouter();

  const { results } = useSelector(state => state.city);

  useEffect(() => {
    getCities();
  }, []);

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  // Render.
  const renderContent = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="h5" color="blue">
          {original.title}
        </Typography>
        <Typography variant="subtitle1">{original.content}</Typography>
        <Typography variant="subtitle1" color="gray">
          Mức lương: {original.price} đ
        </Typography>
        <Typography variant="subtitle1">
          ..............................................................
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
      </Fragment>
    );
  };

  const renderInformation = cell => {
    const { original } = cell.row;

    return (
      <Fragment>
        <Typography variant="subtitle1">
          Ngày gửi đăng: {original.date_post}
        </Typography>
        <Typography variant="subtitle1">..............</Typography>
        <Typography variant="subtitle1" color="gray">
          Mã tin: {original.code}
        </Typography>
        <Typography variant="subtitle1" color="gray">
          Tình trạng: {original.active ? 'Được đăng' : 'Chưa đăng'}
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
      </Fragment>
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

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title name="Quản lí tin" url={{ pathname: '/classifieds' }} />
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack direction="row" spacing={3}>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel id="is_active">Trạng thái</InputLabel>
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="is_active"
                      label="Trạng thái"
                      sx={defaultSx}
                      size={defaultSize}
                      MenuProps={MenuProps}
                    >
                      {active.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={{ m: 1, minWidth: 200 }}>
                <InputLabel id="website">Nguồn đăng</InputLabel>
                <Controller
                  name="website"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="website"
                      label="Nguồn đăng"
                      sx={defaultSx}
                      size={defaultSize}
                      MenuProps={MenuProps}
                    >
                      {website.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel id="cities">Tỉnh Thành</InputLabel>
                <Controller
                  name="cities"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="cities"
                      label="Tỉnh Thành"
                      sx={defaultSx}
                      size={defaultSize}
                      MenuProps={MenuProps}
                    >
                      {results.map(item => (
                        <MenuItem key={item.id} value={item.name}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel id="cate">Chuyên mục</InputLabel>
                <Controller
                  name="cate"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="cate"
                      label="Chuyên mục"
                      sx={defaultSx}
                      size={defaultSize}
                      MenuProps={MenuProps}
                    >
                      {cate.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel id="typeService">Loại dịch vục</InputLabel>
                <Controller
                  name="typeService"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="typeService"
                      label="Loại dịch vụ"
                      sx={defaultSx}
                      size={defaultSize}
                      MenuProps={MenuProps}
                    >
                      {typeService.map(item => (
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
                    label="Ngày tạo"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={watch('start_date') || new Date()}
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
                        size={defaultSize}
                        sx={defaultSx}
                        error={!!errors.start_date}
                        helperText={errors.start_date?.message}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name="date-post"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày đăng"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={watch('date_post') || new Date()}
                    onChange={date => {
                      if (date !== null && isDateValid(date)) {
                        const postDate = getValues('date_post');
                        if (postDate === null) {
                          setValue('date_post', new Date());
                        }
                      }
                      field.onChange(date);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={defaultSize}
                        sx={defaultSx}
                        error={!!errors.start_date}
                        helperText={errors.start_date?.message}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name="date-edit"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày sửa"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={watch('date_edit') || new Date()}
                    onChange={date => {
                      if (date !== null && isDateValid(date)) {
                        const editDate = getValues('date_edit');
                        if (editDate === null) {
                          setValue('date_edit', new Date());
                        }
                      }
                      field.onChange(date);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={defaultSize}
                        sx={defaultSx}
                        error={!!errors.start_date}
                        helperText={errors.start_date?.message}
                      />
                    )}
                  />
                )}
              />
            </Stack>

            <div style={{ paddingTop: 15 }}>
              <Stack direction="row" spacing={3}>
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="staffcare">Nhân viên chăm sóc</InputLabel>
                  <Controller
                    name="staffcare"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="staffcare"
                        label="Nhân viên chăm sóc"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {staffcare.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={defaultSx}
                      label="Số điện thoại"
                      size={defaultSize}
                    />
                  )}
                />

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="code">Mã tin</InputLabel>
                  <Controller
                    name="code"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="code"
                        label="Mã tin"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {code.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="staff-edit">Nhân viên sửa</InputLabel>
                  <Controller
                    name="staff-edit"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="staff-edit"
                        label="Nhân viên sửa"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {staffedit.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="staff-approve">Nhân viên duyệt</InputLabel>
                  <Controller
                    name="staff-approve"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="staff-approve"
                        label="Nhân viên duyệt"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {staffapprove.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Button variant="contained" type="submit">
                  Hiển thị
                </Button>
              </Stack>
            </div>

            <DataTable
              stickyHeader
              mode="normal"
              loading={loading}
              columns={columns}
              onChange={() => 0}
              items={items}
            />

            {/* {message && (
            <SnackbarWrapper
              key={message.type}
              open={open}
              handleClose={() => dispatch(functionAction.cleanMessage())}
              color={message.type}
              content={message.content}
            />
          )} */}
          </form>
        </div>
      </MainContent>
    </>
  );
};

export default memo(Classifieds);
