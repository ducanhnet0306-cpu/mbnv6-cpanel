import { DateTimePicker } from '@mui/lab';
import {
  Stack,
  TextField,
  Button,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  CircularProgress,
  Backdrop,
  Alert
} from '@mui/material';
import DataTable, { RenderIsActive } from 'components/common/data-table';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import {
  isDateValid,
  formatDateTime,
  defaultDateTimeFormat
} from 'utils/datetimeHelper';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const keywordTypes = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Email', value: 'email' },
  { label: 'CMND', value: 'identity_card' }
];

const agentTypes = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Đại lý', value: 'is_agent' },
  { label: 'Không phải đại lý', value: 'is_not_agent' }
];

const cpanelTypes = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Nhân viên', value: 'is_cpanel' },
  { label: 'Không phải nhân viên', value: 'is_not_cpanel' }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' }
];

const manageTypes = [
  { label: 'Tôi chăm sóc, Chưa chăm sóc, Khác', value: 'manage_by_my_self' },
  { label: 'Chưa chăm sóc', value: 'not_manage' },
  { label: 'Khác', value: 'others' }
];

const defaultLimit = 20;

const Account = () => {
  const dispatch = useDispatch();
  const { users, hasNext, loading, error } = useSelector(
    state => state.user.filteredUser
  );
  const { userTypes } = useSelector(state => state.user.userType);

  const [curPage, setCurPage] = useState(0);

  // Form validation error message.
  const [validation, setValidation] = useState({
    start_date: '',
    end_date: ''
  });

  const [filterParams, setFilterParams] = useState({
    keyword_type: keywordTypes[0].value,
    keyword: '',
    is_agent: agentTypes[0].value,
    is_cpanel: cpanelTypes[0].value,
    manage_by: '',
    date_type: dateTypes[0].value,
    start_date: null,
    end_date: null,
    user_type: 0,
    manage_type: manageTypes[0].value
  });

  const changeFilterParamsHandler = e => {
    const { value, name } = e.target;
    setFilterParams({ ...filterParams, [name]: value });
  };

  const isFormValid = () => {
    for (const key in validation) {
      if (validation[key].length > 0) {
        return false;
      }
    }

    return true;
  };

  const fetchUsers = (params, offset, limit) => {
    const queryParams = {
      ...params,
      start_date:
        params.start_date !== null ? params.start_date.toISOString() : '',
      end_date: params.end_date !== null ? params.end_date.toISOString() : '',
      limit,
      offset
    };
    dispatch(userAction.filterUsers.request(queryParams));
  };

  // Dispatch fetch user types.
  useEffect(() => {
    dispatch(userAction.getUserTypes.request());
  }, []);

  // Set default userType (1st item.id).
  useEffect(() => {
    if (userTypes && userTypes.length > 0) {
      setFilterParams({
        ...filterParams,
        user_type: userTypes[0].id
      });
    }
  }, [userTypes]);

  const onPageChange = (e, page) => {
    fetchUsers(filterParams, page * defaultLimit, defaultLimit);
    setCurPage(page);
  };

  const onClickFilter = () => {
    fetchUsers(filterParams, 0, defaultLimit);
    setCurPage(0);
  };

  const columns = [
    { Header: '#', accessor: 'index', width: 70 },
    { accessor: 'id', Header: 'ID' },
    { Header: 'Điện thoại', accessor: 'phone', width: 170 },
    { Header: 'Tên đăng nhập', accessor: 'username', width: 170 },
    { Header: 'Họ và Tên', accessor: 'full_name', width: 170 },
    { Header: 'BNet', accessor: 'is_agent', Cell: RenderIsActive },
    { Header: 'CPanel', accessor: 'is_cpanel', Cell: RenderIsActive },
    { Header: 'Khóa', accessor: 'is_locked', Cell: RenderIsActive },
    { Header: 'NVCS', accessor: 'manage_user_name', width: 170 },
    {
      Header: 'Ngày tạo',
      accessor: 'created',
      width: 250,
      Cell: cell => <>{formatDateTime(cell.row.values.created)}</>
    },
    {
      Header: 'Ngày cập nhật',
      accessor: 'updated',
      width: 250,
      Cell: cell => <>{formatDateTime(cell.row.values.updated)}</>
    },
    {
      id: 'commands',
      Header: '',
      Cell: cell => <Button variant="outlined">Sửa</Button>
    }
  ];

  return (
    <>
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>

      <Box m={4}>
        <Stack spacing={defaultSpacing}>
          <Paper sx={{ padding: 3 }}>
            <Stack spacing={defaultSpacing}>
              <FormControl fullWidth>
                <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                <Select
                  labelId="keyword_type_label"
                  label="Loại từ khóa"
                  name="keyword_type"
                  value={filterParams.keyword_type}
                  sx={defaultSx}
                  size={defaultSize}
                  onChange={changeFilterParamsHandler}
                >
                  {keywordTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                name="keyword"
                sx={defaultSx}
                label="Từ khóa"
                size={defaultSize}
                value={filterParams.keyword}
                onChange={changeFilterParamsHandler}
              />

              <FormControl fullWidth>
                <InputLabel id="agent_type_label">Loại đại lý</InputLabel>
                <Select
                  labelId="agent_type_label"
                  label="Loại đại lý"
                  name="is_agent"
                  sx={defaultSx}
                  size={defaultSize}
                  value={filterParams.is_agent}
                  onChange={changeFilterParamsHandler}
                >
                  {agentTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="cpanel_type_label">Loại nhân viên</InputLabel>
                <Select
                  labelId="cpanel_type_label"
                  label="Loại nhân viên"
                  name="is_cpanel"
                  sx={defaultSx}
                  size={defaultSize}
                  value={filterParams.is_cpanel}
                  onChange={changeFilterParamsHandler}
                >
                  {cpanelTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="user_type_label">Loại khách hàng</InputLabel>
                <Select
                  labelId="user_type_label"
                  label="Loại khách hàng"
                  name="user_type"
                  sx={defaultSx}
                  size={defaultSize}
                  value={filterParams.user_type}
                  onChange={changeFilterParamsHandler}
                >
                  {userTypes &&
                    userTypes.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>

              <TextField
                name="manage_by"
                sx={defaultSx}
                label="Nhân viên chăm sóc"
                size={defaultSize}
                value={filterParams.manage_by}
                onChange={changeFilterParamsHandler}
              />

              <FormControl>
                <InputLabel id="date_type_label">Loại thời gian</InputLabel>
                <Select
                  labelId="date_type_label"
                  label="Loại thời gian"
                  name="date_type"
                  sx={defaultSx}
                  size={defaultSize}
                  value={filterParams.date_type}
                  onChange={changeFilterParamsHandler}
                >
                  {dateTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <DateTimePicker
                id="start_date"
                label="Ngày bắt đầu"
                inputFormat={defaultDateTimeFormat}
                value={filterParams.start_date}
                maxDate={new Date()}
                onChange={value => {
                  setFilterParams({ ...filterParams, start_date: value });
                  setValidation({
                    ...validation,
                    start_date:
                      value === null || isDateValid(value)
                        ? ''
                        : 'Ngày bắt đầu không hợp lệ'
                  });
                }}
                renderInput={params => (
                  <TextField
                    size={defaultSize}
                    sx={defaultSx}
                    error={validation.start_date.length > 0}
                    helperText={validation.start_date}
                    {...params}
                  />
                )}
              />

              <DateTimePicker
                id="end_date"
                label="Ngày kết thúc"
                inputFormat={defaultDateTimeFormat}
                value={filterParams.end_date}
                minDate={filterParams.start_date}
                maxDate={new Date()}
                onChange={value => {
                  setFilterParams({ ...filterParams, end_date: value });
                  setValidation({
                    ...validation,
                    end_date:
                      value === null || isDateValid(value)
                        ? ''
                        : 'Ngày kết thúc không hợp lệ'
                  });
                }}
                renderInput={params => (
                  <TextField
                    size={defaultSize}
                    sx={defaultSx}
                    error
                    helperText={validation.end_date}
                    {...params}
                  />
                )}
              />
            </Stack>
          </Paper>

          <Paper sx={{ padding: 3 }}>
            <Stack spacing={3} direction="row">
              <Button
                variant="outlined"
                onClick={onClickFilter}
                disabled={!isFormValid()}
              >
                Hiển thị
              </Button>
              <Button variant="outlined" href="/user/creation">
                Thêm mới
              </Button>
            </Stack>
          </Paper>

          {error !== undefined && (
            <Alert severity="warning">{error.message}</Alert>
          )}

          <DataTable
            columns={columns}
            items={users}
            limit={defaultLimit}
            loading={loading}
            stickyHeader
            mode="unlimited"
            page={curPage}
            hasNext={hasNext}
            onChange={onPageChange}
          />
        </Stack>
      </Box>
    </>
  );
};

export default Account;
