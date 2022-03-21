import { Button, MenuItem, Stack, TextField } from '@mui/material';
import DataTable, { RenderIsActive } from 'components/common/data-table';
import { SnackbarWrapper, Title } from 'components/common';
import { memo, useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { useRouter } from 'next/router';

const RenderCommand = ({ cell, dispatch, router }) => {
  const { id, total_roles } = cell.row.values;
  let has_roles = total_roles !== 0;

  const handleDelete = e => {
    e.preventDefault();
    dispatch(functionAction.deleteFunction.request({ id: id }));
  };
  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/functions/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: false }
            );
          }}
        >
          {'Sửa'}
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={handleDelete}
          disabled={has_roles}
        >
          {'Xoá'}
        </Button>

        <Button
          color="info"
          size="small"
          variant="contained"
          disabled={!has_roles}
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/functions/roles',
                hash: stringify({ function_id: id })
              },
              null,
              { shallow: true }
            );
          }}
        >
          {'Danh sách vai trò'}
        </Button>
      </Stack>
    </>
  );
};

const types = [
  {
    value: '',
    label: 'Tất cả'
  },
  {
    value: 'true',
    label: 'Đang sử dụng'
  },
  {
    value: 'false',
    label: 'Không sử dụng'
  }
];

const Function = () => {
  // Init
  const dispatch = useDispatch();

  const router = useRouter();

  const { message, open, isFirstLoad, loading, functions } = useSelector(
    state => state.func
  );

  const { offset, limit, keyword, is_active } = functions;

  const [input, setInput] = useState();

  // Functions
  const getFunctions = ({ offset, limit, keyword, is_active }) => {
    dispatch(
      functionAction.getFunctions.request({ offset, limit, keyword, is_active })
    );
  };

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handlePost = e => {
    e.preventDefault();

    router.push(
      {
        pathname: '/functions',
        hash: stringify(input)
      },
      undefined,
      { shallow: true }
    );

    getFunctions({ ...input, offset: 0 });
  };

  const handlePageChange = (e, value) => {
    e.preventDefault();
    const newInput = { ...input, offset: (value - 1) * input.limit };

    router.push(
      {
        pathname: '/functions',
        hash: stringify(newInput)
      },
      undefined,
      { shallow: true }
    );

    setInput(newInput);
    getFunctions(newInput);
  };

  // Effects
  useEffect(() => {
    // FirstLoad
    if (isFirstLoad) {
      // Refresh
      if (location.hash) {
        const params = parse(location.hash, { parseNumbers: true });
        getFunctions({ ...params });
        setInput({ ...params });
      }
      // True firstLoad
      else {
        //Extract initialState from store then setLocalInput (input)
        setInput({ offset, limit, keyword, is_active });
      }
    }

    // Redirect, Reload
    else {
      router.push(
        {
          pathname: '/functions',
          hash: stringify({ offset, limit, keyword, is_active })
        },
        undefined,
        { shallow: true }
      );
      getFunctions({ offset, limit, keyword, is_active });
      setInput({ offset, limit, keyword, is_active });
    }
  }, [functions.isReload]);

  // Render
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
        accessor: 'id',
        Header: 'ID'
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
        Header: 'Diễn giải',
        accessor: 'description',
        width: 200
      },
      {
        Header: 'Trạng thái',
        accessor: 'is_active',
        headerAlign: 'center',
        align: 'center',
        width: 80,
        Cell: RenderIsActive
      },
      {
        Header: 'Số vai trò',
        accessor: 'total_roles'
      },
      {
        id: 'commands',
        Header: '',
        Cell: cell => RenderCommand({ cell, dispatch, router })
      }
    ],
    []
  );

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title name="Chức năng" url={{ pathname: '/functions' }} />
          <Stack direction="row" spacing={3}>
            <TextField
              id="keyword"
              label="Từ khoá"
              value={input?.keyword ? input.keyword : keyword}
              placeholder="Nhập từ khoá để tìm kiếm"
              onChange={handleChange('keyword')}
            />

            <TextField
              id="is-active"
              select
              label="Active"
              variant="outlined"
              value={input?.is_active ? input.is_active : is_active}
              onChange={handleChange('is_active')}
              sx={{ width: 150 }}
            >
              {types.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <Button variant="contained" onClick={e => handlePost(e)}>
              Hiển thị
            </Button>

            <Button
              color="warning"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/functions/add',
                    hash: ''
                  },
                  null,
                  { shallow: true }
                );
              }}
            >
              Thêm mới chức năng
            </Button>
          </Stack>

          <DataTable
            stickyHeader
            {...functions}
            loading={loading}
            columns={columns}
            onChange={handlePageChange}
            mode="normal"
          />

          {message && (
            <SnackbarWrapper
              key={message.type}
              open={open}
              handleClose={() => dispatch(functionAction.cleanMessage())}
              color={message.type}
              content={message.content}
            />
          )}
        </div>
      </MainContent>
    </>
  );
};

export default memo(Function);
