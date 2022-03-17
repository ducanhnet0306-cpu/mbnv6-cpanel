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
import { roles } from 'utils';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';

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
    id: currentUserId,
    self,
    cpanel,
    changeManage
  } = useSelector(state => state.user);

  const [currentManage, setCurrentManage] = useState();

  useEffect(() => {
    dispatch(userAction.self.request());
  }, [changeManage.response]);

  useEffect(() => {
    setCurrentManage(self.manage_by);
  }, [self]);

  const getCpanels = () => {
    useEffect(() => {
      let params = {
        keyword_type: 'Tên đăng nhập',
        keyword: '',
        status: 'Hiệu lực',
        role_id: roles.cpanels
      };

      dispatch(userAction.getCpanels.request(params));
    }, []);
  };

  getCpanels();

  useEffect(() => {
    if (changeManage.message) {
      toast(changeManage.message.content, {
        type: changeManage.message.type
      });
      dispatch(userAction.cleanMessageChangeManageMessage());
    }
  }, [changeManage.message]);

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
              {cpanel.cpanels.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.full_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Stack direction="column" spacing={2}>
            {currentManage !== self.manage_by ? (
              <Button
                type="submit"
                sx={{ height: '3rem' }}
                variant="contained"
                color="primary"
                onClick={() => {
                  dispatch(
                    userAction.changeManage.request({
                      id: currentUserId,
                      manage_by: currentManage
                    })
                  );
                }}
              >
                Thay đổi
              </Button>
            ) : (
              <Button
                type="submit"
                sx={{ height: '3rem' }}
                variant="contained"
                color="primary"
                onClick={() => {
                  dispatch(
                    userAction.changeManage.request({
                      id: currentUserId,
                      manage_by: currentManage
                    })
                  );
                }}
              >
                Xóa
              </Button>
            )}
          </Stack>
        </Stack>
      </Container>
    </MainContent>
  );
};

export default ChangeManage;
