import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { roleFunctionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import DataTable from 'components/common/data-table';

const defaultLimit = 5;

const actions = cell => {
  const dispatch = useDispatch();

  const functionId = cell.row.original.id;

  const { roleId } = parse(location.hash, { parseNumbers: true });

  const handleDelete = () => {
    dispatch(
      roleFunctionAction.removeFunctionFromRole.request({ roleId, functionId })
    );
  };

  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="error"
          id={roleId}
          size="small"
          variant="contained"
          onClick={handleDelete}
        >
          Xóa
        </Button>
      </Stack>
    </>
  );
};

const columns = [
  {
    Header: '#',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 70
  },
  {
    Header: 'ID',
    headerAlign: 'center',
    align: 'center',
    accessor: 'id',
    Header: 'ID'
  },
  {
    Header: 'Mã',
    headerAlign: 'center',
    align: 'center',
    accessor: 'code',
    width: 170
  },
  {
    Header: 'Tên',
    headerAlign: 'center',
    align: 'center',
    accessor: 'name',
    width: 170
  },
  {
    Header: 'Thao tác',
    headerAlign: 'center',
    align: 'center',
    Cell: cell => actions(cell)
  }
];

const GetFunctions = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getFunctionsByRoleId: { results, loading, message, onDelete }
  } = useSelector(state => state.roleFunction);

  const { total, page, pageCount } = results;

  const [input, setInput] = useState({
    roleId: 0,
    keyword: '',
    offset: 0,
    limit: defaultLimit
  });

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    const { roleId } = parse(location.hash, { parseNumbers: true });

    setInput({ ...input, roleId: roleId });
    GetFunctionsByRoleId({ ...input, roleId: roleId });
  }, []);

  useEffect(() => {
    if (onDelete) {
      let offset =
        total % defaultLimit === 1 && page === pageCount
          ? input.offset - defaultLimit
          : input.offset;

      GetFunctionsByRoleId({ ...input, offset: offset });
    }
  }, [onDelete]);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const GetFunctionsByRoleId = ({ roleId, keyword, offset, limit }) => {
    setInput({ roleId, keyword, offset, limit });

    router.push(
      {
        pathname: '/roles/functions',
        hash: stringify({ roleId, keyword, offset, limit })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      roleFunctionAction.getFunctionsByRoleId.request({
        roleId,
        keyword,
        offset,
        limit
      })
    );
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = (e, page = 1) => {
    let offset = (page - 1) * defaultLimit;
    let params = { ...input, offset: offset };

    GetFunctionsByRoleId(params);
  };

  // Render.
  return (
    <MainContent>
      <h1>Danh sách chức năng thuộc vai trò</h1>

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
                pathname: '/roles/functions/add',
                hash: stringify({ roleId: input.roleId })
              },
              null,
              { shallow: true }
            );
          }}
        >
          Thêm chức năng
        </Button>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() => router.push('/roles')}
        >
          Back
        </Button>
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
    </MainContent>
  );
};

export default GetFunctions;
