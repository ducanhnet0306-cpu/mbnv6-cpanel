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
  Box as BoxMUI,
  IconButton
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
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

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
  const [isOpenUpdateMessageGroup, setIsOpenUpdateMessageGroup] =
    useState(false);
  const [isOpenCreateMessageGroup, setIsOpenCreateMessageGroup] =
    useState(false);
  const [messageGroupChoice, setMessageGroupChoice] = useState();
  const [messageGroupDelete, setMessageGroupDelete] = useState();

  const [messageGroupName, setMessageGroupName] = useState('');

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

  // Xóa message group
  const openDeleteMessageGroup = item => {
    setIsOpenDeleteMessageGroup(true);
    setMessageGroupDelete(item);
  };

  const handleCloseDeleteMessageGroup = () => {
    setIsOpenDeleteMessageGroup(false);
    setMessageGroupDelete();
  };

  const handleDeleteMessageGroup = () => {
    dispatch(
      messageGroupAction.deleteMessageGroup.request({
        id: messageGroupDelete.id
      })
    );
    setIsOpenDeleteMessageGroup(false);
    setMessageGroupDelete();
  };

  //END

  // Cập nhật message group
  const openUpdateMessageGroup = item => {
    setIsOpenUpdateMessageGroup(true);
    setMessageGroupChoice(item);
    setMessageGroupName(item.name);
  };

  const handleCloseUpdateMessageGroup = () => {
    setIsOpenUpdateMessageGroup(false);
    setMessageGroupChoice();
    setMessageGroupName('');
  };

  const handleUpdateMessageGroup = () => {
    dispatch(
      messageGroupAction.updateMessageGroup.request({
        id: messageGroupChoice.id,
        name: messageGroupName
      })
    );
    setIsOpenUpdateMessageGroup(false);
    setMessageGroupChoice();
    setMessageGroupName('');
  };
  //END

  // Thêm mới message group
  const openCreateMessageGroup = () => {
    setIsOpenCreateMessageGroup(true);
  };

  const handleCloseCreateMessageGroup = () => {
    setIsOpenCreateMessageGroup(false);
  };

  const handleCreateMessageGroup = () => {
    dispatch(
      messageGroupAction.createMessageGroup.request({
        name: messageGroupName,
        message_type_ids: []
      })
    );
    setIsOpenCreateMessageGroup(false);
    setMessageGroupName('');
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
          <IconButton size="large" onClick={() => openDeleteMessageGroup(item)}>
            <DeleteIcon sx={{ color: '#47B5FF', width: 'fit-content' }} />
          </IconButton>
        </Stack>
      </>
    );
  };

  const renderMessageGroups = item => {
    let messgeTypeIds = item.message_type_ids;
    let messageTypeDisplay;
    messageTypeDisplay = messageTypes
      .filter(x => messgeTypeIds.find(i => i == x.id))
      .map(item => item.name)
      .join(', ');
    messageTypeDisplay = messageTypeDisplay?.substr(0, 39);

    return (
      <Stack
        direction="column"
        justifyContent="center"
        alignItems="center"
        spacing={1}
      >
        <p>
          {messageTypeDisplay.trim().length > 0
            ? messageTypeDisplay + '...'
            : null}
        </p>
        <Button
          sx={{
            background: '#0096FF',
            width: 'fit-content',
            '&:hover': {
              background: '#0A5999'
            },
            height: '23px'
          }}
          onClick={() => openUpdateMessageTypeIds(item)}
          size="small"
        >
          <AddIcon sx={{ color: '#FFFFFF' }} />
        </Button>
      </Stack>
    );
  };

  const renderName = item => {
    return (
      <Typography
        sx={{ color: '#0A5999', cursor: 'pointer' }}
        variant="body2"
        onClick={() => openUpdateMessageGroup(item)}
      >
        {item.name}
      </Typography>
    );
  };

  //Columns
  const columns = [
    { id: 'index', label: 'Stt', align: 'left', minWidth: 20 },
    { id: 'code', label: 'Mã', align: 'left', minWidth: 100 },
    {
      id: 'name',
      label: 'Tên',
      align: 'left',
      minWidth: 100,
      render: item => renderName(item)
    },
    {
      id: 'message_type_ids',
      label: 'Nhóm thông báo',
      align: 'center',
      minWidth: 400,
      render: item => renderMessageGroups(item)
    },
    {
      id: 'functions',
      label: '',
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
              onClick={openCreateMessageGroup}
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
        onClose={handleCloseDeleteMessageGroup}
      >
        <DialogTitle>Xóa nhóm thông báo {messageGroupDelete?.name}</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            Xác nhận xóa nhóm thông báo {messageGroupDelete?.name}
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton content="Xác nhận" onClick={handleDeleteMessageGroup} />
          <Button
            variant="outlined"
            onClick={handleCloseDeleteMessageGroup}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>

      {/** Popup update message group*/}
      <Dialog
        sx={{ zIndex: 101 }}
        open={isOpenUpdateMessageGroup}
        onClose={handleCloseUpdateMessageGroup}
      >
        <DialogTitle>
          Cập nhật nhóm thông báo {messageGroupChoice?.name}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              id="outlined-basic"
              label="Tên nhóm thông báo"
              value={messageGroupName}
              onChange={e => setMessageGroupName(e.target.value)}
              variant="outlined"
              error={messageGroupName.trim().length === 0 ? true : false}
              helperText={
                messageGroupName.trim().length === 0
                  ? 'Thiếu thông tin tên nhóm'
                  : null
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton
            content="Xác nhận"
            onClick={handleUpdateMessageGroup}
            disabled={messageGroupName.trim().length === 0 ? true : false}
          />
          <Button
            variant="outlined"
            onClick={handleCloseUpdateMessageGroup}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>

      {/** Popup create message group*/}
      <Dialog
        sx={{ zIndex: 101 }}
        open={isOpenCreateMessageGroup}
        onClose={handleCloseCreateMessageGroup}
      >
        <DialogTitle>Thêm mới nhóm thông báo</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              id="outlined-basic"
              label="Tên nhóm thông báo"
              value={messageGroupName}
              onChange={e => setMessageGroupName(e.target.value)}
              variant="outlined"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton
            content="Thêm mới"
            onClick={handleCreateMessageGroup}
            disabled={messageGroupName.trim().length === 0 ? true : false}
          />
          <Button
            variant="outlined"
            onClick={handleCloseCreateMessageGroup}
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
