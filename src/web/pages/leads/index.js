import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Head from 'next/head';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import {
  dateOnlyFormat,
  formatDateTime,
  websites,
  DATE_RANGE_TYPES,
  FilterKeys,
  SiteIds
} from 'utils';
import {
  firstDay,
  lastDay,
  thirtyDaysAgo
} from 'components/common/date-filter/date';
import { Controller, useForm } from 'react-hook-form';
import FilterButton from 'components/common/filter-button';
import { leadsAction, userCpanelAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { parse, stringify } from 'query-string';
import * as yup from 'yup';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import CloseIcon from '@mui/icons-material/Close';
import RenderCardMobile from 'components/common/card-design';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LinkCustom from 'components/common/link-custom';
import { useRouter } from 'next/router';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultSxFilterInput = { width: 550 };
const convertedStatusId = 153;

const DateTypes = [
  { value: 'assigned', label: 'Ngày phân công chăm sóc' },
  { value: 'converted', label: 'Ngày chuyển đổi' },
  { value: 'created', label: 'Ngày tạo' },
  { value: 'updated', label: 'Ngày cập nhật' }
];

const AccountStatus = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Có tài khoản' },
  { value: 2, label: 'Chưa có tài khoản' }
];

const siteOptions = [{ value: 0, label: 'Tất cả' }, ...websites];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.CURRENT_MONTH,
  // Ngày default cho ô Ngày bắt đầu
  beginDate: formatDateTime(firstDay, dateOnlyFormat),
  // Ngày default cho ô Ngày ngày kết thúc
  endDate: formatDateTime(lastDay, dateOnlyFormat)
};

const schema = yup.object({
  phone: yup.string().matches(/(^$)||\d/, resources.common.phoneIsInvalidLength)
});

