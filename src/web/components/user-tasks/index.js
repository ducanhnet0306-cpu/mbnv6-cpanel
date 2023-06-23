import React, { useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  SelectFilter,
  Textarea
} from 'components/common';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { BreadCrumb, Page } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import {
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { MSG_TYPES, defaultDateFormat, formatDateTime, websites } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import {
  leadsAction,
  taskTypeStatusAction,
  userTaskAction
} from 'redux/actions';
import { useEffect } from 'react';
import { parse } from 'query-string';
import { getAfterDate } from 'components/common/date-filter/date';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const Transfer = 153;

const defaultTransfer = [{ value: 153, label: 'Được chuyển đổi' }];

const defaultValues = {
  site_id: '',
  task_type_id: '',
  task_status_id: '',
  content: '',
  is_pinned: false,
  is_completed: false,
  title: '',
  remind_at: '',
  remind_days: 0,
  is_alert: false,
  lead_status_id: 0
};

const schema = yup.object().shape({
  task_type_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn Loại công việc'),
  task_status_id: yup.string().nullable().required('Bạn chưa chọn Trạng thái'),
  is_pinned: yup.bool(),
  is_completed: yup.bool(),
  is_alert: yup.bool(),
  title: yup.string().required('Bạn chưa nhập Tiêu đề'),
  remind_days: yup
    .number()
    .typeError('Bạn chưa nhập số ngày hoặc Bạn phải nhập số')
    .max(99, 'Tối đa 99 ngày')
});

const LeadsHistoryModify = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { taskTypes, taskStatus } = useSelector(x => x.taskTypeStatus);
  const {
    userTask,
    message: userTaskMessage,
    loading
  } = useSelector(state => state.userTask);

  const { lead, statusLead } = useSelector(state => state.lead);

  const [phoneForFetchData, setPhoneForFetchData] = useState();
  const [leadId, setLeadId] = useState();
  const [userId, setUserId] = useState();
  const [userTaskId, setUserTaskId] = useState();
  const [siteId, setSiteId] = useState();
  const [taskTypeId, setTaskTypeId] = useState();
  const [taskStatusId, setTaskStatusId] = useState();
  const [isUser, setIsUser] = useState();
  const [fullName, setFullName] = useState();
  const [statusLeadsFilter, setStatusLeadsFilter] = useState([]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
    clearErrors
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { is_lead, is_account, status_id } = parse(location.hash, {
    parseBooleans: true,
    parseNumbers: true
  });

  //-----------Effects------------
  useEffect(() => {
    dispatch(leadsAction.getStatusLead.request());
  }, []);

  useEffect(() => {
    if (location.hash) {
      if (is_lead) {
        dispatch(
          taskTypeStatusAction.getTaskTypes.request({ is_lead: is_lead })
        );
      } else if (is_account) {
        dispatch(
          taskTypeStatusAction.getTaskTypes.request({ is_account: is_account })
        );
      }
    }
  }, [location.hash]);

  useEffect(() => {
    if (location.hash) {
      const { is_user } = parse(location.hash, { parseBooleans: true });
      setIsUser(is_user);

      if (is_user) {
        if (!isAdd) {
          const { id, user_id } = parse(location.hash);

          setUserTaskId(+id);
          setUserId(+user_id);
        } else {
          const { user_id, site_id, full_name } = parse(location.hash, {
            parseNumbers: true
          });
          setUserId(user_id);
          setValue('site_id', site_id);
          setSiteId(site_id);
          setFullName(full_name);
        }
      } else {
        if (!isAdd) {
          const { id, lead_id } = parse(location.hash);

          setUserTaskId(+id);
          setLeadId(+lead_id);
        } else {
          const { lead_id, site_id } = parse(location.hash, {
            parseNumbers: true
          });
          setLeadId(lead_id);
          setValue('site_id', site_id);
          setSiteId(site_id);
          getLead(lead_id);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdd) {
      if (userTaskId) {
        dispatch(userTaskAction.getUserTask.request({ id: userTaskId }));
      }
    }
  }, [userTaskId]);

  useEffect(() => {
    if (!isAdd) {
      if (location.hash) {
        const { task_status_id, task_type_id } = parse(location.hash, {
          parseNumbers: true
        });
        setTaskStatusId(task_status_id);
        setTaskTypeId(task_type_id);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdd) {
      if (taskStatusId && taskTypeId) {
        dispatch(
          taskTypeStatusAction.getTaskStatus.request({ id: taskTypeId })
        );
        setValue('task_type_id', taskTypeId);
        setValue('task_status_id', taskStatusId);
      }
    }
  }, [taskTypeId]);

  useEffect(() => {
    if (location.hash) {
      const { phone } = parse(location.hash);
      setPhoneForFetchData(phone);
    }
  }, []);

  // Handle Message
  useEffect(() => {
    const { type, content } = userTaskMessage;
    if (type) {
      toast(content, { type });
      handleClean();
    }

    if (isAdd) {
      if (type === MSG_TYPES.SUCCESS) {
        reset({ ...defaultValues, site_id: siteId });
      }
    }
  }, [userTaskMessage.type]);

  //reset values when [Edit]
  useEffect(() => {
    if (!isAdd) {
      if (userTask) {
        if (userTask.remind_days > 0) {
          reset({ ...userTask, is_alert: true });
        } else {
          reset({ ...userTask });
        }
      }
    }
  }, [userTask]);

  useEffect(() => {
    if (isAdd) {
      if (watch('is_alert')) {
        setValue('remind_days', 7);
      } else {
        setValue('remind_days', 0);
        clearErrors('remind_days');
      }
    } else {
      if (watch('is_alert')) {
        if (userTask) {
          if (userTask.remind_days > 0) {
            setValue('remind_days', userTask.remind_days);
          } else if (userTask.remind_days == 0) {
            setValue('remind_days', 7);
          }
        }
      } else {
        setValue('remind_days', 0);
        clearErrors('remind_days');
      }
    }
  }, [watch('is_alert')]);

  useEffect(() => {
    if (statusLead) {
      const filterStatusLead = statusLead.filter(
        item => item.value !== Transfer
      );
      setStatusLeadsFilter(filterStatusLead);

      if (status_id) {
        setValue('lead_status_id', status_id);
      }
    }
  }, [statusLead, status_id]);

  //-----------Functions------------
  const onSubmit = data => {
    if (isUser) {
      if (isAdd) {
        dispatch(
          userTaskAction.addUserTask.request({
            ...data,
            site_id: siteId,
            task_user_id: userId,
            phone: phoneForFetchData,
            full_name: fullName,
            is_user: isUser
          })
        );
      } else {
        dispatch(
          userTaskAction.editUserTask.request({
            ...data,
            phone: phoneForFetchData,
            task_user_id: +userId,
            id: +userTaskId,
            is_user: isUser
          })
        );
      }
    } else {
      if (isAdd) {
        dispatch(
          userTaskAction.addUserTask.request({
            ...data,
            site_id: lead.site_id,
            phone: lead.phone,
            full_name: lead.name,
            lead_id: leadId
          })
        );
      } else {
        dispatch(
          userTaskAction.editUserTask.request({
            ...data,
            phone: phoneForFetchData,
            lead_id: +leadId,
            id: +userTaskId
          })
        );
      }
    }
  };

  const getLead = id => {
    dispatch(leadsAction.getLead.request({ id }));
  };

  const onTaskTypeChange = (v, field) => {
    if (v) {
      dispatch(taskTypeStatusAction.getTaskStatus.request({ id: v }));
    }
    setValue('task_status_id', '');
    setValue('task_type_id', v);
    field.onChange(v);
  };

  const handleClean = () => {
    dispatch(userTaskAction.cleanMessage());
  };

  return (
    <>
      <Head>
        <title>{isAdd ? 'Thêm mới' : 'Chỉnh sửa'}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={isAdd ? [{ label: 'Thêm mới' }] : [{ label: 'Chỉnh sửa' }]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }} maxWidth={500}>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <SelectFilter
                  {...field}
                  disabled
                  label="Website"
                  dataSource={websites}
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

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
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.task_type_id}
                  helperText={
                    errors.task_type_id ? errors.task_type_id?.message : ''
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
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.task_status_id}
                  helperText={
                    errors.task_status_id ? errors.task_status_id?.message : ''
                  }
                />
              )}
            />

            {!is_account && (
              <Controller
                name="lead_status_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    labelAttribute="label"
                    valueAttribute="value"
                    options={
                      status_id !== Transfer
                        ? statusLeadsFilter
                        : defaultTransfer
                    }
                    label="Trạng thái Leads"
                    isOptionEqualToValue={(option, value) =>
                      option.value === value.value
                    }
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            )}

            {/* <Stack direction="row">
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
                        sx={{ width: 50 }}
                      />
                    )}
                  />
                }
                label="Nhắc nhở tôi "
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
                  <Typography>ngày - </Typography>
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

            {errors.remind_days && (
              <Typography
                sx={{ textAlign: 'center', background: 'white' }}
                color="red"
              >
                {errors.remind_days?.message}
              </Typography>
            )} */}

            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tiêu đề"
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.title}
                  helperText={errors.title?.message}
                  inputProps={{ maxLength: 50 }}
                />
              )}
            />

            <Textarea
              label="Mô tả"
              minRows={7}
              variant="outlined"
              width={defaultSx.width}
              sx={{ background: 'white' }}
              value={watch('content')}
              onChange={e => setValue('content', e.target.value)}
            />

            <Stack
              direction="row"
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControlLabel
                control={
                  <Controller
                    name="is_pinned"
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
                label="Ghim"
              />

              <FormControlLabel
                control={
                  <Controller
                    name="is_completed"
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
                label="Đã hoàn thành"
              />
            </Stack>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={() => router.back()}
              />
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
                type="submit"
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default LeadsHistoryModify;
