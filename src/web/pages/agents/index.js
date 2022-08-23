import {
  Button,
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl,
  Autocomplete,
  useMediaQuery
} from '@mui/material';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { cityAction, agentAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import { ButtonCells, Modal } from 'components/common';
import { DateFilterForm } from 'components/common/date-filter';
import {
  DATE_RANGE_TYPES,
  AGENT_TYPE_ID,
  MSG_TYPES,
  parseHashLocation,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth
} from 'utils';
import { UrlConst } from 'resources';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { StatisticAgent } from 'components/agents/statistics';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { tenDaysAgo } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import { MoreVert } from '@mui/icons-material';
import {
  RemoveAgentConfirmation,
  ReviewAgentConfirmation,
  CommissionAgentConfirmation
} from 'components/agents/listing';

const defaultSx = { width: 200 };
const defaultPage = 1;
const defaultLimit = 20;
const defaultSize = 'small';
const defaultSxForMobile = { width: 180 };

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
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  keyword: '',
  keyword_type: keyword_types[0].value,
  agent_type_id: agent_types[0].value,
  city_id: 0,
  date_type: defaultDateType,
  status: status_types[0].value,
  manage_by: 0,
  start_date: '',
  end_date: '',
  key_date: 1,
  offset: 0,
  limit: defaultLimit
};

