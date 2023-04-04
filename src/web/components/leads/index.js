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
  FormControl,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';
import {
  defaultDateTimeFormat,
  formatDateTime,
  MSG_TYPES,
  websites
} from 'utils';
import { DateTimePicker } from '@mui/lab';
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

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';

const defaultValues = {
  site_id: '',
  task_type_id: '',
  task_status_id: '',
  content: '',
  is_pinned: false,
  is_completed: false,
  title: '',
  remind_at: new Date()
};

const schema = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  task_type_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn Loại công việc'),
  task_status_id: yup.string().nullable().required('Bạn chưa chọn Trạng thái'),
  is_pinned: yup.bool(),
  is_completed: yup.bool(),
  title: yup.string().required('Bạn chưa nhập Tiêu đề')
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

  const { lead } = useSelector(state => state.lead);

  const [phoneForFetchData, setPhoneForFetchData] = useState();
  const [leadId, setLeadId] = useState();
  const [userTaskId, setUserTaskId] = useState();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  //-----------Effects------------
  useEffect(() => {
    dispatch(taskTypeStatusAction.getTaskTypes.request());
  }, []);

  useEffect(() => {
    if (!isAdd) {
      if (location.hash) {
        const { id, task_status_id, task_type_id, phone, lead_id } = parse(
          location.hash
        );

        setPhoneForFetchData(phone);
        setUserTaskId(id);
        setLeadId(lead_id);

        if (id) {
          dispatch(userTaskAction.getUserTask.request({ id: id }));
        }

        if (task_status_id && task_type_id) {
          dispatch(
            taskTypeStatusAction.getTaskStatus.request({ id: task_type_id })
          );
          setValue('task_type_id', task_type_id);
          setValue('task_status_id', task_status_id);
        }
      }
    } else {
      if (location.hash) {
        const { id } = parse(location.hash);
        setUserTaskId(id);
        getLead(id);
      }
    }
  }, []);

  useEffect(() => {}, []);

  // Handle Message
  useEffect(() => {
    const { type, content } = userTaskMessage;
    if (type) {
      toast(content, { type });
      handleClean();
    }

    if (isAdd) {
      if (type === MSG_TYPES.SUCCESS) {
        reset(defaultValues);
      }
    }
  }, [userTaskMessage.type]);

  //reset values when [Edit]
  useEffect(() => {
    if (!isAdd) {
      if (userTask) {
        reset({ ...userTask });
      }
    }
  }, [userTask]);

  //-----------Functions------------
  const onSubmit = data => {
    if (isAdd) {
      dispatch(
        userTaskAction.addUserTask.request({
          ...data,
          site_id: lead.site_id,
          user_id: lead.user_id,
          phone: lead.phone,
          full_name: lead.name,
          lead_id: +idForFetchData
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
                  label="Website"
                  dataSource={websites}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors.site_id}
                  errorMessage={errors.site_id?.message}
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
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.title}
                  helperText={errors.title?.message}
                  inputProps={{ maxLength: 50 }}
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
                    <TextField {...params} size={defaultSize} sx={defaultSx} />
                  )}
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
