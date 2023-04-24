import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  Confirmation,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useDispatch, useSelector } from 'react-redux';
import { formatDateTime } from 'utils';
import { useForm } from 'react-hook-form';
import { Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { leadsAction, userAction, userTaskAction } from 'redux/actions';
import { toast } from 'react-toastify';
import styled from 'styled-components';

const defaultLimit = 20;

const defaultValues = {
  offset: 0,
  limit: defaultLimit
};

const ActionLeads = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    userTasks,
    message: userTaskMessage,
    total,
    loading,
    deleteSuccess
  } = useSelector(state => state.userTask);

  const { lead } = useSelector(state => state.lead);

  const { getById } = useSelector(state => state.user);

  const FontStyleTitle = styled(Typography)`
    color: #8b7e74;
  `;

  const FontStyleContent = styled(Typography)`
    color: black;
  `;

  const [idToDelete, setIdToDelete] = useState(null);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [leadId, setLeadId] = useState();
  const [userId, setUserId] = useState();
  const [isUser, setIsUser] = useState();
  const [siteId, setSiteId] = useState();
  const [phoneForFetchData, setPhoneForFetchData] = useState();
  const [fullName, setFullName] = useState();

  const { watch, setValue } = useForm({
    defaultValues
  });

  //-----------Effects----------
  useEffect(() => {
    if (location.hash) {
      const { lead_id, phone, user_id, is_user, site_id, full_name } = parse(
        location.hash
      );
      if (lead_id) {
        getLead(lead_id);
      }
      if (user_id) {
        getUserInfo(user_id);
      }
      setLeadId(+lead_id);
      setUserId(+user_id);
      setIsUser(is_user);
      setSiteId(site_id);
      setPhoneForFetchData(phone);
      setFullName(full_name);

      if (is_user) {
        if (user_id) getUserTasks(+user_id);
      } else {
        if (lead_id) getUserTasks(+lead_id, false);
      }
    }
  }, []);

  useEffect(() => {
    const { type, content } = userTaskMessage;
    if (type) {
      toast(content, { type });
      handleClean();
    }
  }, [userTaskMessage.type]);

  useEffect(() => {
    if (deleteSuccess) {
      if (isUser) {
        getUserTasks(userId);
      } else {
        getUserTasks(leadId, false);
      }
    }
  }, [deleteSuccess]);

  useEffect(() => {
    handleClean();
  }, []);

  //-----------Function----------
  const getLead = id => {
    dispatch(leadsAction.getLead.request({ id }));
  };

  const getUserInfo = id => {
    dispatch(userAction.getById.request({ id }));
  };

  const getUserTasks = (id, isUser = true, isTotal = true) => {
    setValue('offset', 0);

    if (isUser) {
      dispatch(
        userTaskAction.getUserTasks.request({
          id: id,
          offset: 0,
          limit: defaultLimit,
          is_user: isUser
        })
      );
    } else {
      dispatch(
        userTaskAction.getUserTasks.request({
          id: id,
          offset: 0,
          limit: defaultLimit
        })
      );
    }

    if (isTotal) {
      if (isUser) {
        dispatch(
          userTaskAction.getTotalUserTasks.request({
            id: id,
            offset: 0,
            limit: defaultLimit,
            is_user: isUser
          })
        );
      } else {
        dispatch(
          userTaskAction.getTotalUserTasks.request({
            id: id,
            offset: 0,
            limit: defaultLimit
          })
        );
      }
    }
  };

  const handleChange = () => {
    return v => {
      setValue('offset', (v - 1) * defaultLimit);
      if (isUser) {
        dispatch(
          userTaskAction.getUserTasks.request({
            id: userId,
            offset: (v - 1) * defaultLimit,
            limit: defaultLimit,
            is_user: isUser
          })
        );
      } else {
        dispatch(
          userTaskAction.getUserTasks.request({
            id: leadId,
            offset: (v - 1) * defaultLimit,
            limit: defaultLimit
          })
        );
      }
    };
  };

  const onAdd = () => {
    if (isUser) {
      router.push({
        pathname: '/user-task/add',
        hash: stringify({
          user_id: userId,
          site_id: siteId,
          is_user: isUser,
          full_name: fullName,
          phone: phoneForFetchData
        })
      });
    } else {
      router.push({
        pathname: '/user-task/add',
        hash: stringify({ lead_id: leadId, site_id: siteId })
      });
    }
  };

  const onEdit = item => {
    const { id, task_type_id, task_status_id } = item;

    if (isUser) {
      router.push({
        pathname: '/user-task/edit',
        hash: stringify({
          id: id,
          user_id: userId,
          task_type_id: task_type_id,
          task_status_id: task_status_id,
          phone: phoneForFetchData,
          is_user: isUser
        })
      });
    } else {
      router.push({
        pathname: '/user-task/edit',
        hash: stringify({
          id: id,
          lead_id: leadId,
          task_type_id: task_type_id,
          task_status_id: task_status_id,
          phone: phoneForFetchData
        })
      });
    }
  };

  const onBack = () => {
    if (isUser) {
      router.back();
    } else {
      router.push({
        pathname: '/leads/detail',
        hash: stringify({ id: leadId })
      });
    }
  };

  //Delete
  const onDelete = id => {
    setIdToDelete(id);
    setOpenConfirmation(true);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);

    if (isUser) {
      dispatch(
        userTaskAction.deleteUserTask.request({
          task_user_id: userId,
          id: id,
          is_user: isUser
        })
      );
    } else {
      dispatch(
        userTaskAction.deleteUserTask.request({ lead_id: leadId, id: id })
      );
    }
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const handleClean = () => {
    dispatch(userTaskAction.cleanMessage());
  };

  const renderFunction = item => {
    return (
      <Stack
        direction="row"
        justifyContent="flex-end"
        alignItems="center"
        spacing={2}
      >
        <ButtonMain content="Sửa" onClick={() => onEdit(item)} />
        {/** Tạm thời đóng chức năng [Xóa] */}
        {/* <ButtonSecondary content="Xóa" onClick={() => onDelete(item.id)} /> */}
      </Stack>
    );
  };

  const columns = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    { id: 'title', label: 'Tiêu đề', minWidth: 70 },
    {
      id: 'content',
      label: 'Nội dung',
      minWidth: 100
    },
    {
      id: 'updated',
      label: 'Ngày tạo',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.created)}</>;
      }
    },
    {
      id: 'manage_by',
      label: 'Người quản lý',
      minWidth: 70,
      render: item => {
        return <>{item.manage_by ? item.manage_by : item.manage_id}</>;
      }
    },
    {
      id: 'functions',
      label: 'Thao tác',
      align: 'right',
      render: item => renderFunction(item)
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
        <Stack direction="row" spacing={2} mb={1}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={onBack}
          />

          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            onClick={onAdd}
          />
        </Stack>

        <h2>Thông tin tài khoản</h2>
        {leadId ? (
          <Stack mt={1} spacing={{ xs: 1, sm: 2, md: 2 }} direction="row">
            <FontStyleTitle>
              Họ và tên:
              <FontStyleContent>
                {lead !== undefined ? lead.name : ''}
              </FontStyleContent>
            </FontStyleTitle>

            <FontStyleTitle>
              Số điện thoại:
              <FontStyleContent>
                {lead !== undefined ? lead.phone : ''}
              </FontStyleContent>
            </FontStyleTitle>
          </Stack>
        ) : (
          ''
        )}

        {userId ? (
          <Stack mt={1} spacing={{ xs: 1, sm: 2, md: 2 }} direction="row">
            <FontStyleTitle>
              Họ và tên:
              <FontStyleContent>
                {getById.user !== undefined ? getById.user.full_name : ''}
              </FontStyleContent>
            </FontStyleTitle>

            <FontStyleTitle>
              Số điện thoại:
              <FontStyleContent>
                {getById.user !== undefined ? getById.user.phone : ''}
              </FontStyleContent>
            </FontStyleTitle>
          </Stack>
        ) : (
          ''
        )}

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 8, overflow: 'visible' }}
        >
          <SimpleTable
            rows={userTasks}
            columns={columns}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={handleChange()}
          />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default ActionLeads;
