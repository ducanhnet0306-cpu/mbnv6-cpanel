import {
  Button,
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl,
  Autocomplete,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  DialogActions,
  TableContainer,
  Paper,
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
  formatNumber,
  parseHashLocation,
  formatDateTime,
  dateOnlyFormat
} from 'utils';
import { UrlConst } from 'resources';
import useGetUsernameById from 'hooks/useGetUsernameById';
import Head from 'next/head';
import {
  firstDayLastMonth,
  lastDayLastMonth
} from 'components/common/date-filter/date';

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
  { value: 1, label: 'Số điện thoại' },
  { value: 2, label: 'Mã khách hàng' },
  { value: 3, label: 'Email' }
];

const status_types = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Chờ duyệt' },
  { value: 3, label: 'Đã duyệt hồ sơ' }
];

const date_types = [
  { value: 0, label: 'Tất cả' },
  { value: 2, label: 'Ngày tạo' },
  { value: 1, label: 'Ngày ký hợp đồng' },
  { value: 4, label: 'Ngày ngưng' }
];

const defaultDateType = 1; // Ngày ký hợp đồng.

const agent_types = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Cấp cha' },
  { value: 2, label: 'Cấp con' }
];

const defaultCompact = [{ id: 0, user_name: 'Tất cả' }];

const defaultCity = [{ id: 0, code: '0', code_url: 'Tat_ca', name: 'Tất cả' }];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: '',
  endDate: ''
};

const Agent = () => {
  // Init
  const dispatch = useDispatch();
  const router = useRouter();

  const getUsernameById = useGetUsernameById();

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

  const [rangeDate, setRangeDate] = useState(null);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const { control, handleSubmit, reset, getValues, setValue } = useForm({
    defaultValues: {
      keyword: '',
      keyword_type: keyword_types[0].value,
      agent_type_id: agent_types[0].value,
      city_id: 0,
      date_type: defaultDateType,
      status: status_types[0].value,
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
      const data = parseHashLocation(location.hash, ['keyword']);

      setRangeDate({
        error: false,
        keyDate: data.key_date,
        beginDate: data.start_date,
        endDate: data.end_date
      });

      // Reset form values, page và thực hiện lấy danh sách.
      reset(data);
      setCurPage(data.offset / data.limit + 1);
      filterData(data);
    } else {
      setRangeDate(defaultRangeDate);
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
        date_type: 'current'
      })
    );
    dispatch(
      agentAction.getCommission.request({
        user_id: id,
        date_type: 'previous'
      })
    );

    dispatch(
      agentAction.getStatisticTransaction.request({
        user_id: id
      })
    );
    dispatch(
      agentAction.getStatisticInvoice.request({
        user_id: id
      })
    );
    dispatch(
      agentAction.getStatisticPosting.request({
        user_id: id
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

  const renderCommissionType = type_id => {
    const commissionType = commissionTypes.find(c => c.id === type_id);
    return commissionType?.name || '';
  };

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

    return (
      <ButtonCells
        variant="outlined"
        justifyContent="center"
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
            disabled={parent_id > 0}
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/agents/members',
                  hash: stringify({ parent_id: id })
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
          </Button>,
          <Button
            color="success"
            size="small"
            variant="outlined"
            onClick={e => {
              router.push(
                {
                  pathname: UrlConst.DepositBank,
                  hash: stringify({ phone })
                },
                null,
                { shallow: false }
              );
            }}
          >
            Nạp chuyển khoản
          </Button>
        ]}
      />
    );
  };

  const columns = useMemo(
    () => [
      {
        Header: 'STT',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 10
      },
      { accessor: 'phone', Header: 'Điện thoại', width: 50 },
      { accessor: 'customer_id', Header: 'Mã KH', width: 30 },
      { Header: 'Tên đại lý', accessor: 'agent_name', width: 150 },
      {
        Header: 'NVCS',
        accessor: 'manage_by',
        Cell: ({ value }) => getUsernameById(value),
        width: 100
      },
      {
        Header: 'Kích hoạt',
        accessor: 'is_active',
        width: 30,
        Cell: RenderIsActive,
        headerAlign: 'center',
        align: 'center'
      },
      {
        Header: 'Loại đại lý',
        accessor: 'agent_type_name',
        width: 50,
        headerAlign: 'center',
        align: 'center'
      },
      {
        Header: 'Ngày ký hợp đồng',
        accessor: 'contract_date',
        width: 70,
        headerAlign: 'center',
        align: 'center',
        Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
      },
      {
        Header: 'Hình thức hoa hồng',
        accessor: 'commission_type_id',
        width: 100,
        Cell: cell => renderCommissionType(cell.value)
      },
      {
        id: 'commands',
        Header: 'Thao tác',
        align: 'center',
        headerAlign: 'center',
        Cell: cell => renderActions(cell)
      }
    ],
    [commissionTypes]
  );

  return (
    <>
      <Head>
        <title>Quản lý tài khoản đại lý</title>
      </Head>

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
                      <MenuItem key={option.value} value={option.value}>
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
                    value={field.value}
                  >
                    {date_types.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            {rangeDate && (
              <DateFilterForm
                width={200}
                gap={3}
                direction="row"
                value={rangeDate}
                onChange={setRangeDate}
              />
            )}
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
              isOptionEqualToValue={(option, value) => option.id === value.id}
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    value={value}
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
                    {agent_types.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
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
              isOptionEqualToValue={(option, value) => option.id === value.id}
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
                    <MenuItem key={option.value} value={option.value}>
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
        columns={columns}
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
                Hoa hồng tháng {beforeMonth}:{' '}
                {formatNumber(
                  commission.commission !== undefined ? 1000 : 0,
                  0,
                  true
                )}
              </Typography>
              <Typography sx={{ m: 1.5 }} variant="subtitle2">
                Hoa hồng tháng {month}:{' '}
                {formatNumber(
                  statisticCommission.commission !== undefined
                    ? statisticCommission.commission
                    : 0,
                  0,
                  true
                )}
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
                        ? formatNumber(statisticInvoice.paid_amount, 0, true)
                        : ''}
                    </TableCell>
                    <TableCell align="center">
                      {statisticInvoice.unpaid_quantity}
                    </TableCell>
                    <TableCell align="center">
                      {statisticInvoice.unpaid_amount !== undefined &&
                      statisticInvoice.unpaid_amount !== null
                        ? formatNumber(statisticInvoice.unpaid_amount, 0, true)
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
    </>
  );
};

export default memo(Agent);
