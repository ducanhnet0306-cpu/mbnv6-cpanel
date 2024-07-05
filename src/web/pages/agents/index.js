import {
  MenuItem,
  Stack,
  TextField,
  InputLabel,
  Select,
  FormControl,
  Autocomplete,
  Button,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
  Typography
} from '@mui/material';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { cityAction, agentAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import {
  BackdropLoading,
  Modal,
  SimpleButtonGroup,
  SelectFilter
} from 'components/common';
import { DateFilterForm } from 'components/common/date-filter';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import {
  DATE_RANGE_TYPES,
  MSG_TYPES,
  parseHashLocation,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth,
  FilterKeys
} from 'utils';
import { UrlConst } from 'resources';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { StatisticAgent } from 'components/agents/statistics';
import {
  Box,
  BreadCrumb,
  Page,
  EachRowFilterWrapper,
  ButtonFilterWrapper
} from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { tenDaysAgo } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import {
  RemoveAgentConfirmation,
  ReviewAgentConfirmation,
  CommissionAgentConfirmation
} from 'components/agents/listing';
import { useIsMobile } from 'hooks';
import FilterButton from 'components/common/filter-button';
import { parse } from 'query-string';
import { agentServices } from 'services';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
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
  { value: 3, label: 'Email' },
  { value: 4, label: 'Số hợp đồng' }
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

const defaultDateType = 0; // Tất cả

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
      total: totalAgent,
      loading
    },
    deleteAgent: deleteAgentMessage,
    reviewAgent: { message: reviewAgentMessage },
    getCommissionTypes: { commissionTypes },
    updateCommission: { message: updateCommissionMessage }
  } = useSelector(state => state.agent);

  const { cities } = useSelector(state => state.city);
  const [valueForFilterLocation, setValueForFilterLocation] =
    useState(undefined);
  const [valueForFilterNVCS, setValueForFilterNVCS] = useState(undefined);
  const {
    compactCpanels,
    self: { id: user_id, is_operator }
  } = useSelector(state => state.user);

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
  const isMobile = useIsMobile();

  const [openPhone, setOpenPhone] = useState(false);
  const handleOpenPhone = () => setOpenPhone(true);
  const handleClosePhone = () => setOpenPhone(false);

  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);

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
      const manageValue = watch('manage_by');
      params = {
        ...defaultValues,
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate,
        manage_by: !is_operator ? manageValue : defaultValues.manage_by
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    } else {
      setOpenAdvancedFilter(false);
      filterData(params, 0, defaultLimit);
    }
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
    if (cities?.length > 0) {
      let city = cities.find(city => city.id === getValues('city_id'));
      setValueForFilterLocation(city !== undefined ? city : defaultCity[0]);
    } else {
      setValueForFilterLocation(defaultCity[0]);
    }
  }, [cities, watch('city_id')]);

  useEffect(() => {
    let compact = compactCpanels.find(compact => compact.id === user_id);
    setValueForFilterNVCS(compact ? compact : defaultCompact[0]);
    setValue('manage_by', compact ? compact.id : 0);
  }, []);

  let compacts = compactCpanels || [];
  useEffect(() => {
    if (compactCpanels.length > 0) {
      let compact = compactCpanels.find(
        compact => compact.id === getValues('manage_by')
      );
      setValueForFilterNVCS(
        compact !== undefined ? compact : defaultCompact[0]
      );
    } else {
      setValueForFilterNVCS(defaultCompact[0]);
    }
  }, [compactCpanels, watch('manage_by')]);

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
    let dataFilter;
    if (location.hash) {
      dataFilter = parse(location.hash, { parseNumbers: false });
    } else {
      dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Agents));
    }

    dataFilter = {
      ...dataFilter,
      manage_by: !is_operator
        ? user_id
        : user_id
        ? user_id
        : defaultValues.manage_by
    };
    if (!is_operator) {
      setValue('manage_by', user_id || 0);
    }

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: formatDateTime(dataFilter.start_date, dateOnlyFormat),
        endDate: formatDateTime(dataFilter.end_date, dateOnlyFormat)
      });
      const params = getValues();
      filterData(params, params.offset, params.limit);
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
    localStorage.setItem(FilterKeys.Agents, JSON.stringify(params));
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

  const onSendNotification = async id => {
    const params = getValues();
    if (!agents.is_active) {
      const { response, success } = await agentServices.resendNotifyUpgrade({
        id
      });
      if (success) {
        let message = response.message;
        toast.success(message);
        filterData(params, params.offset, params.limit);
      } else {
        let message = response.message;
        toast.error(message);
      }
    } else {
      toast.error('Tài khoản đã trở thành đại lý.');
    }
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

  const buttonGroup = row => {
    const agent = row;
    const {
      user_id: id,
      agent_name,
      reviewed_date,
      commission_approved_at,
      phone,
      agent_type_id,
      parent_id,
      is_active
    } = agent;

    const buttons = [
      {
        nameButton: 'Xét duyệt',
        onClick: () => onReview(id, phone, agent_name, reviewed_date)
      },
      {
        nameButton: 'Hoa hồng',
        onClick: () =>
          onCommission(id, phone, agent_name, commission_approved_at)
      },
      {
        nameButton: 'Xóa',
        onClick: () => onDelete(id, phone, agent_name)
      },
      {
        nameButton: 'Quản lý tin',
        path: {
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
        isRouter: true
      },
      {
        nameButton: 'Hóa đơn',
        path: {
          pathname: '/invoices',
          hash: stringify({
            date_type: 'created',
            keyword: phone,
            keyword_type: 'phone',
            limit: 20,
            manage_by: 0,
            offset: 0,
            paygate_id: 0,
            start_date: new Date(curDate.setDate(curDate.getDate() - 30)),
            end_date: new Date(),
            status: 0
          })
        },
        isRouter: true
      },
      {
        nameButton: 'Cấp con',
        path: {
          pathname: '/agents/members',
          hash: stringify({ parent_id: id })
        },
        isRouter: true
      }
    ];

    if (phone) {
      buttons.push(
        {
          nameButton: 'Nạp tiền',
          path: {
            pathname: UrlConst.DepositCash,
            hash: stringify({ phone })
          },
          isRouter: true
        },
        {
          nameButton: 'Nạp chuyển khoản',
          path: {
            pathname: UrlConst.DepositBank,
            hash: stringify({ phone })
          },
          isRouter: true
        }
      );
    } else {
      buttons.push(
        {
          nameButton: 'Nạp tiền',
          onClick: () => {
            handleOpenPhone();
          }
        },
        {
          nameButton: 'Nạp chuyển khoản',
          onClick: () => {
            handleOpenPhone();
          }
        }
      );
    }

    if (!is_active) {
      buttons.push({
        nameButton: 'Gửi thông báo',
        onClick: () => onSendNotification(id)
      });
    }

    return buttons;
  };

  const renderActions = item => {
    const agent = item;
    const { user_id: id } = agent;

    return (
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="flex-end"
      >
        <CustomButton
          content="Sửa"
          sx={{ background: '#0096FF' }}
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
        />

        <CustomButton
          content="Thống kê"
          sx={{ background: '#47B5FF' }}
          onClick={clickStatisticAgent(agent)}
        />

        <SimpleButtonGroup buttonGroup={buttonGroup(item)} />
      </Stack>
    );
  };

  const renderContent = () => {
    return (
      <Stack
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems="center"
        justifyContent="center"
        marginTop={1}
      >
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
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

        {valueForFilterLocation !== undefined && (
          <Autocomplete
            id="city_id"
            name="city_id"
            options={[...defaultCity, ...cityItems]}
            value={valueForFilterLocation}
            renderInput={params => (
              <TextField {...params} label="Khu vực" variant="outlined" />
            )}
            getOptionLabel={option => option.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            size={defaultSize}
            style={!isMobile ? defaultSxFilterInput : defaultSx}
            onChange={(_event, newCity) => {
              if (newCity) {
                setValue('city_id', newCity.id);
              }
            }}
          />
        )}
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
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

        {valueForFilterNVCS !== undefined && (
          <Autocomplete
            size={defaultSize}
            id="manage_by_label"
            name="manage_by"
            options={[...defaultCompact, ...compacts]}
            value={valueForFilterNVCS}
            renderInput={params => (
              <TextField
                {...params}
                label="Nhân viên chăm sóc"
                variant="outlined"
              />
            )}
            getOptionLabel={option => option.user_name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            style={!isMobile ? defaultSxFilterInput : defaultSx}
            onChange={(_event, newCompactCpanels) => {
              if (newCompactCpanels) {
                setValue('manage_by', newCompactCpanels.id);
              }
            }}
            disabled={!is_operator}
          />
        )}

        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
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

        <DateFilterForm
          size={defaultSize}
          width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          direction="column"
          value={rangeDate}
          onChange={setRangeDate}
        />
      </Stack>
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
      { id: 'parent_phone', label: 'Đại lý cấp cha', minWidth: 30 },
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
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'right',
        headerAlign: 'center',
        render: item => {
          return renderActions(item);
        }
      }
    ],
    [commissionTypes]
  );

  const onClickAdvancedFilter = () => {
    setOpenAdvancedFilter(true);
  };

  const onClickCloseAdvancedFilter = () => {
    setOpenAdvancedFilter(false);
  };

  const renderAgentsManagerFilter = () => {
    return (
      <Stack mb={1}>
        {/* Dialofg */}
        <Dialog
          open={openAdvancedFilter}
          onClose={onClickCloseAdvancedFilter}
          fullWidth={isMobile ? false : true}
          fullScreen={isMobile ? true : false}
          scroll="body"
        >
          <Stack p="0 16px 0 16px">
            <DialogTitle sx={{ padding: '8px 16px' }}>
              <Stack
                spacing={2}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                {isMobile ? (
                  <ArrowBackIosIcon
                    onClick={onClickCloseAdvancedFilter}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : (
                  <div></div>
                )}

                <Typography
                  variant="h6"
                  sx={{ padding: '6px 8px' }}
                  fontWeight="bold"
                >
                  Bộ lọc
                </Typography>

                <Typography
                  component="span"
                  onClick={() => {
                    handleFilterModal(true);
                  }}
                  variant="subtitle1"
                  fontSize="16px"
                  sx={{
                    color: '#ff641e',
                    cursor: 'pointer'
                  }}
                >
                  Xóa bộ lọc
                </Typography>
              </Stack>
            </DialogTitle>

            <DialogContent sx={{ maxHeight: 450 }}>
              {renderContent()}
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center' }}>
              <CustomButton
                content="Áp dụng"
                width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
                onClick={() => {
                  handleFilterModal(false);
                }}
                sx={{ borderRadius: '24px' }}
              />
            </DialogActions>
          </Stack>
        </Dialog>
        {/* Basic fields and button open filter */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <EachRowFilterWrapper isMobile={isMobile}>
            {!isMobile && <FilterButton onClick={onClickAdvancedFilter} />}
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => setValue('keyword_type', v)}
              dataSource={keyword_types}
              sx={defaultSx}
              size={defaultSize}
            />

            <FormControl sx={defaultSx}>
              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Số ĐT, số hợp đồng"
                    variant="outlined"
                    size={defaultSize}
                    value={watch('keyword')}
                  />
                )}
              />
            </FormControl>

            <ButtonFilterWrapper>
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
                sx={isMobile ? { width: '35%' } : null}
              />
              <CustomButton
                theme="buttonCreateSm"
                content="Thêm mới"
                showOnlyStartIcon={isMobile}
                onClick={e => {
                  e.preventDefault();
                  router.push({
                    pathname: '/agents/add'
                  });
                }}
                sx={isMobile ? { width: '35%' } : null}
              />
              {isMobile && <FilterButton onClick={onClickAdvancedFilter} />}
            </ButtonFilterWrapper>
          </EachRowFilterWrapper>
        </form>
      </Stack>
    );
  };

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Tài khoản đại lý' }]} />
      }
    >
      {renderAgentsManagerFilter()}
      <BackdropLoading loading={loading} />
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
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

      {/** Dialog thông báo khi không có số điện thoại */}
      <Dialog open={openPhone} onClose={handleClosePhone}>
        <DialogTitle>Thông báo</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Thiếu số điện thoại không thể nạp tiền được.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePhone}>Thoát</Button>
        </DialogActions>
      </Dialog>
    </Page>
  );
};

export default memo(Agent);
