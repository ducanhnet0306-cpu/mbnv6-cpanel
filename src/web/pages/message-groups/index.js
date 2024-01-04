import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  Box as BoxMUI
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useIsMobile } from 'hooks';
import { messageGroupAction, messageTypeAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { FilterKeys, MSG_TYPES } from 'utils';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import { useRouter } from 'next/router';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultGroupSx = { width: 350, background: 'white' };
const limit = 10;

const defaultValues = {
  keyword: '',
  offset: 0,
  limit: defaultLimit
};

const MessageGroups = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const router = useRouter();

  const [isOpenUpdateMessageTypeIds, setIsOpenUpdateMessageTypeIds] =
    useState(false);
  const [isOpenDeleteMessageGroup, setIsOpenDeleteMessageGroup] =
    useState(false);
  const [messageGroupChoice, setMessageGroupChoice] = useState();
  const [manageGroupDelete, setManageGroupDelete] = useState();

  const [checked, setChecked] = React.useState([]);

  const { messageGroups, loading, message, refesh, total } = useSelector(
    state => state.messageGroup
  );
  const { messageTypes } = useSelector(x => x.messageType);

  const {
    setValue,
    watch,
    reset,
    handleSubmit,
    control,
    formState: { errors },
    getValues
  } = useForm({
    defaultValues
  });

  //-----------------------Effects-------------------------
  useEffect(() => {
    return () => {
      handleCleanMessage();
    };
  }, []);

  useEffect(() => {
    if (refesh) {
      const dataFilter = JSON.parse(
        localStorage.getItem(FilterKeys.MessageGroups)
      );
      const data = getValues();

      if (dataFilter) {
        fetchData(dataFilter);
        reset({ ...dataFilter });
      } else {
        fetchData(data);
      }
    }
  }, [refesh]);

  // Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }
  }, [message]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.MessageGroups)
    );
    const data = getValues();

    if (dataFilter) {
      fetchData(dataFilter);
      reset({ ...dataFilter });
    } else {
      fetchData(data);
    }
  }, []);

  useEffect(() => {
    dispatch(messageTypeAction.getMessageTypes.request());
  }, []);

  //-----------------------Functions-------------------------
  const onSubmit = data => {
    fetchData({ ...data, offset: 0 });
  };

  const handlePageChange = () => {
    const data = getValues();
    return v => fetchData({ ...data, offset: (v - 1) * defaultLimit }, false);
  };

  const handleCleanMessage = () => {
    dispatch(messageGroupAction.cleanMessage());
  };

  const fetchData = (data, isTotal = true) => {
    if (data.offset < 0) data.offset = 0;
    setValue('offset', data.offset);

    dispatch(messageGroupAction.getMessageGroups.request(data));
    localStorage.setItem(FilterKeys.MessageGroups, JSON.stringify(data));

    if (isTotal) {
      dispatch(messageGroupAction.getTotalMessageGroups.request(data));
    }
  };

  const handleToggle = item => () => {
    const currentIndex = checked.indexOf(item.id);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(item.id);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const onClickAdd = () => {
    router.push({
      pathname: 'message-groups/add'
    });
  };

  // Cập nhật/thêm mới message type ids
  const openUpdateMessageTypeIds = item => {
    setIsOpenUpdateMessageTypeIds(true);
    setMessageGroupChoice(item);
    setChecked(item.message_type_ids);
  };

  const handleCloseUpdateMessageTypeIds = () => {
    setIsOpenUpdateMessageTypeIds(false);
    setMessageGroupChoice();
    setChecked();
  };

  const handleUpdateMessageTypeIds = e => {
    e.preventDefault();
    dispatch(
      messageGroupAction.updateMessageTypeIdsMessageGroup.request({
        id: messageGroupChoice.id,
        message_type_ids: checked
      })
    );
    setIsOpenUpdateMessageTypeIds(false);
    setMessageGroupChoice();
    setChecked();
  };

  // END

  // Xóa manage group
  const openDeleteManageGroup = item => {
    setIsOpenDeleteMessageGroup(true);
    setManageGroupDelete(item);
  };

  const handleCloseDeleteManageGroup = () => {
    setIsOpenDeleteMessageGroup(false);
    setManageGroupDelete();
  };

  const handleDeleteManageGroup = () => {
    dispatch(
      messageGroupAction.deleteMessageGroup.request({
        id: manageGroupDelete.id
      })
    );
    setIsOpenDeleteMessageGroup(false);
    setManageGroupDelete();
  };

  //END

  const renderButtonFunctions = item => {
    return (
      <>
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="flex-end"
        >
          <>
            <ButtonMain
              content={
                item?.message_type_ids.length > 0 ? 'Cập nhật' : 'Thêm mới'
              }
              onClick={() => openUpdateMessageTypeIds(item)}
            />
            <ButtonSecondary
              content="Xóa"
              onClick={() => openDeleteManageGroup(item)}
              disabled={item.is_blocked}
            />
          </>
        </Stack>
      </>
    );
  };

  const renderMessageGroups = item => {
    let messgeTypeIds = item.message_type_ids;
    let messageTypeDisplay = [];

    messageTypeDisplay = messageTypes
      .filter(x => messgeTypeIds.find(i => i == x.id))
      .map(item => item.name)
      .join(', ');

    return <p>{messageTypeDisplay}</p>;
  };

  //Columns
  const columns = [
    { id: 'index', label: 'Stt', align: 'left', minWidth: 20 },
    { id: 'code', label: 'Mã', align: 'left', minWidth: 150 },
    { id: 'name', label: 'Tên', align: 'left', minWidth: 100 },
    {
      id: 'message_type_ids',
      label: 'Nhóm thông báo',
      align: 'left',
      minWidth: 300,
      render: item => renderMessageGroups(item)
    },
    {
      id: 'functions',
      label: 'Nút chức năng',
      align: 'right',
      minWidth: 100,
      render: item => renderButtonFunctions(item)
    }
  ];

  return (
    <>
      <Head>
        <title>Quản lý nhóm thông báo</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Quản lý nhóm thông báo' }]} />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={isMobile && 'center'}
          >
            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên nhóm"
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <CustomButton
              content="Tìm kiếm"
              type="submit"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
            <CustomButton
              content="Thêm mới"
              onClick={onClickAdd}
              theme="buttonCreateSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>
      </Page>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
      >
        <SimpleTable
          rows={messageGroups}
          columns={columns}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          total={total}
          onPageChange={handlePageChange()}
        />
      </Box>

      {/** Popup cập nhật/Thêm mới message type */}
      <Dialog
        open={isOpenUpdateMessageTypeIds}
        onClose={handleCloseUpdateMessageTypeIds}
      >
        <DialogTitle>
          {messageGroupChoice?.message_type_ids.length > 0
            ? 'Cập nhật'
            : 'Thêm mới'}
        </DialogTitle>

        <DialogContent>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={1}
            sx={{ mt: '2px' }}
          >
            <List
              sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}
            >
              {messageTypes?.map(item => (
                <ListItem key={item.id} disablePadding>
                  <ListItemButton onClick={handleToggle(item)} dense>
                    <ListItemIcon>
                      <Checkbox
                        edge="start"
                        checked={
                          checked?.length > 0
                            ? checked?.indexOf(item.id) !== -1
                            : false
                        }
                        disableRipple
                      />
                    </ListItemIcon>
                    <ListItemText id={item.id} primary={` ${item.name}`} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton
            content="Xác nhận"
            onClick={e => handleUpdateMessageTypeIds(e)}
          />
          <Button
            variant="outlined"
            onClick={handleCloseUpdateMessageTypeIds}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>

      {/** Popup xóa message group*/}
      <Dialog
        sx={{ zIndex: 101 }}
        open={isOpenDeleteMessageGroup}
        onClose={handleCloseDeleteManageGroup}
      >
        <DialogTitle>Xóa nhóm thông báo {manageGroupDelete?.name}</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            Xác nhận xóa nhóm thông báo {manageGroupDelete?.name}
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton content="Xác nhận" onClick={handleDeleteManageGroup} />
          <Button
            variant="outlined"
            onClick={handleCloseDeleteManageGroup}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default MessageGroups;
