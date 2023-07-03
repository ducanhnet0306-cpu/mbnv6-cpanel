import { Fragment, useEffect, useState } from 'react';
import {
  Stack,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  IconButton
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  Textarea
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  leadsAction,
  taskTypeStatusAction,
  userTaskAction
} from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import { formatDateTime } from 'utils';
import { parse, stringify } from 'query-string';
import Head from 'next/head';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import styled from 'styled-components';
import Link from 'next/link';
import { useIsMobile } from 'hooks';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const defaultSize = 'small';
const defaultLimit = 5;
const Transfer = 153;
const color = '#1976d2';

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
    updatedStatusSuccess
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

  const { id } = parse(location.hash, { parseNumbers: true });

  // Effects.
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
    if (updatedStatusSuccess) {
      if (leadMessage.content) {
        const { content, type } = leadMessage;
        toast(content, { type });
        handleClean();
      }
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
        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={{ xs: 0, sm: 2, md: 2 }}
        >
          <Box
            fullWidth
            style={{
              width: !isMobile ? '40%' : '100%',
              marginBottom: isMobile && 0
            }}
          >
            <h2>Thông tin lead</h2>
            <br />
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} direction="column">
              <FontStyleTitle>
                Trạng thái:{' '}
                <span style={{ color: 'green' }}>{lead.status_name}</span>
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
                <FontStyleContent
                  style={{ color: color, cursor: 'pointer' }}
                  onClick={() => handleCall(lead.id, lead.phone)}
                >
                  <a>{lead.phone}</a>
                </FontStyleContent>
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

              <FontStyleTitle>
                Số lần phân công:{' '}
                <FontStyleContent>{lead.assigned_total}</FontStyleContent>
              </FontStyleTitle>

              <FontStyleTitle>
                Thời gian chuyển đổi:{' '}
                <FontStyleContent>
                  {formatDateTime(lead.converted_at)}
                </FontStyleContent>
              </FontStyleTitle>
            </Stack>
          </Box>

          <Stack direction="column" sx={{ width: !isMobile ? '60%' : '100%' }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Box>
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

                  {/** [Nhắc nhở tôi] */}
                  {/* <Stack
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
                  </Typography> */}

                  <CustomButton
                    type="submit"
                    content="Lưu"
                    disabled={isDisabled || !isDirty || isSubmitting}
                  />
                </Stack>
              </Box>

              <Box>
                <h2>Lịch sử hoạt động ({total})</h2>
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
                <Typography
                  sx={{
                    textAlign: 'center'
                  }}
                >
                  <Link
                    href={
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
                    passHref
                  >
                    <a>
                      <Button>Xem tất cả</Button>
                    </a>
                  </Link>
                </Typography>
              </Box>
            </form>
          </Stack>
        </Stack>

        {/* <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={{ xs: 0, sm: 2, md: 2 }}
        >
          <Box style={{ width: !isMobile ? '33.3%' : '100%' }}>
            <h2>Tin đăng</h2>
          </Box>

          <Box style={{ width: !isMobile ? '33.3%' : '100%' }}>
            <h2>Giao dịch</h2>
          </Box>

          <Box style={{ width: !isMobile ? '33.3%' : '100%' }}>
            <h2>Hóa đơn</h2>
          </Box>
        </Stack> */}
      </Page>
    </>
  );
};

export default UserTasks;
