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
  const [idForFetchData, setIdForFetchData] = useState();
  const [phoneForFetchData, setPhoneForFetchData] = useState();

  const { watch, setValue } = useForm({
    defaultValues
  });

  //-----------Effects----------
  useEffect(() => {
    if (location.hash) {
      const { id, phone } = parse(location.hash);
      setIdForFetchData(+id);
      setPhoneForFetchData(phone);
      getUserTasks(id);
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
      getUserTasks(idForFetchData);
    }
  }, [deleteSuccess]);

  //-----------Function----------
  const getUserTasks = (id, isTotal = true) => {
    setValue('offset', 0);

    dispatch(
      userTaskAction.getUserTasks.request({
        id: id,
        offset: 0,
        limit: defaultLimit
      })
    );
    if (isTotal) {
      dispatch(
        userTaskAction.getTotalUserTasks.request({
          id: id,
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
          idForFetchData,
          (v - 1) * defaultLimit,
          defaultLimit
        )
      );
    };
  };

  const onAdd = () => {
    router.push({
      pathname: '/leads/user-task/add',
      hash: stringify({ id: idForFetchData })
    });
  };

  const onEdit = item => {
    const { id, task_type_id, task_status_id } = item;
    router.push({
      pathname: '/leads/user-task/edit',
      hash: stringify({
        id: id,
        lead_id: idForFetchData,
        task_type_id: task_type_id,
        task_status_id: task_status_id,
        phone: phoneForFetchData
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
    dispatch(
      userTaskAction.deleteUserTask.request({ lead_id: idForFetchData, id: id })
    );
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
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label: 'Chi tiết Leads',
                uri: `/leads/detail#id=${idForFetchData}`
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
