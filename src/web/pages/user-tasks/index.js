import { Fragment, useEffect, useState } from 'react';
import {
  Stack,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  Link,
  Stepper,
  Step,
  StepButton
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  CustomButton,
  SelectFilter,
  Textarea
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  classifiedBlogAction,
  leadsAction,
  userTaskAction
} from 'redux/actions';
import { useRouter } from 'next/router';

import { parseHashLocation } from 'utils/util';
import { Controller, useForm } from 'react-hook-form';
import { useIsMobile } from 'hooks';
import { formatDateTime, websites } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { DateTimePicker } from '@mui/lab';
import { defaultDateTimeFormat } from 'utils';

const defaultSize = 'small';
const defaultLimit = 5;
const defaultSx = { width: 448 };
const BC_data = [{ label: 'User Tasks' }];

const defaultValues = {
  status_id: '',
  site_id: '',
  title: '',
  task_type_id: '',
  task_status_id: '',
  content: '',
  is_pinned: false,
  is_completed: false,
  remind_at: new Date()
};

const siteOptions = [...websites];

const UserTasks = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { lead, message } = useSelector(state => state.lead);

  const { userTasks, message: userTaskMessage } = useSelector(
    state => state.userTask
  );

  const {
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    watch,
    formState: { isSubmitting, isDirty }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { value: 151, label: 'Mới', step: 1 },
    { value: 152, label: 'Đang liên hệ', step: 2 },
    { value: 154, label: 'Mua ngay', step: 3 },
    { value: 155, label: 'Mua sau', step: 4 },
    { value: 159, label: 'Thất bại', step: 5 },
    { value: 153, label: 'Được chuyển đổi', step: 6 }
  ];

  // Effects.
  useEffect(() => {
    // if (location.hash) {
    //   const { id } = parse(location.hash, { parseNumbers: true });
    //   getLead(id);
    //   dispatch(leadsAction.getLead.request(1));
    // }
    getLead(1);
    //getUserTasks({ phone: lead.phone, offset: 0, limit: defaultLimit });
    getUserTasks({ phone: 123456789, offset: 0, limit: defaultLimit });
  }, []);

  useEffect(() => {
    if (lead) {
      const findStep = steps.find(step => step.value === lead.status_id);
      setActiveStep(findStep?.step);
    }
  }, [lead]);

  // Get lead message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Get user_tasks message.
  useEffect(() => {
    if (userTaskMessage.content) {
      const { content, type } = userTaskMessage;
      toast(content, { type });
      handleClean();
      dispatch(
        userTaskAction.getUserTasks.request({
          phone: 123456789,
          offset: 0,
          limit: defaultLimit
        })
      );
    }
  }, [userTaskMessage]);

  // Functions.
  const getLead = id => {
    dispatch(leadsAction.getLead.request({ id }));
  };
  const getUserTasks = ({ phone, limit, offset, isTotal = true }) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

    router.push(
      {
        pathname: '/user-tasks',
        hash: stringify({ phone, limit, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      userTaskAction.getUserTasks.request({
        phone,
        limit,
        offset
      })
    );
    if (isTotal) {
      dispatch(userTaskAction.getTotalUserTasks.request({ phone }));
    }
  };
  const onSubmit = (data, e) => {
    e.preventDefault();
    dispatch(
      userTaskAction.addUserTask.request({
        ...data,
        user_id: lead.user_id,
        phone: lead.phone,
        full_name: lead.name
      })
    );
  };

  const handleClean = () => {
    dispatch(userTaskAction.cleanMessage());
  };

  const handleStep = (step, label) => () => {
    setActiveStep(step);
    setValue('status_id', label);
  };

  const submitStatus = () => {
    const { id } = parse(location.hash, { parseNumbers: true });
    const newStatusId = watch('status_id');
    dispatch(leadsAction.editLead.request({ id: id, status_id: newStatusId }));
  };

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="100%" direction="row">
            <Typography>Họ và tên: {lead.name}</Typography>
            <Typography>Điện thoại: {lead.phone}</Typography>
            <Typography>Email: {lead.email}</Typography>
            <Typography>NVCS: {lead.assigned_to_name}</Typography>
          </Stack>
        </Box>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Box fullWidth>
            <Box sx={{ width: '100%' }}>
              <Stepper nonLinear activeStep={activeStep} alternativeLabel>
                {steps.map((label, index) => (
                  <Step key={index} disabled={index === steps.length - 1}>
                    <StepButton
                      color="inherit"
                      onClick={handleStep(index, label.value)}
                    >
                      {label.label}
                    </StepButton>
                  </Step>
                ))}
              </Stepper>
              <div>
                <Fragment>
                  <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                    <Box sx={{ flex: '1 1 auto' }} />
                  </Box>
                  <CustomButton content="Xác nhận" onClick={submitStatus} />
                </Fragment>
              </div>
            </Box>
          </Box>
          <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Box fullWidth style={{ width: '60%' }}>
              <Stack
                direction="column"
                spacing={{ xs: 1, sm: 2, md: 2 }}
                maxWidth={450}
              >
                <h1>Hoạt động</h1>
                <Controller
                  name="site_id"
                  control={control}
                  render={({ field }) => (
                    <SelectFilter
                      {...field}
                      label="Website"
                      dataSource={siteOptions}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Tiêu đề" size={defaultSize} />
                  )}
                />

                <Controller
                  name="remind_at"
                  control={control}
                  render={({ field }) => (
                    <DateTimePicker
                      {...field}
                      label="Thời gian nhắc nhở"
                      inputFormat={defaultDateTimeFormat}
                      onChange={newDate => field.onChange(newDate)}
                      renderInput={params => (
                        <TextField {...params} size={defaultSize} />
                      )}
                    />
                  )}
                />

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
                    label="is_pinned"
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
                    label="is_completed"
                  />
                </Stack>

                <CustomButton
                  type="submit"
                  content="Lưu"
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Box>

            <Box fullWidth style={{ width: '40%' }}>
              <List sx={{ width: '100%', marginBottom: 10 }}>
                {userTasks.map((task, index) => (
                  <ListItem key={index} alignItems="flex-start">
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
                          {task.manage_by}
                        </Fragment>
                      }
                    />
                  </ListItem>
                ))}
              </List>
              <Typography
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'end'
                }}
              >
                <Link href="#">Xem tất cả</Link>
              </Typography>
            </Box>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default UserTasks;