const defaultValues = {
  site_id: 0,
  status_id: 0,
  source_id: 0,
  date_type: DateTypes[0].value,
  account_status: AccountStatus[0].value,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  phone: '',
  offset: 0,
  limit: defaultLimit,
  is_self_assigned: false,
  is_service_free: false
};
const Leads = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const router = useRouter();

  const {
    leads,
    loading,
    message,
    total,
    statusLead,
    sourceLead,
    leadByPhone,
    getSuccess,
    assignedSuccess,
    unassignedSuccess
  } = useSelector(x => x.lead);
  const { self } = useSelector(state => state.user);
  const { getCpanel } = useSelector(state => state.userCpanel);

  const { result } = getCpanel;

  const [openFilter, setOpenFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [newStatusLead, setNewStatusLead] = useState();
  const [newSourceLead, setNewSourceLead] = useState();
  const [openSearch, setOpenSearch] = useState(false);
  const [isClear, setIsClear] = useState(false);
  const [valid, setValid] = useState(true);
  const [phoneForSearch, setPhoneForSearch] = useState('');
  const [openDelete, setOpenDelete] = useState(false);
  const [itemDelete, setItemDelete] = useState({});
  const [validDescription, setValidDescription] = useState(false);
  const [description, setDescription] = useState('');

  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    control,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { sales_lead, status, statusId, id } = parse(location.hash, {
    parseNumbers: true,
    parseBooleans: true
  });

  //---------Effects----------
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    fetchUserInfoCpanel();
  }, []);

  // Clean Message
  useEffect(() => {
    return () => {
      dispatch(leadsAction.cleanMessage());
    };
  }, []);

  //Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(leadsAction.cleanMessage());
    }
  }, [message]);

  // Get StatusLead & SourceLead
  useEffect(() => {
    dispatch(leadsAction.getStatusLead.request());
    dispatch(leadsAction.getSourceLead.request());
  }, []);

  useEffect(() => {
    if (statusLead) {
      const statusLeadWithAll = [{ value: 0, label: 'Tất cả' }, ...statusLead];
      setNewStatusLead(statusLeadWithAll);
    }
  }, [statusLead]);

  useEffect(() => {
    if (sourceLead) {
      const sourceLeadWithAll = [{ value: 0, label: 'Tất cả' }, ...sourceLead];
      setNewSourceLead(sourceLeadWithAll);
    }
  }, [sourceLead]);

  useEffect(() => {
    const data = getValues();

    if (result) {
      if (sales_lead) {
        reset({
          ...data,
          manage_data: { manage_id: result?.user_id }
        });

        setRangeDate({
          ...defaultRangeDate,
          beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
          endDate: formatDateTime(Date.now(), dateOnlyFormat),
          keyDate: DATE_RANGE_TYPES.FROM_TO
        });

        localStorage.setItem(
          FilterKeys.Leads,
          JSON.stringify({
            ...data,
            manage_data: { manage_id: result?.user_id },
            key_date: DATE_RANGE_TYPES.FROM_TO,
            start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
            end_date: formatDateTime(Date.now(), dateOnlyFormat)
          })
        );
      }

      if (status) {
        reset({
          ...data,
          manage_data: { manage_id: result?.user_id },
          status_id: statusId
        });

        setRangeDate({
          ...defaultRangeDate,
          beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
          endDate: formatDateTime(Date.now(), dateOnlyFormat),
          keyDate: DATE_RANGE_TYPES.FROM_TO
        });

        localStorage.setItem(
          FilterKeys.Leads,
          JSON.stringify({
            ...data,
            manage_data: { manage_id: result?.user_id },
            status_id: statusId,
            key_date: DATE_RANGE_TYPES.FROM_TO,
            start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
            end_date: formatDateTime(Date.now(), dateOnlyFormat)
          })
        );
      }
    }
  }, []);

  useEffect(() => {
    const data = getValues();
    if (id >= 0) {
      reset({
        ...data,
        manage_data: {
          manage_id: id,
          type: id == result?.user_id ? 0 : id == 0 ? 1 : 2
        }
      });

      setRangeDate({
        ...defaultRangeDate,
        beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
        endDate: formatDateTime(Date.now(), dateOnlyFormat),
        keyDate: DATE_RANGE_TYPES.FROM_TO
      });

      localStorage.setItem(
        FilterKeys.Leads,
        JSON.stringify({
          ...data,
          manage_data: { manage_id: id },
          key_date: DATE_RANGE_TYPES.FROM_TO,
          start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
          end_date: formatDateTime(Date.now(), dateOnlyFormat)
        })
      );
    }
  }, [id]);

  useEffect(() => {
    fetchDataFromLocationHash();
  }, []);

  useEffect(() => {
    if (description.length == 0) {
      setValidDescription(true);
    } else {
      setValidDescription(false);
    }
  }, [description]);

  useEffect(() => {
    const data = getValues();
    if (unassignedSuccess) {
      fetchData({ ...data, offset: 0 });
    }
  }, [unassignedSuccess]);

  useEffect(() => {
    const data = getValues();
    if (assignedSuccess) {
      fetchData({ ...data, offset: 0 });
    }
  }, [assignedSuccess]);

  //---------Functions---------

  const fetchData = (params, isTotal = true) => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    let builtParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };

    pushToUrl(builtParams);
    dispatch(leadsAction.getLeads.request(builtParams));

    if (isTotal) {
      dispatch(leadsAction.getTotalLeads.request(builtParams));
    }
  };

  const pushToUrl = params => {
    router.push(
      {
        pathname: '/leads',
        hash: stringify(params)
      },
      null,
      {
        shallow: true
      }
    );
  };

  const fetchDataFromLocationHash = () => {
    const dataLocationHash = parse(location.hash, { parseNumbers: true });
    const data = getValues();

    if (Object.entries(dataLocationHash).length > 0) {
      const params = {
        ...dataLocationHash,
        manage_data: {
          type: dataLocationHash?.manage_type,
          manage_id: dataLocationHash?.manage_id,
          manage_group_id: dataLocationHash?.manage_group_id
        }
      };
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataLocationHash.start_date,
        endDate: dataLocationHash.end_date,
        keyDate: dataLocationHash.key_date
      });
      reset({ ...data, ...params });
      fetchData({ ...data, ...params });
    } else {
      fetchData(data);
    }
  };

  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    if (!useDefault) {
      fetchData({ ...params, offset: 0 });
      setOpenFilter(false);
    }
  };

  const handleOpenModal = () => {
    setOpenFilter(true);
  };

  const handleCloseFilter = () => {
    setOpenFilter(false);
  };

  const handlePageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      manage_id: data.manage_data.manage_id,
      manage_group_id: data.manage_data.manage_group_id
    };
    return v => {
      fetchData({ ...params, offset: (v - 1) * defaultLimit }, false);
    };
  };

  const onSubmit = data => {
    fetchData({ ...data, offset: 0 });
  };

  const handleSourceUrl = item => {
    if (item.source_url) {
      return (
        <LinkCustom
          name={item.source_name}
          url={item.source_url}
          target="_blank"
        />
      );
    } else {
      return <>{item.source_name}</>;
    }
  };

  const fetchUserInfoCpanel = () => {
    dispatch(userCpanelAction.getCpanel.request({ user_id: self.id }));
  };

  const handleCloseOpenSearch = () => {
    setOpenSearch(false);
    setPhoneForSearch('');
    setIsClear(true);
  };

  const handleChangePhone = e => {
    const regexPhone = /^0[0-9]{9}/;
    setValid(regexPhone.test(e.target.value));
    setPhoneForSearch(e.target.value);
  };

  const handleSearch = () => {
    if (!valid) {
      return;
    } else {
      dispatch(leadsAction.getLeadByPhone.request({ phone: phoneForSearch }));
      setIsClear(false);
    }
  };

  const handleOpenSearch = () => {
    setOpenSearch(true);
    setIsClear(true);
  };

  const copyToClipboard = value => {
    navigator.clipboard.writeText(value);
  };

  const handleChangDescription = e => {
    setDescription(e.target.value);
  };

  const handleChangeClickPhone = item => {
    const { id, phone } = item;
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        <LinkCustom
          name={phone}
          url={'/leads/detail#' + stringify({ id: id })}
        />

        <IconButton
          onClick={() => copyToClipboard(phone)}
          sx={{ padding: isMobile ? 0 : 1 }}
        >
          <ContentCopyIcon />
        </IconButton>
      </Stack>
    );
  };

  const handleUrlWebsite = item => {
    const { site_id, user_id, site_name, phone } = item;

    if (user_id && user_id > 0) {
      return (
        <>
          <LinkCustom
            name={site_name}
            url={
              site_id === SiteIds.Muaban
                ? '/users#' + stringify({ phone: phone })
                : site_id === SiteIds.Mogi
                ? 'https://cpanel.mogi.vn/Agent/AddAgent/#' +
                  stringify({ profileId: user_id })
                : ''
            }
            target={`${site_id === SiteIds.Mogi ? '_blank' : ''}`}
          />
        </>
      );
    } else {
      return <a>{site_name}</a>;
    }
  };

  const handleAdd = () => {
    router.push({
      pathname: '/leads/add'
    });
  };

  const onHandleSelfAssigned = row => {
    dispatch(
      leadsAction.assignedLead.request({ id: row.id, site_id: row.site_id })
    );
  };

  const handleDelete = row => {
    if (!row.is_converted) {
      setValidDescription(false);
      setOpenDelete(true);
    } else {
      dispatch(
        leadsAction.unassignedLead.request({
          id: row.id,
          site_id: row.site_id
        })
      );
    }
    setItemDelete(row);
  };

  const onCancelDelete = () => {
    setOpenDelete(false);
    setValidDescription(false);
    setDescription('');
    setItemDelete({});
  };

  const onHandleDeleteSelfAssigned = () => {
    if (description.length == 0) {
      setValidDescription(true);
    } else if (description.length > 0) {
      dispatch(
        leadsAction.unassignedLead.request({
          id: itemDelete.id,
          site_id: itemDelete.site_id,
          description
        })
      );
      setDescription('');
      setOpenDelete(false);
    }
  };

  const renderActions = row => {
    return (
      <Stack
        direction={'row'}
        alignContent={'center'}
        spacing={1}
        justifyContent={'flex-end'}
      >
        {row.assigned_to_id == 0 &&
          row.is_hold == false &&
          row.status_id != convertedStatusId && (
            <CustomButton
              sx={{ background: '#0096FF' }}
              width={120}
              content=" Gán chăm sóc"
              onClick={() => onHandleSelfAssigned(row)}
            />
          )}
        {row.assigned_to_id == result?.user_id && row.is_hold == true && (
          <CustomButton
            sx={{ background: '#47B5FF' }}
            width={120}
            content="Gỡ chăm sóc"
            onClick={() => handleDelete(row)}
          />
        )}
      </Stack>
    );
  };

  //Columns
  const columns = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    {
      id: 'name',
      label: 'Tên liên hệ',
      minWidth: 150
    },
    {
      id: 'phone',
      label: 'Điện thoại',
      minWidth: 70,
      render: item => handleChangeClickPhone(item)
    },
    {
      id: 'site_name',
      label: 'Website',
      minWidth: 70,
      render: item => handleUrlWebsite(item)
    },
    {
      id: 'source_name',
      label: 'Nguồn Lead',
      minWidth: 120,
      render: item => handleSourceUrl(item)
    },
    {
      id: 'status_name',
      label: 'Trạng thái',
      minWidth: 150
    },
    { id: 'assigned_to_name', label: 'NVCS', minWidth: 70 },
    {
      id: 'assigned_at_display',
      label: 'Ngày chăm sóc',
      minWidth: 150
    },
    {
      id: 'fn',
      label: 'Thao tác',
      align: 'right',
      render: row => renderActions(row)
    }
  ];

  const titles = [
    {
      id: 'name',
      label: 'Tên liên hệ',
      minWidth: 100
    },
    {
      id: 'phone',
      label: 'Điện thoại',
      minWidth: 70,
      render: item => handleChangeClickPhone(item)
    },
    {
      id: 'site_name',
      label: 'Website',
      minWidth: 70,
      render: item => handleUrlWebsite(item)
    },
    {
      id: 'source_name',
      label: 'Nguồn Lead',
      minWidth: 70,
      render: item => handleSourceUrl(item)
    },
    { id: 'status_name', label: 'Trạng thái', minWidth: 70 },
    { id: 'assigned_total', label: 'Phân công', minWidth: 50 },
    { id: 'assigned_to_name', label: 'NVCS', minWidth: 70 },
    {
      id: 'assigned_at_display',
      label: 'Ngày chăm sóc',
      minWidth: 100
    },
    {
      id: 'fn',
      label: '',
      align: 'right',
      render: row => renderActions(row)
    }
  ];

  const renderContent = () => {
    return (
      <>
        <Stack
          direction="column"
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mt={1}
        >
          <SelectFilter
            label="Trạng thái"
            value={watch('status_id')}
            onChange={v => setValue('status_id', v)}
            dataSource={newStatusLead}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
            dataSource={AccountStatus}
            label="Tài khoản"
            onChange={v => setValue('account_status', v)}
            value={watch('account_status')}
          />

          <SelectFilter
            label="Nguồn"
            value={watch('source_id')}
            onChange={v => setValue('source_id', v)}
            dataSource={newSourceLead}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Websites"
            value={watch('site_id')}
            onChange={v => setValue('site_id', v)}
            dataSource={siteOptions}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
            dataSource={DateTypes}
            label="Loại thời gian"
            onChange={v => setValue('date_type', v)}
            value={watch('date_type')}
          />

          <FormControl>
            <DateFilterForm
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={'column'}
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          </FormControl>

          <Stack
            sx={{
              width: '100%'
            }}
            alignItems={isMobile ? 'center' : 'flex-start'}
          >
            <Controller
              name="is_service_free"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={
                          field.value.toString() == 'true' ? true : false
                        }
                      />
                    }
                    label="Có tin đăng miễn phí"
                  />
                </FormGroup>
              )}
            />
          </Stack>
        </Stack>
      </>
    );
  };

  const renderContentDelete = useMemo(() => {
    return (
      <Stack direction={'column'} spacing={1}>
        <div>
          Bạn có chắc muốn gỡ chăm sóc <i> Tên liên hệ {itemDelete?.name}</i>
        </div>

        <TextField
          label="Lý do gỡ"
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
          onChange={e => handleChangDescription(e)}
          value={description}
          error={validDescription}
          helperText={validDescription && 'Vui lòng nhập lý do!'}
        />
      </Stack>
    );
  }, [description, validDescription, isMobile, itemDelete?.name]);

  return (
    <>
      <Head>
        <title>Danh sách Leads</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Leads' }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openFilter}
            onClose={handleCloseFilter}
            onBackdropClick={false}
          >
            <Stack p="0 16px 0 16px">
              <DialogTitle sx={{ padding: '8px 16px' }}>
                <Stack
                  spacing={2}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {isMobile && (
                    <ArrowBackIosIcon
                      onClick={handleCloseFilter}
                      sx={{ cursor: 'pointer' }}
                    />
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
                    onClick={() => handleFilterModal(true)}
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
                  width={
                    !isMobile ? defaultSxFilterInput.width : defaultSx.width
                  }
                  onClick={() => {
                    handleFilterModal(false);
                  }}
                  sx={{ borderRadius: '24px' }}
                />
              </DialogActions>
            </Stack>
          </Dialog>

          <Stack
            direction={isMobile ? 'column' : 'row'}
            justifyContent="space-between"
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={!isMobile ? 'flex-start' : 'center'}
          >
            <Stack
              direction={isMobile ? 'column' : 'row'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems={!isMobile ? 'flex-start' : 'center'}
            >
              {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}

              <NVCSSelection
                value={watch('manage_data')}
                onChange={v => setValue('manage_data', v)}
                size={defaultSize}
                spacing={isMobile ? 1 : 2}
                direction={isMobile ? 'column' : 'row'}
                managerTypeSx={defaultSx}
                managerSx={defaultSx}
              />

              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    {...field}
                    label="Số điện thoại"
                    size={defaultSize}
                    sx={defaultSx}
                    error={!!errors.phone}
                    helperText={errors.phone ? errors.phone.message : ''}
                  />
                )}
              />

              <Controller
                name="is_self_assigned"
                control={control}
                render={({ field }) => (
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Checkbox
                          {...field}
                          checked={
                            field.value.toString() == 'true' ? true : false
                          }
                        />
                      }
                      label="Tự gán chăm sóc"
                    />
                  </FormGroup>
                )}
              />

              <Stack direction="row" spacing={3}>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />

                <CustomButton
                  content="Thêm mới"
                  onClick={handleAdd}
                  theme="buttonCreateSm"
                  showOnlyStartIcon={isMobile}
                />

                {isMobile && <FilterButton onClick={() => handleOpenModal()} />}
              </Stack>
            </Stack>

            <Stack direction="row">
              <CustomButton
                content="Tra cứu NVCS"
                theme="buttonSearchSm"
                onClick={() => handleOpenSearch()}
              />
            </Stack>
          </Stack>
        </form>

        {!isMobile ? (
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
          >
            <SimpleTable
              rows={leads}
              columns={columns}
              count={Math.ceil(total / defaultLimit)}
              page={1 + Math.floor(watch('offset') / defaultLimit)}
              total={total}
              onPageChange={handlePageChange()}
            />
          </Box>
        ) : (
          <div style={{ marginTop: '8px' }}>
            <RenderCardMobile
              values={leads}
              titles={titles}
              count={Math.ceil(total / defaultLimit)}
              page={1 + Math.floor(watch('offset') / defaultLimit)}
              onPageChange={handlePageChange()}
            />
          </div>
        )}
      </Page>

      {/** Popup Tra cứu NVCS */}
      <Dialog
        open={openSearch}
        onClose={handleCloseOpenSearch}
        sx={{ zIndex: 101 }}
      >
        <DialogTitle>
          Tra cứu NVCS
          <IconButton
            aria-label="close"
            onClick={handleCloseOpenSearch}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8
            }}
          >
            <CloseIcon />
          </IconButton>
          <Stack spacing={2} mt={2} direction="row">
            <TextField
              label="Số điện thoại"
              sx={defaultSx}
              size={defaultSize}
              onChange={e => handleChangePhone(e)}
              value={phoneForSearch}
              error={!valid}
              helperText={!valid && resources.common.phoneIsInvalidLength}
            />

            <CustomButton
              content="Tìm kiếm"
              onClick={handleSearch}
              theme="buttonSearchSm"
            />

            <CustomButton
              content="Thêm mới"
              onClick={handleAdd}
              theme="buttonCreateSm"
            />
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ overflow: 'auto', maxHeight: '250px' }}>
          {getSuccess && !isClear && (
            <>
              {leadByPhone &&
                leadByPhone.map((item, index) => {
                  return (
                    <Stack p={1} key={index}>
                      <Typography>Nguồn Lead: {item.source_name}</Typography>
                      <Typography>Trạng thái: {item.status_name}</Typography>
                      <Typography>NVCS: {item.assigned_to_name}</Typography>
                      <Typography>
                        Ngày chăm sóc: {item.assigned_at_display}
                      </Typography>
                      <Typography>
                        Ngày cập nhật: {item.updated_display}
                      </Typography>
                      <Divider />
                    </Stack>
                  );
                })}
            </>
          )}
        </DialogContent>
      </Dialog>

      {openDelete && (
        <Confirmation
          title="Xác nhận gỡ"
          content={renderContentDelete}
          onConfirm={onHandleDeleteSelfAssigned}
          onCancel={onCancelDelete}
          open={openDelete}
        />
      )}
    </>
  );
};

export default Leads;
