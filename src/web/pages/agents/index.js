import {
  Button,
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl
} from '@mui/material';
import DataTable, { RenderIsActive } from 'components/common/data-table';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction, userAction, agentAction } from 'redux/actions';
import { formatDateTime, defaultDateFormat } from 'utils';
import { MSG_TYPES, roles } from 'utils';
import { Controller, useForm } from 'react-hook-form';
import {
  RemoveAgentConfirmation,
  ReviewAgentConfirmation,
  CommissionAgentConfirmation
} from 'components/common';

const defaultSx = { width: 200 };
const defaultPage = 1;
const defaultLimit = 20;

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

const formDefaultValues = {
  keyword: '',
  keyword_type: '',
  agent_type_id: 0,
  city_id: 0,
  date_type: '',
  status: '',
  manage_by: 0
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
    updateCommission: { message: updateCommissionMessage }
  } = useSelector(state => state.agent);

  const { results } = useSelector(state => state.city);

  const { cpanel } = useSelector(state => state.user);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openConfirmReview, setOpenConfirmReview] = useState(false);
  const [openConfirmCommission, setOpenConfirmCommission] = useState(false);
  const [id, setId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [agentName, setAgentName] = useState(null);
  const [reviewDate, setReviewDate] = useState(null);

  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  const getCpanels = () => {
    let params = {
      keyword_type: 'Tên đăng nhập',
      keyword: '',
      status: 'Hiệu lực',
      role_id: roles.cpanels
    };

    dispatch(userAction.getCpanels.request(params));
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
    }
  }, [reviewAgentMessage]);

  useEffect(() => {
    if (updateCommissionMessage.content) {
      const { content, type } = updateCommissionMessage;
      const onClose = () =>
        dispatch(agentAction.clearUpdateCommissionMessage());
      toast(content, { type, onClose });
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
    getCpanels();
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

  const onDelete = useCallback((id, contract_no, agent_name) => {
    setOpenConfirmDelete(true);
    setId(id);
    setPhoneNumber(contract_no);
    setAgentName(agent_name);
  });

  const onReview = useCallback((id, contract_no, agent_name, reviewed_date) => {
    setOpenConfirmReview(true);
    setId(id);
    setPhoneNumber(contract_no);
    setAgentName(agent_name);
    setReviewDate(reviewed_date);
  });

  const onCommission = useCallback(
    (id, contract_no, agent_name, commission_approved_at) => {
      setOpenConfirmCommission(true);
      setId(id);
      setPhoneNumber(contract_no);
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

  // Render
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
          accessor: 'contract_no',
          Header: 'Điện thoại',
          width: 50
        },
        {
          accessor: 'user_id',
          Header: 'Mã KH',
          width: 50
        },
        {
          Header: 'Tên đại lý',
          accessor: 'agent_name',
          width: 70
        },
        {
          Header: 'Địa chỉ',
          accessor: 'agent_address',
          width: 70
        },
        {
          Header: 'NVCS',
          accessor: 'created_by',
          width: 50
        },
        {
          Header: 'Trạng thái',
          accessor: 'status',
          width: 50,
          Cell: RenderIsActive,
          align: 'center'
        },
        {
          Header: 'Loại đại lý',
          accessor: 'agent_type_id',
          width: 50,
          align: 'center'
        },
        {
          Header: 'Ngày ký hợp đồng',
          accessor: 'contract_date',
          width: 100,
          Cell: cell => (
            <>
              {formatDateTime(cell.row.values.contract_date, defaultDateFormat)}
            </>
          )
        },
        {
          id: 'commands',
          Header: '',
          Cell: cell => {
            const {
              user_id: id,
              contract_no,
              agent_name,
              reviewed_date,
              commission_approved_at
            } = cell.row.original;
            const parent_id = id;
            const user_id = id;
            return (
              <Stack direction="row" spacing={2}>
                <Stack spacing={3}>
                  <Button
                    color="warning"
                    size="small"
                    variant="outlined"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/classifields/manage-listing',
                          hash: stringify({ id })
                        },
                        null,
                        { shallow: false }
                      );
                    }}
                  >
                    {'Quản lý tin'}
                  </Button>
                  <Button
                    color="warning"
                    size="small"
                    variant="outlined"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/invoices/details',
                          hash: stringify({ id })
                        },
                        null,
                        { shallow: false }
                      );
                    }}
                  >
                    {'Hóa đơn'}
                  </Button>
                  <Button
                    color="warning"
                    size="small"
                    variant="outlined"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/agents/members',
                          hash: stringify({ parent_id })
                        },
                        null,
                        { shallow: false }
                      );
                    }}
                  >
                    {'Cấp con'}
                  </Button>
                </Stack>
                <Stack spacing={3}>
                  <Button
                    color="primary"
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      onReview(id, contract_no, agent_name, reviewed_date)
                    }
                  >
                    {'Xét duyệt'}
                  </Button>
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
                  </Button>
                  <Button
                    color="primary"
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      onCommission(
                        id,
                        contract_no,
                        agent_name,
                        commission_approved_at
                      )
                    }
                  >
                    {'Hoa Hồng'}
                  </Button>
                </Stack>
                <Button
                  color="warning"
                  variant="contained"
                  onClick={() => onDelete(id, contract_no, agent_name)}
                  size="small"
                >
                  {'Xóa'}
                </Button>
              </Stack>
            );
          }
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

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="agent_type_id">Loại đại lý</InputLabel>
                  <Controller
                    name="agent_type_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        value={value || ''}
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
                        {data_agent_types.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl style={defaultSx}>
                  <InputLabel id="manage_by_label">
                    Nhân viên chăm sóc
                  </InputLabel>
                  <Controller
                    name="manage_by"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        value={value || ''}
                        id={name}
                        inputRef={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        labelId="manage_by_label"
                        label="Nhân viên chăm sóc"
                        variant="outlined"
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
              </Stack>
              <Stack direction="row" spacing={3}>
                <FormControl style={defaultSx}>
                  <InputLabel id="status_label">Trạng thái</InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select {...field} label="Trạng thái" variant="outlined">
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
                      <Select {...field} label="Loại ngày" variant="outlined">
                        {date_types.map(option => (
                          <MenuItem key={option.label} value={option.label}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="cities">Khu vực</InputLabel>
                  <Controller
                    name="city_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        value={value || ''}
                        id={name}
                        inputRef={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        labelId="cities"
                        label="Khu vực"
                        variant="outlined"
                        sx={defaultSx}
                        MenuProps={MenuProps}
                      >
                        {results.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Button variant="contained" type="submit" sx={{ width: 150 }}>
                  Hiển thị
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
            data={id}
            phoneNumber={phoneNumber}
            agentName={agentName}
            onConfirm={onConfirmDelete}
            onCancel={onCancel}
          />

          <ReviewAgentConfirmation
            title="Xét duyệt đại lý"
            open={openConfirmReview}
            data={id}
            phoneNumber={phoneNumber}
            agentName={agentName}
            onConfirm={onConfirmReview}
            reviewed_date={reviewDate}
            onCancel={onCancel}
          />

          <CommissionAgentConfirmation
            title="Cập nhật hoa hồng"
            open={openConfirmCommission}
            data={id}
            phoneNumber={phoneNumber}
            agentName={agentName}
            commissionTypes={commissionTypes}
            reviewed_date={reviewDate}
            onConfirm={onConfirmCommission}
            onCancel={onCancel}
          />
        </div>
      </MainContent>
    </>
  );
};

export default memo(Agent);