const Agent = () => {
  // Init

  const dispatch = useDispatch();
  const router = useRouter();

  const getUsernameById = useGetUsernameById();

  const {
    getAgents: {
      agentItems: agents,
      message: getAgentsMessage,
      total: totalAgent
    },
    deleteAgent: deleteAgentMessage,
    reviewAgent: { message: reviewAgentMessage },
    getCommissionTypes: { commissionTypes },
    updateCommission: { message: updateCommissionMessage }
  } = useSelector(state => state.agent);

  const { cities } = useSelector(state => state.city);
  const [valueForFilterLocation, setValueForFilterLocation] =
    useState(undefined);
  const { compactCpanels } = useSelector(state => state.user);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openConfirmReview, setOpenConfirmReview] = useState(false);
  const [openConfirmCommission, setOpenConfirmCommission] = useState(false);
  const [id, setId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [agentName, setAgentName] = useState(null);
  const [reviewDate, setReviewDate] = useState(null);
  const [open, setOpen] = useState(false);
  const [agentToStatistic, setAgentToStatistic] = useState(null);

  const curDate = new Date();

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  // handle Modal
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);
  const [useFilter, setUseFilter] = useState(false);
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  useEffect(() => {
    // code ẩn modal khi màng hình lớn.
    if (!isMobile) {
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        keyword: getValues('keyword'),
        keyword_type: getValues('keyword_type'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    router.push(
      {
        pathname: '/agents',
        hash: stringify({
          ...params,
          offset: 0,
          limit: defaultLimit
        })
      },
      undefined,
      {
        shallow: true
      }
    );
    setUseFilter(true);
    if (!useDefault) setOpenFilterModal(false);
  };
  const handleCloseModal = () => {
    if (!useFilter) {
      // if not apply, undo filters
      undo();
    }
    setOpenFilterModal(false);
    setUseFilter(false);
  };

  const handleOpenModal = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenFilterModal(true);
  };

  const undo = () => {
    reset(oldFilter);
    setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOldRangeDate(undefined);
  };

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  let cityItems = cities || [];
  useEffect(() => {
    if (cities.length > 0) {
      let city = cities.find(city => city.id === getValues('city_id'));
      setValueForFilterLocation(city !== undefined ? city : defaultCity[0]);
    } else {
      setValueForFilterLocation(defaultCity[0]);
    }
  }, [cities, watch('city_id')]);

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
        const params = getValues();
        if (agents.length === 1) {
          filterData(params, params.offset - defaultLimit, params.limit);
        }
        filterData(params, params.offset, params.limit);
      }
    }
  }, [deleteAgentMessage]);

  useEffect(() => {
    if (reviewAgentMessage.content) {
      const { content, type } = reviewAgentMessage;
      const onClose = () => dispatch(agentAction.clearReviewAgentMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const params = getValues();
        filterData(params, params.offset, params.limit);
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
        const params = getValues();
        filterData(params, params.offset, params.limit);
      }
    }
  }, [updateCommissionMessage]);

  const onSubmit = params => {
    // Reset trang đầu tiên.
    filterData(params, 0, defaultLimit);
  };

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const params = parseHashLocation(location.hash, ['keyword']);
      setRangeDate({
        error: false,
        keyDate: params.key_date,
        beginDate: params.start_date,
        endDate: params.end_date
      });

      // Reset form values, page và thực hiện lấy danh sách.
      reset(params);
      filterData(params, params.offset, defaultLimit);
    } else {
      setRangeDate(defaultRangeDate);
    }
    getCities();
    dispatch(agentAction.getCommissionTypes.request());
  }, []);

  const filterData = (params, offset, limit) => {
    if (offset < 0) offset = 0;

    params = { ...params, offset: offset, limit: limit };
    reset({ ...params, offset: offset, limit: limit });

    router.push({ pathname: '/agents', hash: stringify(params) });

    dispatch(agentAction.getAgents.request(params));
  };

  // Get data message.
  useEffect(() => {
    if (getAgentsMessage.content) {
      const { content, type } = getAgentsMessage;
      const onClose = () => dispatch(agentAction.clearGetAgentsMessage());
      toast(content, { type, onClose });
    }
  }, [getAgentsMessage]);

  function pageChangeHandler() {
    let params = getValues();
    return v => filterData(params, (v - 1) * defaultLimit, defaultLimit);
  }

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

  const clickStatisticAgent = agent => event => {
    setAgentToStatistic(agent);
    setOpen(true);
  };

  const handleClose = () => {
    setAgentToStatistic(null);
    setOpen(false);
  };

  const data = { id, phoneNumber, agentName, reviewDate, commissionTypes };
  // Render

  const renderCommissionType = type_id => {
    const commissionType = commissionTypes.find(c => c.id === type_id);
    return commissionType?.name || '';
  };

  const renderActions = item => {
    const agent = item;
    const {
      user_id: id,
      agent_name,
      reviewed_date,
      commission_approved_at,
      phone,
      agent_type_id,
      parent_id
    } = agent;

    return (
      <ButtonCells
        style={{
          background: '#0671CA',
          '&:hover': {
            background: '#0A5999'
          },
          height: 20,
          width: 20,
          minWidth: 1,
          padding: 0,
          borderRadius: '50%'
        }}
        startIcon={<MoreVert sx={{ color: 'white' }} />}
        variant="outlined"
        justifyContent="center"
        buttons={[
          <CustomButton
            content="Sửa"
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
          />,

          <CustomButton
            content="Thống kê"
            onClick={clickStatisticAgent(agent)}
          />,

          <Button
            color="primary"
            size={defaultSize}
            variant="outlined"
            onClick={() => onReview(id, phone, agent_name, reviewed_date)}
          >
            {'Xét duyệt'}
          </Button>,

          <Button
            color="primary"
            size={defaultSize}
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
            size={defaultSize}
          >
            {'Xóa'}
          </Button>,

          <Button
            color="warning"
            size={defaultSize}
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
            size={defaultSize}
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
            size={defaultSize}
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
            size={defaultSize}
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
            size={defaultSize}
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

  const renderContent = () => {
    return (
      <>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControl style={defaultSx}>
            <InputLabel id="status_label">Trạng thái</InputLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  size={defaultSize}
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
          {valueForFilterLocation !== undefined && (
            <Autocomplete
              size={defaultSize}
              id="city_id"
              name="city_id"
              options={[...defaultCity, ...cityItems]}
              value={valueForFilterLocation}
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
          )}

          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel id="agent_type_id">Loại đại lý</InputLabel>
            <Controller
              name="agent_type_id"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <Select
                  size={defaultSize}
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
            size={defaultSize}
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
        </Stack>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          marginTop={2}
        >
          <FormControl style={defaultSx}>
            <InputLabel id="status_label">Loại ngày</InputLabel>
            <Controller
              name="date_type"
              control={control}
              render={({ field }) => (
                <Select
                  size={defaultSize}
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

          <DateFilterForm
            size={defaultSize}
            width={200}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            value={rangeDate}
            onChange={setRangeDate}
          />

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 4 }}
            alignItems="center"
            marginTop={2}
          >
            <Stack direction="row" spacing={1}>
              <CustomButton
                content="Xóa bộ lọc"
                hidden={!isMobile}
                onClick={() => handleFilterModal(true)}
              />
              <CustomButton
                content="Áp dụng"
                hidden={!isMobile}
                onClick={() => {
                  handleFilterModal(false);
                }}
              />
            </Stack>
          </Stack>
        </Stack>
      </>
    );
  };
  const columns = useMemo(
    () => [
      {
        label: 'STT',
        id: 'id',
        type: 'index',
        minWidth: 10
      },
      { id: 'phone', label: 'Điện thoại', minWidth: 50 },
      { id: 'customer_id', label: 'Mã KH', minWidth: 30 },
      { id: 'contract_no', label: 'Số hợp đồng', minWidth: 30 },
      { label: 'Tên đại lý', id: 'agent_name', minWidth: 150 },
      {
        label: 'Loại đại lý',
        id: 'agent_type_name',
        minWidth: 70
      },
      {
        label: 'Nhân viên chăm sóc',
        id: 'manage_by',
        render: item => {
          return (
            <>
              {getUsernameById(item.manage_by) !== 0
                ? getUsernameById(item.manage_by)
                : ''}
            </>
          );
        },
        minWidth: 100
      },
      {
        label: 'Ngày ký',
        id: 'contract_date',
        minWidth: 70,
        type: 'datetime'
      },
      {
        label: 'Hình thức hoa hồng',
        id: 'commission_type_id',
        minWidth: 100,
        render: item => {
          return renderCommissionType(item.commission_type_id);
        }
      },
      {
        label: 'Kích hoạt',
        id: 'is_active',
        minWidth: 30,
        type: 'checkbox'
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'center',
        headerAlign: 'center',
        render: item => {
          return renderActions(item);
        }
      }
    ],
    [commissionTypes]
  );

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Tài khoản đại lý' }]} />
        }
      >
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={e => {
            e.preventDefault();
            //let site_id = getValues('site_id');
            router.push({
              pathname: '/agents/add'
              // hash: stringify({ site_id: site_id })
            });
          }}
        />
        <br />
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile ? (
              <Modal
                mobileFull
                isVisible={openFilterModal}
                isShowButtonClose={true}
                renderHeader={() => <>Bộ lọc</>}
                onClose={() => handleCloseModal()}
                renderContent={() => {
                  return renderContent();
                }}
              />
            ) : (
              <>{renderContent()}</>
            )}
            <Stack
              direction={{ xs: 'row', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              marginTop={2}
            >
              <Controller
                name="keyword_type"
                control={control}
                render={({ field }) => (
                  <TextField
                    size={defaultSize}
                    {...field}
                    select
                    label="Loại từ khóa"
                    variant="outlined"
                    sx={!isMobile ? defaultSx : defaultSxForMobile}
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
                    style={!isMobile ? { width: 415 } : defaultSxForMobile}
                    size={defaultSize}
                    {...field}
                    placeholder="Nhập từ khoá để tìm kiếm"
                    sx={{ width: 200 }}
                  />
                )}
              />

              <CustomButton
                theme="buttonSearchSm"
                type="submit"
                content="Tìm kiếm"
                showOnlyStartIcon={isMobile}
              />
              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                hidden={!isMobile}
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </form>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={false}
        style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
      >
        <SimpleTable
          total={totalAgent}
          columns={columns}
          rows={agents}
          page={1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)}
          count={Math.ceil(totalAgent / defaultLimit)}
          onPageChange={pageChangeHandler('page')}
        />
      </Box>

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

      <StatisticAgent
        agent={agentToStatistic}
        open={open}
        handleClose={handleClose}
      />
    </>
  );
};

export default memo(Agent);
