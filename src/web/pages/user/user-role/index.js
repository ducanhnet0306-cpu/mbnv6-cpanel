import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { userRoleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import DataTable from 'components/common/data-table';
import Link from 'next/link';

const GetRoles = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const state = useSelector(state => state.userRole);

  const { results, keyword, offset, limit, loading, open, message, onDelete } =
    state;

  const [input, setInput] = useState({
    id: 0,
    keyword: keyword,
    offset: offset,
    limit: limit
  });

  const userId = useRef();

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    userId.current = parse(location.hash, { parseNumbers: true });

    getRolesByUserId({ ...input, id: userId.current.id });
    setInput({ ...input, id: userId.current.id });
  }, []);

  useEffect(() => {
    if (onDelete)
      getRolesByUserId({ id: userId.current.id, keyword, offset, limit });
  }, [onDelete]);

  // Functions.
  const getRolesByUserId = ({ id, keyword, offset, limit }) => {
    dispatch(
      userRoleAction.getRolesByUserId.request({ id, keyword, offset, limit })
    );
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleClean = () => {
    dispatch(userRoleAction.cleanMessage());
  };

  const handleDelete = e => {
    dispatch(
      userRoleAction.deleteUserRole.request({
        ...userId.current,
        role_id: parseInt(e.target.id)
      })
    );
  };

  const handleGet = (e, value = 1) => {
    let offset = value === 1 ? 0 : (value - 1) * input.limit;
    let params = { ...input, offset: offset, id: userId.current.id };

    router.push(
      {
        pathname: '/user/user-role',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    getRolesByUserId(params);
  };

  // Render.
  const columns = useMemo(
    () => [
      {
        Header: '#',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 70
      },
      {
        Header: 'Mã',
        accessor: 'code',
        width: 170
      },
      {
        Header: 'Tên',
        accessor: 'name',
        width: 170
      },
      {
        Header: 'Thao tác',
        headerAlign: 'center',
        align: 'center',
        Cell: cell => (
          <Button
            color="error"
            id={cell.row.original.id}
            size="small"
            variant="contained"
            onClick={handleDelete}
          >
            Xóa
          </Button>
        )
      }
    ],
    []
  );

  return (
    <MainContent>
      <h1>Danh sách vai trò thuộc tài khoản</h1>

      <br />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <TextField
          variant="outlined"
          label="Từ khoá"
          color="primary"
          type="search"
          placeholder="Nhập từ khoá để tìm kiếm"
          onBlur={handleBlur('keyword')}
        />

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={handleGet}
        >
          Hiển thị
        </Button>

        <Button
          variant="contained"
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/user/user-role/add',
                hash: `id=${input.id}`
              },
              null,
              { shallow: true }
            );
          }}
        >
          Thêm vai trò
        </Button>

        <Link href="/user">
          <Button style={{ height: '3.5rem' }} variant="contained">
            Back
          </Button>
        </Link>
      </Stack>

      <br />

      <DataTable
        stickyHeader
        mode="normal"
        loading={loading}
        columns={columns}
        onChange={handleGet}
        {...results}
      />

      {state && state.message && (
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

export default GetRoles;
