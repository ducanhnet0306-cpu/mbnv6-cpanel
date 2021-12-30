import { memo, useEffect, useMemo, useRef, useState } from 'react';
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
import { parse, stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { roleAction, userRoleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import Link from 'next/link';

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
        role_id: e.target.id
      })
    );
  };

  // Render.
  return (
    <MainContent>
      <Container maxWidth="sm">
        <h1>Add a role</h1>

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

          <Button
            id={role}
            type="submit"
            sx={{ height: '3.5rem' }}
            variant="contained"
            color="primary"
            onClick={handlePost}
          >
            Tạo mới
          </Button>

          <Link
            href={{
              pathname: '/user/user-role',
              hash: stringify({ ...userId.current })
            }}
            passHref
          >
            <Button style={{ height: '3.5rem' }} variant="contained">
              Back
            </Button>
          </Link>
        </Stack>
      </Container>

      {userRoleState && userRoleState.message && (
        <SnackbarWrapper
          id={message.type}
          open={open}
          handleClose={() => handleClean}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default AddRole;
