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
import { Stack } from '@mui/material';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { userTaskAction } from 'redux/actions';
import { toast } from 'react-toastify';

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

  const [idToDelete, setIdToDelete] = useState(null);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [phoneForFetchData, setPhoneForFetchData] = useState();
  const [idForFetchData, setIdForFetchData] = useState();

  const { watch, setValue } = useForm({
    defaultValues
  });

  //-----------Effects----------
  useEffect(() => {
    if (location.hash) {
      const { phone, id } = parse(location.hash);
      setPhoneForFetchData(phone);
      setIdForFetchData(id);
      getUserTasks(phone);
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
      getUserTasks(phoneForFetchData, 0, defaultLimit);
    }
  }, [deleteSuccess]);

  //-----------Function----------
  const getUserTasks = (phone, isTotal = true) => {
    setValue('offset', 0);

    dispatch(
      userTaskAction.getUserTasks.request({
        phone: phone,
        offset: 0,
        limit: defaultLimit
      })
    );
    if (isTotal) {
      dispatch(
        userTaskAction.getTotalUserTasks.request({
          phone: phone,
          offset: 0,
          limit: defaultLimit
        })
      );
    }
  };

  const handleChange = () => {
    return v => {
      dispatch(
        userTaskAction.getUserTasks.request(
          phoneForFetchData,
          (v - 1) * defaultLimit,
          defaultLimit
        )
      );
    };
  };

  const onAdd = () => {
    router.push({ pathname: '/leads/history/add' });
  };

  const onEdit = item => {
    const { id, task_type_id, task_status_id } = item;
    router.push({
      pathname: '/leads/history/edit',
      hash: stringify({
        id: id,
        task_type_id: task_type_id,
        task_status_id: task_status_id
      })
    });
  };

  //Delete
  const onDelete = id => {
    setIdToDelete(id);
    setOpenConfirmation(true);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(userTaskAction.deleteUserTask.request({ id: id }));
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
        <ButtonSecondary content="Xóa" onClick={() => onDelete(item.id)} />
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
    { id: 'manage_by', label: 'Người tạo', minWidth: 70 },
    {
      id: 'updated',
      label: 'Ngày cập nhật',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.updated)}</>;
      }
    },
    { id: 'manage_by', label: 'Người cập nhật', minWidth: 70 },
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
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label: 'Chi tiết Leads',
                uri: `/user-tasks#${stringify({ id: idForFetchData })}`
              },
              { label: 'Hoạt động' }
            ]}
          />
        }
      >
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          onClick={onAdd}
        />

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 10, overflow: 'visible' }}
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
