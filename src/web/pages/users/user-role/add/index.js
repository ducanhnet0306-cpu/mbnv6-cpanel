import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Container,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { BreadCrumb, MainContent } from 'components/layout/common';
import { roleAction, userRoleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';

const AddRole = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const roleState = useSelector(state => state.role);

  const userRoleState = useSelector(state => state.userRole);

  const {
    results: { items }
  } = roleState;

  const { open, message } = userRoleState;

  const [role, setRole] = useState('');

  const userId = useRef();

  // Effects.
  useEffect(() => {
    getRoles();
  }, []);

  // Functions.
  const getRoles = () => {
    userId.current = parse(location.hash, { parseNumbers: true });

    dispatch(
      roleAction.getRoles.request({
        keyword: '',
        offset: 0,
        limit: 1000,
        noPaging: true
      })
    );
  };

  const handleClean = () => {
    dispatch(userRoleAction.cleanMessage());
  };

  const handleChange = e => {
    setRole(e.target.value);
  };

  const handlePost = e => {
    dispatch(
      userRoleAction.addUserRole.request({
        ...userId.current,
        role_id: role
      })
    );
  };

  // Render.
  return (
    <MainContent>
      <Container maxWidth="sm">
        <BreadCrumb
          options={[
            { label: 'Nhân viên' },
            { label: 'Vai trò' },
            { label: 'Thêm mới' }
          ]}
        />

        <br />

        <Stack spacing={2} divider={<Divider flexItem />}>
          <FormControl>
            <InputLabel id="role-select">Role</InputLabel>
            <Select
              labelId="role-select"
              value={role}
              label="Role"
              onChange={handleChange}
            >
              {items.map((x, index) => (
                <MenuItem key={`role-${index}`} value={x.id}>
                  {x.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Stack direction="row" spacing={2}>
            <FormControl>
              <CustomButton
                theme="buttonBackSm"
                content="Quay lại"
                onClick={() => router.back()}
              />
            </FormControl>
            <CustomButton
              type="submit"
              theme="buttonCreateSm"
              content="Tạo mới"
              onClick={handlePost}
            />
          </Stack>
        </Stack>
      </Container>

      {userRoleState && userRoleState.message && (
        <SnackbarWrapper
          id={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default AddRole;
