import { Fragment, useEffect, useState } from 'react';
import {
  Stack,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Box as BoxMui,
  IconButton,
  Tab,
  TableContainer,
  Table,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  FormControlLabel,
  Checkbox,
  Tooltip
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  Textarea
} from 'components/common';
import { Box, BreadCrumb, Page, Text } from 'components/layout/common';
import {
  cdrsAction,
  classifiedAction,
  invoiceAction,
  leadsAction,
  taskTypeStatusAction,
  transAction,
  userTaskAction
} from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import {
  SiteIds,
  defaultDateFormat,
  defaultDateTimeFormat,
  formatCurrency,
  formatDateTime
} from 'utils';
import { parse, stringify } from 'query-string';
import Head from 'next/head';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import styled from 'styled-components';
import { useIsMobile } from 'hooks';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PhoneIcon from '@mui/icons-material/Phone';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import LinkCustom from 'components/common/link-custom';
import { getAfterDate } from 'components/common/date-filter/date';
import { format } from 'date-fns';
import VideoFileOutlinedIcon from '@mui/icons-material/VideoFileOutlined';
import Link from 'next/dist/client/link';

const defaultSize = 'small';
const defaultLimit = 5;
const Transfer = 153;
const color = '#1976d2';
const uppercase = 'capitalize';

const FontStyleTitle = styled(Typography)`
  color: #8b7e74;
`;

const FontStyleContent = styled.span`
  color: black;
`;

const defaultTransfer = [{ value: 153, label: 'Được chuyển đổi' }];

const defaultValues = {
  title: '',
  task_type_id: '',
  task_status_id: '',
  content: '',
  is_alert: false,
  remind_at: '',
  remind_days: 7,
  lead_status_id: 0
};

const schema = yup.object().shape({
  title: yup.string().required('Bạn chưa nhập tiêu đề'),
  task_type_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn Loại công việc'),
  task_status_id: yup.string().nullable().required('Bạn chưa chọn Trạng thái'),
  remind_days: yup
    .number()
    .typeError('Bạn chưa nhập số ngày hoặc Bạn phải nhập số')
    .max(99, 'Tối đa 99 ngày')
});

