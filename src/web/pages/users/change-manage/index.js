const {
  Container,
  Stack,
  FormControl,
  InputLabel,
  Select,
  Button,
  MenuItem,
  Divider
} = require('@mui/material');
const { MainContent } = require('components/layout/common');
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';
import { parse } from 'query-string';
import { Loading } from 'components/common';

const defaultSize = 'small';
const defaultSx = { width: 400 };
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const ChangeManage = () => {
  const dispatch = useDispatch();
  const {
    // id: currentUserId,
    self,
    compactCpanels,
    changeManage,
    getById
  } = useSelector(state => state.user);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [currentManage, setCurrentManage] = useState();

  useEffect(() => {
    // dispatch(userAction.self.request());
    dispatch(userAction.getById.request({ id }));
  }, [changeManage.response]);

  useEffect(() => {
    const {user} = getById;
    if (user){
      setCurrentManage(user.manage_by);
    }
  }, [getById.user]);

  useEffect(() => {
    if (changeManage.message) {
      toast(changeManage.message.content, {
        type: changeManage.message.type,
        onClose: () => dispatch(userAction.cleanMessageChangeManageMessage())
      });
    }
  }, [changeManage.message]);

  if (!getById.user){
    return <Loading loading />
  }

  return (
    <MainContent>
      <h1>Quản lý tài khoản - Thay đổi nhân viên chăm sóc</h1>
      <Container maxWidth="xs">
        <Stack spacing={2} divider={<Divider flexItem />}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel id="changeManage">Nhân viên chăm sóc</InputLabel>
            <Select
              labelId="changeManage"
              label="Nhân viên chăm sóc"
              sx={defaultSx}
              size={defaultSize}
              MenuProps={MenuProps}
              value={currentManage ? currentManage : ''}
              onChange={event => {
                setCurrentManage(event.target.value);
              }}
            >
              {compactCpanels.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.user_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Stack direction="column" spacing={2}>
            <Button
              type="submit"
              sx={{ height: '3rem' }}
              variant="contained"
              color="primary"
              onClick={() => {
                dispatch(
                  userAction.changeManage.request({
                    id,
                    manage_by: currentManage
                  })
                );
              }}
            >
              {/* {currentManage !== self.manage_by ? 'Thay đổi' : 'Xóa'} OLD */}
              {currentManage !== getById.user.manage_by ? 'Thay đổi' : 'Xóa'}
            </Button>
          </Stack>
        </Stack>
      </Container>
    </MainContent>
  );
};

export default ChangeManage;
