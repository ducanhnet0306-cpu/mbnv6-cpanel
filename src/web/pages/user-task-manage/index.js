import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ButtonMain,
  ComboBox,
  Confirmation,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useDispatch, useSelector } from 'react-redux';
import { formatDateTime } from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import {
  leadsAction,
  taskTypeStatusAction,
  userAction,
  userCpanelAction,
  userTaskAction
} from 'redux/actions';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useIsMobile } from 'hooks';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  task_type_id: 0
};

const UserTaskManage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isMobile = useIsMobile();

  const {
    userTasksManage,
    message: userTaskMessage,
    totalManage,
    loading
  } = useSelector(state => state.userTask);
  const { taskTypes } = useSelector(state => state.taskTypeStatus);
  const { getCpanel } = useSelector(state => state.userCpanel);
  const { result } = getCpanel;

  const [siteId, setSiteId] = useState();

  const { watch, setValue, handleSubmit, control } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  const { is_lead, start_date, end_date, user_id, site_id } = parse(
    location.hash,
    {
      parseBooleans: true
    }
  );

  //-----------Effects----------
  useEffect(() => {
    if (location.hash) {
      setSiteId(site_id);
      if (user_id) {
        getUserTasks(user_id, 0, watch('task_type_id'));
        fetchUserInfo();
      }
    }
  }, [location.hash]);

  useEffect(() => {
    const { type, content } = userTaskMessage;
    if (type) {
      toast(content, { type });
      handleClean();
    }
  }, [userTaskMessage.type]);

  useEffect(() => {
    handleClean();
  }, []);

  useEffect(() => {
    fetchTasksType();
  }, []);

  //-----------Function----------
  const getUserTasks = (id, offset, taskTypeId, isTotal = true) => {
    setValue('offset', offset);

    if (is_lead) {
      dispatch(
        userTaskAction.getUserTasksManage.request({
          start_date: start_date,
          end_date: end_date,
          is_lead: true,
          user_id: id,
          task_type_id: taskTypeId,
          offset: offset,
          limit: defaultLimit
        })
      );
    } else {
      dispatch(
        userTaskAction.getUserTasksManage.request({
          start_date: start_date,
          end_date: end_date,
          is_account: true,
          user_id: id,
          task_type_id: taskTypeId,
          offset: offset,
          limit: defaultLimit
        })
      );
    }

    if (isTotal) {
      if (is_lead) {
        dispatch(
          userTaskAction.getTotalUserTasksManage.request({
            start_date: start_date,
            end_date: end_date,
            is_lead: true,
            user_id: id,
            task_type_id: taskTypeId,
            offset: offset,
            limit: defaultLimit
          })
        );
      } else {
        dispatch(
          userTaskAction.getTotalUserTasksManage.request({
            start_date: start_date,
            end_date: end_date,
            is_account: true,
            user_id: id,
            task_type_id: taskTypeId,
            offset: offset,
            limit: defaultLimit
          })
        );
      }
    }
  };

  const handleChange = () => {
    return v => {
      getUserTasks(user_id, (v - 1) * defaultLimit, watch('task_type_id'));
    };
  };

  const onBack = () => {
    router.back();
  };

  const handleClean = () => {
    dispatch(userTaskAction.cleanMessage());
  };

  const fetchTasksType = () => {
    dispatch(taskTypeStatusAction.getTaskTypes.request());
  };

  const fetchUserInfo = () => {
    dispatch(userCpanelAction.getCpanel.request({ user_id: user_id }));
  };

  const onSubmit = data => {
    getUserTasks(user_id, 0, data.task_type_id);
  };

  const columns = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 70 },
    { id: 'task_type_name', label: 'Loại công việc', minWidth: 70 },
    { id: 'task_status_name', label: 'Trạng thái', minWidth: 50 },
    { id: 'title', label: 'Tiêu đề', minWidth: 70 },
    {
      id: 'content',
      label: 'Nội dung',
      minWidth: 100
    },
    {
      id: 'updated',
      label: 'Ngày cập nhật',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.updated)}</>;
      }
    },
    {
      id: 'manage_by',
      label: 'Người quản lý',
      minWidth: 70,
      render: item => {
        return <>{item.manage_by ? item.manage_by : item.manage_id}</>;
      }
    }
  ];

  const columnsManage = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 70 },
    { id: 'task_type_name', label: 'Loại công việc', minWidth: 70 },
    { id: 'task_status_name', label: 'Trạng thái', minWidth: 50 },
    { id: 'title', label: 'Tiêu đề', minWidth: 70 },
    {
      id: 'content',
      label: 'Nội dung',
      minWidth: 100
    },
    {
      id: 'updated',
      label: 'Ngày cập nhật',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.updated)}</>;
      }
    },
    {
      id: 'manage_by',
      label: 'Người quản lý',
      minWidth: 70,
      render: item => {
        return <>{item.manage_by ? item.manage_by : item.manage_id}</>;
      }
    }
  ];

  return (
    <>
      <Head>
        <title>Lịch sử hoạt động</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Hoạt động' }]} />}
      >
        <Stack direction="row" spacing={2} mb={2}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={onBack}
          />
        </Stack>

        <form onSubmit={handleSubmit(onSubmit)}>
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
                  label="Loại hoạt động"
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={v => setValue('task_type_id', v)}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 8, overflow: 'visible' }}
        >
          <SimpleTable
            rows={userTasksManage}
            columns={is_lead ? columnsManage : columns}
            count={Math.ceil(totalManage / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={totalManage}
            onPageChange={handleChange()}
          />
        </Box>
      </Page>
    </>
  );
};

export default UserTaskManage;