const UserTasks = () => {
  // Init.
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    lead,
    statusLead,
    message: leadMessage,
    fetchLeadSuccess
  } = useSelector(state => state.lead);
  const {
    userTasks,
    total,
    isAddFailed,
    message: userTaskMessage,
    addedSuccess,
    loading
  } = useSelector(state => state.userTask);
  const { taskTypes, taskStatus } = useSelector(state => state.taskTypeStatus);
  const { getLatestTransaction } = useSelector(x => x.trans);
  const { getLatestInvoices } = useSelector(x => x.invoice);
  const { getLatestClassifieds } = useSelector(x => x.classified);
  const { callDetailRecordsByPhone } = useSelector(state => state.cdrs);

  const {
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    formState: { isSubmitting, isDirty, errors },
    clearErrors
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const [idLead, setIdLead] = useState();
  const [isDisabled, setIsDisable] = useState(false);
  const [statusLeadsFilter, setStatusLeadsFilter] = useState([]);
  const [tabs, setTabs] = useState('trans');

  const { id } = parse(location.hash, { parseNumbers: true });

  // Effects.
  useEffect(() => {
    return () => dispatch(leadsAction.cleanGetLead());
  }, []);

  useEffect(() => {
    dispatch(leadsAction.cleanGetLead());
  }, []);

  useEffect(() => {
    if (location.hash) {
      if (id) {
        setIdLead(id);
        getUserTasks({ id: id, offset: 0, limit: defaultLimit });
        getLead(id);
      }
    }
  }, []);

  useEffect(() => {
    dispatch(leadsAction.getStatusLead.request());
    dispatch(taskTypeStatusAction.getTaskTypes.request({ is_lead: true }));
  }, []);

  // Get user_tasks message.
  useEffect(() => {
    if (addedSuccess) {
      reset({ ...defaultValues });
      getUserTasks({ id: lead.id, offset: 0, limit: defaultLimit });
      getLead(id);
      if (userTaskMessage.content) {
        const { content, type } = userTaskMessage;
        toast(content, { type });
        handleClean();
      }
    }
  }, [addedSuccess]);

  useEffect(() => {
    if (isAddFailed) {
      if (userTaskMessage.content) {
        const { content, type } = userTaskMessage;
        toast(content, { type });
        handleClean();
      }
    }
  }, [isAddFailed]);

  // Get lead message.
  useEffect(() => {
    if (leadMessage.content) {
      const { content, type } = leadMessage;
      toast(content, { type });
      handleClean();
    }
  }, [leadMessage]);

  useEffect(() => {
    if (watch('is_alert')) {
      setValue('remind_days', 7);
    } else {
      setValue('remind_days', 0);
      clearErrors('remind_days');
    }
  }, [watch('is_alert')]);

  useEffect(() => {
    if (lead?.status_id) {
      setValue('lead_status_id', lead.status_id);

      if (lead?.status_id === Transfer) {
        setIsDisable(true);
      } else {
        setIsDisable(false);
      }
    }
  }, [lead]);

  useEffect(() => {
    if (statusLead) {
      const filterStatusLead = statusLead.filter(
        item => item.value !== Transfer
      );
      setStatusLeadsFilter(filterStatusLead);
    }
  }, [statusLead]);

  useEffect(() => {
    if (fetchLeadSuccess) {
      if (lead.site_id) {
        fetchLatestData(
          'classifieds',
          lead.user_id,
          lead.site_id,
          lead.refer_id
        );
        fetchLatestData('trans', lead.user_id, lead.site_id);
        fetchLatestData('invoices', lead.user_id, lead.site_id);
      }
    }
  }, [lead]);

  useEffect(() => {
    if (fetchLeadSuccess) {
      dispatch(
        cdrsAction.getCallDetailRecordsByPhone.request({
          extension: lead.assigned_extension,
          phone: lead.phone
        })
      );
    }
  }, [lead]);

  // Functions.
  const getLead = id => {
    dispatch(leadsAction.getLead.request({ id }));
  };
  const getUserTasks = ({ id, limit, offset, isTotal = true }) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

    dispatch(
      userTaskAction.getUserTasks.request({
        lead_id: id,
        limit,
        offset
      })
    );
    if (isTotal) {
      dispatch(userTaskAction.getTotalUserTasks.request({ lead_id: id }));
    }
  };
  const onSubmit = (data, e) => {
    e.preventDefault();
    dispatch(
      userTaskAction.addUserTask.request({
        ...data,
        site_id: lead.site_id,
        source_id: lead.source_id,
        user_id: lead.user_id,
        phone: lead.phone,
        full_name: lead.name,
        lead_id: idLead
      })
    );
  };

  const handleClean = () => {
    dispatch(userTaskAction.cleanMessage());
    dispatch(leadsAction.cleanMessage());
  };

  const onTaskTypeChange = (v, field) => {
    if (v) {
      dispatch(taskTypeStatusAction.getTaskStatus.request({ id: v }));
    }
    setValue('task_status_id', '');
    setValue('task_type_id', v);
    field.onChange(v);
  };

  const handleCall = (id, phone) => {
    dispatch(leadsAction.click2call.request({ id: id, phone: phone }));
  };

  const handleCopy = value => {
    navigator.clipboard.writeText(value);
  };

  const fetchLatestData = (type, userId, siteId, referId) => {
    if (type == 'classifieds') {
      if (!referId || referId === '') referId = 0;
      dispatch(
        classifiedAction.getLatestClassifieds.request({
          user_id: userId,
          site_id: siteId,
          refer_id: referId
        })
      );
    } else if (type == 'trans') {
      dispatch(
        transAction.getLatestTransaction.request({
          user_id: userId,
          site_id: siteId
        })
      );
    } else if (type == 'invoices') {
      dispatch(
        invoiceAction.getLatestInvoices.request({
          user_id: userId,
          site_id: siteId
        })
      );
    }
  };

  const NotData = ({ sx }) => {
    return (
      <>
        <Typography
          variant="subtitle1"
          align="center"
          sx={
            !isMobile && {
              ...sx,
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)'
            }
          }
        >
          Không có dữ liệu
        </Typography>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>Chi tiết Leads</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Leads', uri: '/leads' },
              { label: 'Chi tiết Leads' }
            ]}
          />
        }
      >
        <Stack direction="column">
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 0, sm: 2, md: 2 }}
          >
            <Box
              fullWidth
              style={{
                width: isMobile ? '100%' : '40%',
                marginBottom: isMobile && 0
              }}
            >
              <Stack spacing={{ xs: 1, sm: 2, md: 2 }} direction="column">
                <h2>Thông tin lead</h2>
                <FontStyleTitle>
                  Trạng thái:{' '}
                  <span style={{ color: 'green' }}>{lead.status_name}</span>
                </FontStyleTitle>

                <FontStyleTitle>
                  Thời gian chuyển đổi:{' '}
                  <FontStyleContent>
                    {formatDateTime(lead.converted_at)}
                  </FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  Nguồn: <FontStyleContent>{lead.source_name}</FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  Website: <FontStyleContent>{lead.site_name}</FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  Họ và tên: <FontStyleContent>{lead.name}</FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  Điện thoại:{' '}
                  <IconButton onClick={() => handleCall(lead.id, lead.phone)}>
                    <PhoneIcon />
                  </IconButton>
                  <Tooltip title="Bấm để gọi">
                    <FontStyleContent
                      style={{ color: color, cursor: 'pointer' }}
                      onClick={() => handleCall(lead.id, lead.phone)}
                    >
                      <a>{lead.phone}</a>
                    </FontStyleContent>
                  </Tooltip>
                  <IconButton onClick={() => handleCopy(lead.phone)}>
                    <ContentCopyIcon />
                  </IconButton>
                </FontStyleTitle>

                <FontStyleTitle>
                  Email: <FontStyleContent>{lead.email}</FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  NVCS:{' '}
                  <FontStyleContent>{lead.assigned_to_name}</FontStyleContent>
                </FontStyleTitle>

                <FontStyleTitle>
                  Thời gian phân công:{' '}
                  <FontStyleContent>
                    {formatDateTime(lead.assigned_at)}
                  </FontStyleContent>
                </FontStyleTitle>
              </Stack>
            </Box>

            <Box fullWidth style={{ width: isMobile ? '100%' : '60%' }}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <h2>Hoạt động</h2>
                <Stack
                  direction="column"
                  spacing={{ xs: 1, sm: 2, md: 2 }}
                  mt={1}
                >
                  <Stack
                    direction={isMobile ? 'column' : 'row'}
                    spacing={{ xs: 1, sm: 2, md: 2 }}
                  >
                    <Controller
                      name="task_type_id"
                      control={control}
                      render={({ field }) => (
                        <ComboBox
                          {...field}
                          labelAttribute="name"
                          valueAttribute="id"
                          options={taskTypes}
                          label="Loại công việc"
                          isOptionEqualToValue={(option, value) =>
                            option.id === value.id
                          }
                          onChange={v => onTaskTypeChange(v, field)}
                          fullWidth
                          size={defaultSize}
                          error={!!errors?.task_type_id}
                          helperText={
                            errors.task_type_id
                              ? errors.task_type_id?.message
                              : ''
                          }
                        />
                      )}
                    />

                    <Controller
                      name="task_status_id"
                      control={control}
                      render={({ field }) => (
                        <ComboBox
                          {...field}
                          labelAttribute="name"
                          valueAttribute="id"
                          options={taskStatus}
                          label="Trạng thái công việc"
                          isOptionEqualToValue={(option, value) =>
                            option.id === value.id
                          }
                          fullWidth
                          size={defaultSize}
                          error={!!errors?.task_status_id}
                          helperText={
                            errors.task_status_id
                              ? errors.task_status_id?.message
                              : ''
                          }
                        />
                      )}
                    />
                  </Stack>

                  <Stack
                    direction={isMobile ? 'column' : 'row'}
                    spacing={{ xs: 1, sm: 2, md: 2 }}
                  >
                    <Controller
                      name="lead_status_id"
                      control={control}
                      render={({ field }) => (
                        <ComboBox
                          {...field}
                          labelAttribute="label"
                          valueAttribute="value"
                          options={
                            lead?.status_id !== Transfer
                              ? statusLeadsFilter
                              : defaultTransfer
                          }
                          label="Trạng thái Leads"
                          isOptionEqualToValue={(option, value) =>
                            option.value === value.value
                          }
                          fullWidth
                          size={defaultSize}
                        />
                      )}
                    />

                    <Controller
                      name="title"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Tiêu đề"
                          size={defaultSize}
                          error={!!errors?.title}
                          helperText={errors.title ? errors.title?.message : ''}
                          inputProps={{ maxLength: 50 }}
                          fullWidth
                        />
                      )}
                    />
                  </Stack>

                  <Textarea
                    label="Mô tả"
                    minRows={7}
                    variant="outlined"
                    width={'100%'}
                    sx={{ background: 'white' }}
                    value={watch('content')}
                    onChange={e => setValue('content', e.target.value)}
                  />

                  <Stack
                    direction="row"
                    alignItems="center"
                    style={{ width: '50%' }}
                  >
                    <FormControlLabel
                      sx={{ marginRight: '5px' }}
                      control={
                        <Controller
                          name="is_alert"
                          control={control}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              checked={field.value}
                              onChange={e => field.onChange(e.target.checked)}
                              inputProps={{ 'aria-label': 'controlled' }}
                              sx={{ width: 50 }}
                            />
                          )}
                        />
                      }
                      label="Nhắc nhở tôi"
                    />

                    {watch('is_alert') && (
                      <Stack
                        direction="row"
                        justifyContent="center"
                        alignItems="center"
                        spacing={1}
                      >
                        <Typography>sau</Typography>
                        <Controller
                          name="remind_days"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              sx={{ width: 45, background: 'white' }}
                              size={defaultSize}
                              error={!!errors?.remind_days}
                              inputProps={{ maxLength: 2 }}
                            />
                          )}
                        />
                        <Typography>ngày</Typography>
                        <Typography>
                          (
                          {formatDateTime(
                            getAfterDate(watch('remind_days')),
                            defaultDateFormat
                          )}
                          )
                        </Typography>
                      </Stack>
                    )}
                  </Stack>

                  <Typography
                    sx={{ textAlign: 'left', background: 'white' }}
                    color="red"
                  >
                    {errors.remind_days?.message}
                  </Typography>

                  <CustomButton
                    type="submit"
                    content="Lưu"
                    disabled={isDisabled || !isDirty || isSubmitting}
                  />
                </Stack>
              </form>
            </Box>
          </Stack>

          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 0, sm: 2, md: 2 }}
            sx={{ minHeight: !isMobile && 500 }}
          >
            {isMobile ? (
              <Stack spacing={{ xs: 0, sm: 2, md: 2 }}>
                <Box fullWidth style={{ position: 'relative' }}>
                  <Typography variant="h5">Giao dịch</Typography>
                  {getLatestTransaction.length > 0 ? (
                    <>
                      {getLatestTransaction.map((item, index) => (
                        <>
                          <Stack key={index} ml={2} p={1}>
                            <Typography>STT: {index + 1}</Typography>
                            <Typography>Mã GD: {item.code}</Typography>
                            <Typography>
                              Ngày GD:{' '}
                              {formatDateTime(
                                item.tran_date,
                                defaultDateFormat
                              )}
                            </Typography>
                            <Typography>
                              Loại GD: {item.tran_type_name}
                            </Typography>
                            <Typography>
                              TKC: {formatCurrency(item.amount)} - KM:{' '}
                              {formatCurrency(item.bonus)}
                            </Typography>
                            {index !== getLatestTransaction.length ? (
                              <Divider sx={{ marginTop: 2 }} />
                            ) : null}
                          </Stack>
                        </>
                      ))}

                      <LinkCustom
                        name="Xem tất cả"
                        url={
                          `/trans#` +
                          stringify({
                            phone: lead.phone,
                            site_id: lead.site_id
                          })
                        }
                        isSeeAll={true}
                      />
                    </>
                  ) : (
                    <NotData />
                  )}
                </Box>

                <Box fullWidth style={{ position: 'relative' }}>
                  <Typography variant="h5">Hóa đơn</Typography>
                  {getLatestInvoices.length > 0 ? (
                    <>
                      {getLatestInvoices.map((item, index) => (
                        <>
                          <Stack key={index} ml={2} p={1}>
                            <Typography>STT: {index + 1}</Typography>
                            <Typography>Mã hóa đơn: {item.code}</Typography>
                            <Typography>
                              Mã tin: {item.classified_id}
                            </Typography>
                            <Typography>
                              Số tiền: {formatCurrency(item.amount)}
                            </Typography>
                            <Typography>
                              Ngày tạo:{' '}
                              {formatDateTime(item.created, defaultDateFormat)}
                            </Typography>
                            {index !== getLatestInvoices.length ? (
                              <Divider sx={{ marginTop: 2 }} />
                            ) : null}
                          </Stack>
                        </>
                      ))}

                      <LinkCustom
                        name="Xem tất cả"
                        url={
                          lead.site_id == SiteIds.Muaban
                            ? `/invoices#` + stringify({ keyword: lead.phone })
                            : 'https://cpanel.mogi.vn/Service/InvoiceList'
                        }
                        isSeeAll={true}
                        target={lead.site_id == SiteIds.Muaban ? '' : '_blank'}
                      />
                    </>
                  ) : (
                    <NotData />
                  )}
                </Box>

                <Box fullWidth style={{ position: 'relative' }}>
                  <Typography variant="h5">Tin đăng</Typography>
                  {getLatestClassifieds.length > 0 ? (
                    <>
                      {getLatestClassifieds &&
                        getLatestClassifieds.map((item, index) => (
                          <>
                            <Stack key={index} ml={2} p={1}>
                              <Typography>STT: {index + 1}</Typography>
                              <Typography>
                                Mã tin:{' '}
                                {item.url ? (
                                  <LinkCustom
                                    name={item.id}
                                    url={item.url}
                                    target="_blank"
                                  />
                                ) : (
                                  <>{item.id}</>
                                )}
                              </Typography>
                              <Text $line={1}>
                                <Typography>Tiêu đề: {item.title}</Typography>
                              </Text>
                              <Typography>
                                Dịch vụ:{' '}
                                {item.service_name
                                  ? item.service_name
                                  : 'Không có'}
                              </Typography>
                              {item.publish_at && (
                                <Typography>
                                  Ngày hiển thị:{' '}
                                  {formatDateTime(
                                    item.publish_at,
                                    defaultDateFormat
                                  )}
                                </Typography>
                              )}
                              {item.service_start && (
                                <Typography>
                                  Dịch vụ từ:{' '}
                                  {formatDateTime(
                                    item.service_start,
                                    defaultDateFormat
                                  )}
                                </Typography>
                              )}
                              {item.service_end && (
                                <Typography>
                                  Dịch vụ đến:{' '}
                                  {formatDateTime(
                                    item.service_end,
                                    defaultDateFormat
                                  )}
                                </Typography>
                              )}
                              {index !== getLatestClassifieds.length ? (
                                <Divider sx={{ marginTop: 2 }} />
                              ) : null}
                            </Stack>
                          </>
                        ))}

                      <LinkCustom
                        name="Xem tất cả"
                        url={
                          lead.site_id == SiteIds.Muaban
                            ? `/classifieds#` +
                              stringify({ user_id: lead.user_id })
                            : 'https://cpanel.mogi.vn/property/propertylistview'
                        }
                        isSeeAll={true}
                        target={lead.site_id == SiteIds.Muaban ? '' : '_blank'}
                      />
                    </>
                  ) : (
                    <NotData />
                  )}
                </Box>

                <Box fullWidth style={{ position: 'relative' }}>
                  <Typography variant="h5">Gọi điện</Typography>
                  {callDetailRecordsByPhone.length > 0 ? (
                    <>
                      {callDetailRecordsByPhone &&
                        callDetailRecordsByPhone.map((item, index) => (
                          <>
                            <Stack key={index} ml={2} p={1}>
                              <Typography>STT: {index + 1}</Typography>
                              <Typography>
                                User Name: {item.ext_user_name}
                              </Typography>
                              <Typography>Số khách: {item.phone}</Typography>
                              <Typography>
                                Ghi âm:{' '}
                                {item.recording_url ? (
                                  <Link href={`${item.recording_url}`}>
                                    <VideoFileOutlinedIcon />
                                  </Link>
                                ) : (
                                  ''
                                )}
                              </Typography>
                              <Typography>
                                Thời gian gọi: {item.time_started_display}
                              </Typography>
                              <Typography>
                                Thời gian thoại (s): {item.bill_seconds}
                              </Typography>
                              <Typography>
                                Loại cuộc gọi: {item.direction}
                              </Typography>
                              <Typography>
                                Trạng thái: {item.status_name}
                              </Typography>
                              <Typography>Ứng dụng: {item.app}</Typography>
                              <Typography>Từ số: {item.from_phone}</Typography>
                              <Typography>Tới số: {item.to_phone}</Typography>

                              {index !== callDetailRecordsByPhone.length ? (
                                <Divider sx={{ marginTop: 2 }} />
                              ) : null}
                            </Stack>
                          </>
                        ))}

                      <LinkCustom
                        name="Xem tất cả"
                        url={
                          `/cdrs#` +
                          stringify({
                            keyword: lead.phone,
                            keyword_type: 'phone'
                          })
                        }
                        isSeeAll={true}
                        target="_blank"
                      />
                    </>
                  ) : (
                    <NotData />
                  )}
                </Box>
              </Stack>
            ) : (
              <Box fullWidth style={{ width: '40%' }}>
                <TabContext value={tabs}>
                  <BoxMui
                    sx={{
                      borderBottom: 1,
                      borderColor: 'divider'
                    }}
                  >
                    <TabList onChange={(e, newValue) => setTabs(newValue)}>
                      <Tab
                        label="Giao dịch"
                        value="trans"
                        sx={{ textTransform: uppercase }}
                      />
                      <Tab
                        label="Hóa đơn"
                        value="invoices"
                        sx={{ textTransform: uppercase }}
                      />
                      <Tab
                        label="Tin đăng"
                        value="classifieds"
                        sx={{ textTransform: uppercase }}
                      />
                      <Tab
                        label="Gọi điện"
                        value="calls"
                        sx={{ textTransform: uppercase }}
                      />
                    </TabList>
                  </BoxMui>

                  <TabPanel
                    value="trans"
                    sx={{ position: 'relative', height: '100%' }}
                  >
                    {getLatestTransaction.length > 0 ? (
                      <>
                        <TableContainer sx={{ mb: 2 }}>
                          <Table>
                            <TableHead>
                              <TableCell>STT</TableCell>
                              <TableCell>Mã GD</TableCell>
                              <TableCell>Ngày GD</TableCell>
                              <TableCell>Loại GD</TableCell>
                              <TableCell>Số tiền</TableCell>
                            </TableHead>

                            <TableBody>
                              {getLatestTransaction.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>{item.code}</TableCell>
                                  <TableCell>
                                    {formatDateTime(
                                      item.tran_date,
                                      defaultDateFormat
                                    )}
                                  </TableCell>
                                  <TableCell>{item.tran_type_name}</TableCell>
                                  <TableCell>
                                    TKC: {formatCurrency(item.amount)} <br />{' '}
                                    KM: {formatCurrency(item.bonus)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>

                        <LinkCustom
                          name="Xem tất cả"
                          url={
                            `/trans#` +
                            stringify({
                              phone: lead.phone,
                              site_id: lead.site_id
                            })
                          }
                          isSeeAll={true}
                        />
                      </>
                    ) : (
                      <NotData />
                    )}
                  </TabPanel>

                  <TabPanel
                    value="invoices"
                    sx={{ position: 'relative', height: '100%' }}
                  >
                    {getLatestInvoices.length > 0 ? (
                      <>
                        <TableContainer sx={{ mb: 2 }}>
                          <Table>
                            <TableHead>
                              <TableCell>STT</TableCell>
                              <TableCell>Mã hóa đơn</TableCell>
                              <TableCell>Mã tin</TableCell>
                              <TableCell>Số tiền</TableCell>
                              <TableCell>Ngày tạo</TableCell>
                            </TableHead>

                            <TableBody>
                              {getLatestInvoices.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>{item.code}</TableCell>
                                  <TableCell>{item.classified_id}</TableCell>
                                  <TableCell>
                                    {formatCurrency(item.amount)}
                                  </TableCell>
                                  <TableCell>
                                    {formatDateTime(
                                      item.created,
                                      defaultDateFormat
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>

                        <LinkCustom
                          name="Xem tất cả"
                          url={
                            lead.site_id == SiteIds.Muaban
                              ? `/invoices#` +
                                stringify({ keyword: lead.phone })
                              : 'https://cpanel.mogi.vn/Service/InvoiceList'
                          }
                          isSeeAll={true}
                          target={
                            lead.site_id == SiteIds.Muaban ? '' : '_blank'
                          }
                        />
                      </>
                    ) : (
                      <NotData />
                    )}
                  </TabPanel>

                  <TabPanel
                    value="classifieds"
                    sx={{ position: 'relative', height: '100%' }}
                  >
                    {getLatestClassifieds.length > 0 ? (
                      <>
                        <TableContainer sx={{ mb: 2 }}>
                          <Table>
                            <TableHead>
                              <TableCell>STT</TableCell>
                              <TableCell>Mã tin</TableCell>
                              <TableCell>Dịch vụ</TableCell>
                              <TableCell>Tiêu đề</TableCell>
                            </TableHead>

                            <TableBody>
                              {getLatestClassifieds.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>
                                    {item.url ? (
                                      <LinkCustom
                                        name={item.id}
                                        url={item.url}
                                        target="_blank"
                                      />
                                    ) : (
                                      <>{item.id}</>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {item.service_name
                                      ? item.service_name
                                      : 'Không có'}
                                  </TableCell>
                                  <TableCell>
                                    <Text $line={1}>{item.title}</Text>
                                    {item.publish_at && (
                                      <Text>
                                        Ngày hiển thị:
                                        {format(
                                          new Date(item.publish_at),
                                          defaultDateTimeFormat
                                        )}
                                      </Text>
                                    )}
                                    {item.service_start && (
                                      <Text>
                                        Dịch vụ từ:
                                        {format(
                                          new Date(item.service_start),
                                          defaultDateTimeFormat
                                        )}
                                      </Text>
                                    )}
                                    {item.service_end && (
                                      <Text>
                                        Dịch vụ đến:
                                        {format(
                                          new Date(item.service_end),
                                          defaultDateTimeFormat
                                        )}
                                      </Text>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>

                        <LinkCustom
                          name="Xem tất cả"
                          url={
                            lead.site_id == SiteIds.Muaban
                              ? `/classifieds#` +
                                stringify({ user_id: lead.user_id })
                              : 'https://cpanel.mogi.vn/property/propertylistview'
                          }
                          isSeeAll={true}
                          target={
                            lead.site_id == SiteIds.Muaban ? '' : '_blank'
                          }
                        />
                      </>
                    ) : (
                      <NotData />
                    )}
                  </TabPanel>

                  <TabPanel
                    value="calls"
                    sx={{ position: 'relative', height: '100%' }}
                  >
                    {callDetailRecordsByPhone.length > 0 ? (
                      <>
                        <TableContainer sx={{ mb: 2 }}>
                          <Table>
                            <TableHead>
                              <TableCell>STT</TableCell>
                              <TableCell>User Name</TableCell>
                              <TableCell>Số khách</TableCell>
                              <TableCell>Ghi âm</TableCell>
                              <TableCell>Thời gian gọi</TableCell>
                              <TableCell>Thời gian thoại (s)</TableCell>
                              <TableCell>Loại cuộc gọi</TableCell>
                              <TableCell>Trạng thái</TableCell>
                              <TableCell>Ứng dụng</TableCell>
                              <TableCell>Từ số</TableCell>
                              <TableCell>Tới số</TableCell>
                            </TableHead>

                            <TableBody>
                              {callDetailRecordsByPhone.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>{item.ext_user_name}</TableCell>
                                  <TableCell>{item.phone}</TableCell>
                                  <TableCell>
                                    {item.recording_url ? (
                                      <Link href={`${item.recording_url}`}>
                                        <VideoFileOutlinedIcon />
                                      </Link>
                                    ) : (
                                      ''
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {item.time_started_display}
                                  </TableCell>
                                  <TableCell>{item.bill_seconds}</TableCell>
                                  <TableCell>{item.direction}</TableCell>
                                  <TableCell>{item.status_name}</TableCell>
                                  <TableCell>{item.app}</TableCell>
                                  <TableCell>{item.from_phone}</TableCell>
                                  <TableCell>{item.to_phone}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>

                        <LinkCustom
                          name="Xem tất cả"
                          url={
                            `/cdrs#` +
                            stringify({
                              keyword: lead.phone,
                              keyword_type: 'phone'
                            })
                          }
                          isSeeAll={true}
                          target="_blank"
                        />
                      </>
                    ) : (
                      <NotData />
                    )}
                  </TabPanel>
                </TabContext>
              </Box>
            )}

            <Box
              fullWidth
              style={{
                width: isMobile ? '100%' : '60%',
                position: 'relative'
              }}
            >
              <Typography variant="h5">Lịch sử hoạt động ({total})</Typography>
              {userTasks.length > 0 ? (
                <>
                  <List>
                    {userTasks.map((task, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={task.title}
                          secondary={
                            <Fragment>
                              <Typography
                                sx={{ display: 'inline' }}
                                component="span"
                                variant="body2"
                                color="text.primary"
                              >
                                {formatDateTime(task.created)} bởi&nbsp;
                              </Typography>
                              {task.manage_by} <br />
                              <Typography
                                sx={{ display: 'inline' }}
                                component="span"
                                variant="body2"
                                color="text.primary"
                              >
                                {task.content}
                              </Typography>
                              {index !== userTasks.length ? (
                                <Divider sx={{ marginTop: 2 }} />
                              ) : null}
                            </Fragment>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>

                  <LinkCustom
                    name="Xem tất cả"
                    url={
                      `/user-task#` +
                      stringify({
                        lead_id: idLead,
                        phone: lead.phone,
                        site_id: lead.site_id,
                        source_id: lead.source_id,
                        status_id: lead.status_id,
                        is_lead: true
                      })
                    }
                    isSeeAll={true}
                  />
                </>
              ) : (
                <NotData />
              )}
            </Box>
          </Stack>
        </Stack>
      </Page>
    </>
  );
};

export default UserTasks;
