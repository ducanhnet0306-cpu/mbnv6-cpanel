import {
  Button,
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl,
  Autocomplete,
  Popper,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  DialogActions,
  TableContainer,
  Paper,
  Tab,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction, agentAction, userAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import {
  RemoveAgentConfirmation,
  ReviewAgentConfirmation,
  CommissionAgentConfirmation,
  DataTable,
  RenderIsActive,
  RenderDate,
  ButtonCells,
  CollapseList
} from 'components/common';
import { DateFilterForm } from 'components/common/date-filter';
import {
  DATE_RANGE_TYPES,
  AGENT_TYPE_ID,
  defaultDateFormat,
  MSG_TYPES,
  formatNumber
} from 'utils';
import { UrlConst } from 'resources';

const defaultSx = { width: 200 };
const defaultPage = 1;
const defaultLimit = 20;
const collapseWitdh = ' 390px';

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

const keyword_types = [
  {
    value: 1,
    label: 'Số điện thoại'
  },
  {
    value: 2,
    label: 'Mã khách hàng'
  },
  {
    value: 3,
    label: 'Email'
  }
];

const status_types = [
  {
    value: 'all',
    label: 'Tất cả'
  },
  {
    value: 'is_active',
    label: 'Chờ duyệt'
  },
  {
    value: 'is_interviewed',
    label: 'Đã phỏng vấn'
  },
  {
    value: 'is_reviewed',
    label: 'Đã duyệt hồ sơ'
  }
];

const date_types = [
  {
    value: 'created',
    label: 'Ngày tạo'
  },
  {
    value: 'contract_date',
    label: 'Ngày ký hợp đồng'
  },
  {
    value: 'openning_date',
    label: 'Ngày khai trương'
  },
  {
    value: 'suspended_date',
    label: 'Ngày ngưng'
  }
];

const data_agent_types = [
  { id: 10, name: 'Cộng tác viên' },
  { id: 11, name: 'Cộng tác viên con' },
  { id: 20, name: 'Đại lý' },
  { id: 21, name: 'Đại lý cấp con' }
];

const defaultCompact = [{ id: 0, user_name: 'Tất cả' }];

const defaultCity = [{ id: 0, code: '0', code_url: 'Tat_ca', name: 'Tất cả' }];

const Agent = () => {
  // Init
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getAgents: {
      pageCount,
      agentItems: agents,
      loading,
      message: getAgentsMessage
    },
    deleteAgent: deleteAgentMessage,
    reviewAgent: { message: reviewAgentMessage },
    getCommissionTypes: { commissionTypes },
    updateCommission: { message: updateCommissionMessage },
    getStatisticMember: { statisticMember },
    getStatisticCommission: { statisticCommission },
    getStatisticTransaction: { statisticTransaction },
    getStatisticInvoice: { statisticInvoice },
    getStatisticPosting: { statisticPosting },
    getCommission: { commission }
  } = useSelector(state => state.agent);

  const { cities } = useSelector(state => state.city);

  const {
    compactCpanels,
    getUserAccount: { userAccount }
  } = useSelector(state => state.user);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openConfirmReview, setOpenConfirmReview] = useState(false);
  const [openConfirmCommission, setOpenConfirmCommission] = useState(false);
  const [id, setId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [agentName, setAgentName] = useState(null);
  const [reviewDate, setReviewDate] = useState(null);
  const [open, setOpen] = useState(false);

  const curDate = new Date();

  const [rangeDate, setRangeDate] = useState({
    error: false,
    keyDate: DATE_RANGE_TYPES.TEN_DAYS,
    beginDate: '',
    endDate: ''
  });

  useEffect(() => {
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
    setValue('key_date', rangeDate.keyDate);
  }, [rangeDate]);

  const { control, handleSubmit, reset, getValues, setValue } = useForm({
    defaultValues: {
      keyword: '',
      keyword_type: keyword_types[0].label,
      agent_type_id: 0,
      city_id: 0,
      date_type: '',
      status: status_types[0].label,
      manage_by: 0,
      start_date: '',
      end_date: '',
      key_date: 1
    },
    mode: 'onBlur'
  });

  let cityItems = cities || [];

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  // Delete message.
  useEffect(() => {
    if (deleteAgentMessage.content) {
      const { content, type } = deleteAgentMessage;
      const onClose = () => dispatch(agentAction.clearDeleteAgentMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && agents.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetAgents(data, page);
      }
    }
  }, [deleteAgentMessage]);

  useEffect(() => {
    if (reviewAgentMessage.content) {
      const { content, type } = reviewAgentMessage;
      const onClose = () => dispatch(agentAction.clearReviewAgentMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        pushRouteAndGetAgents(data, page);
      }
    }
  }, [reviewAgentMessage]);

  useEffect(() => {
    if (updateCommissionMessage.content) {
      const { content, type } = updateCommissionMessage;
      const onClose = () =>
        dispatch(agentAction.clearUpdateCommissionMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        pushRouteAndGetAgents(data, page);
      }
    }
  }, [updateCommissionMessage]);

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetAgents(data, defaultPage);
  };

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      // Reset form values, page và thực hiện lấy danh sách.
      reset(data);
      setCurPage(data.offset / data.limit + 1);
      filterData(data);
    }
    getCities();
    dispatch(agentAction.getCommissionTypes.request());
  }, []);

  /** router.push có hash, sau đó dispatch lấy ds. */
  const pushRouteAndGetAgents = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/agents', hash: stringify(data) });
    filterData(data);
  };

  const filterData = data => {
    dispatch(agentAction.getAgents.request(data));
  };

  // Get data message.
  useEffect(() => {
    if (getAgentsMessage.content) {
      const { content, type } = getAgentsMessage;
      const onClose = () => dispatch(agentAction.clearGetAgentsMessage());
      toast(content, { type, onClose });
    }
  }, [getAgentsMessage]);

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetAgents(data, page);
  };

  const onDelete = useCallback((id, phone, agent_name) => {
    setOpenConfirmDelete(true);
    setId(id);
    setPhoneNumber(phone);
    setAgentName(agent_name);
  });

  const onReview = useCallback((id, phone, agent_name, reviewed_date) => {
    setOpenConfirmReview(true);
    setId(id);
    setPhoneNumber(phone);
    setAgentName(agent_name);
    setReviewDate(reviewed_date);
  });

  const onCommission = useCallback(
    (id, phone, agent_name, commission_approved_at) => {
      setOpenConfirmCommission(true);
      setId(id);
      setPhoneNumber(phone);
      setAgentName(agent_name);
      setReviewDate(commission_approved_at);
    }
  );

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(agentAction.deleteAgent.request({ id }));
  };

  const onConfirmReview = (id, is_reviewed, reviewed_date) => {
    setOpenConfirmReview(false);
    const data = { id, is_reviewed, reviewed_date };
    dispatch(agentAction.reviewAgent.request(data));
  };

  const onConfirmCommission = (
    id,
    commission_type_id,
    commission_approved,
    commission_approved_at
  ) => {
    setOpenConfirmCommission(false);
    const data = {
      id,
      commission_type_id,
      commission_approved,
      commission_approved_at
    };
    dispatch(agentAction.updateAgentCommission.request(data));
  };

  const onCancel = () => {
    setOpenConfirmDelete(false);
    setOpenConfirmReview(false);
    setOpenConfirmCommission(false);
    setId(null);
    setPhoneNumber(null);
    setAgentName(null);
    setReviewDate(null);
  };

  const today = new Date();
  const month = today.getMonth() + 1;
  const beforeMonth = today.getMonth();

  const handleClickOpen = id => event => {
    dispatch(agentAction.getStatisticMember.request({ user_id: id }));

    dispatch(
      agentAction.getStatisticCommission.request({
        user_id: id,
        month: month
      })
    );
    dispatch(
      agentAction.getCommission.request({
        user_id: id,
        month: beforeMonth
      })
    );

    dispatch(
      agentAction.getStatisticTransaction.request({
        user_id: id,
        month: beforeMonth
      })
    );
    dispatch(
      agentAction.getStatisticInvoice.request({
        user_id: id,
        month: month
      })
    );
    dispatch(
      agentAction.getStatisticPosting.request({
        user_id: id,
        month: month
      })
    );

    dispatch(
      userAction.getUserAccount.request({
        user_id: id
      })
    );
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const data = { id, phoneNumber, agentName, reviewDate, commissionTypes };
  // Render

  const renderActions = cell => {
    const {
      user_id: id,
      agent_name,
      reviewed_date,
      commission_approved_at,
      phone,
      agent_type_id,
      parent_id
    } = cell.row.original;

    const parentId = id;
    const user_id = id;
    return (
      <div>
        <ButtonCells
          buttons={[
            <Button
              color="primary"
              size="small"
              variant="outlined"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/agents/edit',
                    hash: stringify({ id })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              {'Sửa'}
            </Button>,

            <Button
              color="primary"
              size="small"
              variant="outlined"
              onClick={handleClickOpen(id)}
            >
              {'Thống kê'}
            </Button>,

            <Button
              color="primary"
              size="small"
              variant="outlined"
              onClick={() => onReview(id, phone, agent_name, reviewed_date)}
            >
              {'Xét duyệt'}
            </Button>,

            <Button
              color="primary"
              size="small"
              variant="outlined"
              disabled={
                agent_type_id == AGENT_TYPE_ID.CTVC ||
                agent_type_id == AGENT_TYPE_ID.DLC
              }
              onClick={() =>
                onCommission(id, phone, agent_name, commission_approved_at)
              }
            >
              {'Hoa Hồng'}
            </Button>,

            <Button
              color="warning"
              variant="outlined"
              onClick={() => onDelete(id, phone, agent_name)}
              size="small"
            >
              {'Xóa'}
            </Button>,

            <Button
              color="warning"
              size="small"
              variant="outlined"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/classifieds',
                    hash: stringify({
                      keyword: phone,
                      keyword_type: 'phone',
                      offset: 0,
                      limit: 20,
                      category_id: 0,
                      city_id: 0,
                      date_type: 'created',
                      key_date: 1,
                      keyword_type: 'phone',
                      process_state: 0,
                      classified_source: 0
                    })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              {'Quản lý tin'}
            </Button>,

            <Button
              color="warning"
              size="small"
              variant="outlined"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/invoices',
                    hash: stringify({
                      date_type: 'created',
                      keyword: phone,
                      keyword_type: 'phone',
                      limit: 20,
                      manage_by: 0,
                      offset: 0,
                      paygate_id: 0,
                      start_date: new Date(
                        curDate.setDate(curDate.getDate() - 30)
                      ),
                      end_date: new Date(),
                      status: 0
                    })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              {'Hóa đơn'}
            </Button>,

            <Button
              color="warning"
              size="small"
              variant="outlined"
              disabled={
                agent_type_id == AGENT_TYPE_ID.CTVC ||
                agent_type_id == AGENT_TYPE_ID.DLC
              }
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/agents/members',
                    hash: stringify({ parent_id: parentId })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              {'Cấp con'}
            </Button>,
            <Button
              color="success"
              size="small"
              variant="outlined"
              onClick={e => {
                router.push(
                  {
                    pathname: UrlConst.DepositCash,
                    hash: stringify({ phone })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              Nạp tiền
            </Button>
          ]}
        />
      </div>
    );
  };

  const columns = useMemo(
    () => (router, onDelete, onReview, onCommission) =>
      [
        {
          Header: 'STT',
          headerAlign: 'center',
          align: 'center',
          accessor: 'index',
          width: 50
        },
        {
          accessor: 'phone',
          Header: 'Điện thoại',
          width: 100
        },
        {
          accessor: 'customer_id',
          Header: 'Mã KH',
          width: 70
        },
        {
          Header: 'Tên đại lý',
          accessor: 'agent_name',
          width: 200
        },
        {
          Header: 'Địa chỉ',
          accessor: 'agent_address',
          width: 200
        },
        {
          Header: 'NVCS',
          accessor: 'manage_by_name',
          width: 200
        },
        {
          Header: 'Trạng thái',
          accessor: 'is_reviewed',
          width: 70,
          Cell: RenderIsActive,
          align: 'center'
        },
        {
          Header: 'Loại đại lý',
          accessor: 'agent_type_name',
          width: 150,
          align: 'center'
        },
        {
          Header: 'Ngày ký hợp đồng',
          accessor: 'contract_date',
          width: 100,
          align: 'center',
          Cell: ({ cell }) =>
            RenderDate({ cell, dateFormat: defaultDateFormat })
        },
        {
          id: 'commands',
          Header: 'Thao tác',
          Cell: cell => renderActions(cell)
        }
      ],
    []
  );

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <h1>Quản lý tài khoản đại lý</h1>
          <br />
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={3}>
                <FormControl style={defaultSx}>
                  <InputLabel id="status_label">Trạng thái</InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        label="Trạng thái"
                        variant="outlined"
                        value={field.value}
                      >
                        {status_types.map(option => (
                          <MenuItem key={option.label} value={option.label}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl style={defaultSx}>
                  <InputLabel id="status_label">Loại ngày</InputLabel>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        label="Loại ngày"
                        variant="outlined"
                        value={field.value || 0}
                      >
                        <MenuItem key={0} value={0}>
                          Tất cả
                        </MenuItem>
                        {date_types.map(option => (
                          <MenuItem key={option.label} value={option.label}>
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
              </Stack>
              <Stack direction="row" spacing={3}>
                <Autocomplete
                  id="city_id"
                  name="city_id"
                  options={[...defaultCity, ...cityItems]}
                  defaultValue={{
                    id: 0,
                    code: '0',
                    code_url: 'Tat_ca',
                    name: 'Tất cả'
                  }}
                  renderInput={params => (
                    <TextField {...params} label="Khu vực" variant="outlined" />
                  )}
                  getOptionLabel={option => option.name}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  style={{ width: 200 }}
                  onChange={(_event, newCity) => {
                    if (newCity) {
                      setValue('city_id', newCity.id);
                    }
                  }}
                />

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="agent_type_id">Loại đại lý</InputLabel>
                  <Controller
                    name="agent_type_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        value={value || 0}
                        id={name}
                        inputRef={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        labelId="agent_type_id"
                        label="Loại đại lý"
                        variant="outlined"
                        sx={defaultSx}
                        MenuProps={MenuProps}
                      >
                        <MenuItem key={0} value={0}>
                          Tất cả
                        </MenuItem>
                        {data_agent_types.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Autocomplete
                  id="manage_by_label"
                  name="manage_by"
                  options={[...defaultCompact, ...compactCpanels]}
                  defaultValue={{ id: 0, user_name: 'Tất cả' }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label="Nhân viên chăm sóc"
                      variant="outlined"
                    />
                  )}
                  getOptionLabel={option => option.user_name}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  style={{ width: 200 }}
                  onChange={(_event, newCompactCpanels) => {
                    if (newCompactCpanels) {
                      setValue('manage_by', newCompactCpanels.id);
                    }
                  }}
                />

                <Controller
                  name="keyword_type"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Loại từ khóa"
                      variant="outlined"
                      sx={{ width: 200 }}
                      value={field.value}
                    >
                      {keyword_types.map(option => (
                        <MenuItem key={option.label} value={option.label}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      placeholder="Nhập từ khoá để tìm kiếm"
                      sx={{ width: 200 }}
                    />
                  )}
                />

                <Button variant="contained" type="submit" sx={{ width: 150 }}>
                  Hiển thị
                </Button>
                <Button
                  variant="outlined"
                  onClick={e => {
                    e.preventDefault();
                    //let site_id = getValues('site_id');
                    router.push({
                      pathname: '/agents/add'
                      // hash: stringify({ site_id: site_id })
                    });
                  }}
                >
                  Thêm mới
                </Button>
              </Stack>
            </Stack>
          </form>

          <DataTable
            stickyHeader
            columns={columns(router, onDelete, onReview, onCommission)}
            items={agents}
            limit={defaultLimit}
            loading={loading}
            mode="normal"
            page={curPage}
            pageCount={pageCount}
            onChange={pageChangeHandler}
          />

          <RemoveAgentConfirmation
            title="Xóa đại lý"
            content="Bạn muốn xóa đại lý?"
            open={openConfirmDelete}
            data={data}
            onConfirm={onConfirmDelete}
            onCancel={onCancel}
          />

          <ReviewAgentConfirmation
            title="Xét duyệt đại lý"
            open={openConfirmReview}
            data={data}
            onConfirm={onConfirmReview}
            onCancel={onCancel}
          />

          <CommissionAgentConfirmation
            title="Cập nhật hoa hồng"
            open={openConfirmCommission}
            data={data}
            onConfirm={onConfirmCommission}
            onCancel={onCancel}
          />

          <Dialog open={open}>
            <DialogTitle>Thống kê</DialogTitle>
            <DialogContent>
              <Typography
                variant="button"
                display="block"
                gutterBottom
                sx={{ fontWeight: 'bold' }}
              >
                Hạng mục:
              </Typography>
              <Typography sx={{ m: 1.5 }}>
                <Typography variant="subtitle2">
                  Số lượng cấp con: {statisticMember.total}
                </Typography>

                {statisticPosting.map((posting, index) => {
                  return (
                    <Typography variant="subtitle2" key={index}>
                      Số lượng tin đăng: {posting.total}
                    </Typography>
                  );
                })}

                <Typography variant="subtitle2">
                  Hoa hồng nhận được:
                  <Typography sx={{ m: 1.5 }} variant="subtitle2">
                    Hoa hồng tháng {beforeMonth}: {commission.commission}
                  </Typography>
                  <Typography sx={{ m: 1.5 }} variant="subtitle2">
                    Hoa hồng tháng {month}: {statisticCommission.commission}
                  </Typography>
                </Typography>
                <Typography variant="subtitle2">
                  Số dư tài khoản:{' '}
                  {userAccount.account_amount !== undefined &&
                  userAccount.account_amount !== null
                    ? formatNumber(userAccount.account_amount, 0, true)
                    : ''}
                </Typography>
              </Typography>

              <CollapseList title="Hóa đơn" maxWidth={collapseWitdh}>
                <TableContainer component={Paper}>
                  <Table
                    sx={{ minWidth: 300 }}
                    size="small"
                    aria-label="transaction"
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>Số lượng đã thanh toán</TableCell>
                        <TableCell align="center">
                          Tổng tiền đã thanh toán
                        </TableCell>
                        <TableCell align="center">
                          Số lượng chưa thanh toán
                        </TableCell>
                        <TableCell align="center">
                          Tổng tiền chưa thanh toán
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow
                        sx={{
                          '&:last-child td, &:last-child th': { border: 0 }
                        }}
                      >
                        <TableCell component="th" scope="row">
                          {statisticInvoice.paid_quantity}
                        </TableCell>
                        <TableCell align="center">
                          {statisticInvoice.paid_amount !== undefined &&
                          statisticInvoice.paid_amount !== null
                            ? formatNumber(
                                statisticInvoice.paid_amount,
                                0,
                                true
                              )
                            : ''}
                        </TableCell>
                        <TableCell align="center">
                          {statisticInvoice.unpaid_quantity}
                        </TableCell>
                        <TableCell align="center">
                          {statisticInvoice.unpaid_amount !== undefined &&
                          statisticInvoice.unpaid_amount !== null
                            ? formatNumber(
                                statisticInvoice.unpaid_amount,
                                0,
                                true
                              )
                            : ''}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </CollapseList>

              <CollapseList title="Giao dịch" maxWidth={collapseWitdh}>
                <TableContainer component={Paper}>
                  <Table
                    sx={{ minWidth: 300 }}
                    size="small"
                    aria-label="transaction"
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>Loại</TableCell>
                        <TableCell align="right">Số lượng</TableCell>
                        <TableCell align="center">Tiền</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {statisticTransaction.map((transaction, index) => {
                        return (
                          <TableRow
                            key={index}
                            sx={{
                              '&:last-child td, &:last-child th': { border: 0 }
                            }}
                          >
                            <TableCell component="th" scope="row">
                              {transaction.name}
                            </TableCell>
                            <TableCell align="center">
                              {transaction.quantity}
                            </TableCell>
                            <TableCell align="right">
                              {transaction.amount !== undefined &&
                              transaction.amount !== null
                                ? formatNumber(transaction.amount, 0, true)
                                : ''}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CollapseList>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>Đóng</Button>
            </DialogActions>
          </Dialog>
        </div>
      </MainContent>
    </>
  );
};

export default memo(Agent);
