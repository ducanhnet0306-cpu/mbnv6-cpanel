import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { DataTable, SnackbarWrapper } from 'components/common';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { userRoleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';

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
    if (offset < 0) offset = 0;
    let params = { id, keyword, offset, limit };
    setInput(params);

    router.push(
      {
        pathname: '/users/user-role',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(userRoleAction.getRolesByUserId.request(params));
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleClean = () => {
    dispatch(userRoleAction.cleanMessage());
  };

  const handleDelete = id => {
    dispatch(
      userRoleAction.deleteUserRole.request({
        ...userId.current,
        role_id: parseInt(id)
      })
    );
  };

  function handleGet() {
    getRolesByUserId({
      ...input,
      offset: 0,
      limit: limit,
      id: userId.current.id
    });
  }

  function onPageChange(type) {
    return v =>
      getRolesByUserId({
        ...input,
        offset: (v - 1) * limit,
        id: userId.current.id
      });
  }

  // Render.
  const columns = useMemo(
    () => [
      {
        id: 'index',
        type: 'index',
        label: 'Stt',
        minWidth: 70
      },
      {
        label: 'Mã',
        id: 'code',
        minWidth: 170
      },
      {
        label: 'Tên',
        id: 'name',
        minWidth: 170
      },
      {
        label: 'Thao tác',
        headerAlign: 'center',
        align: 'center',
        render: item => (
          <CustomButton content="Xóa" onClick={() => handleDelete(item.id)} />
        )
      }
    ],
    []
  );
  console.log(router);
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Nhân viên', uri: '/users-cpanels' },
              { label: 'Vai trò' }
            ]}
          />
        }
      >
        <Stack direction="row" spacing={1}>
          <CustomButton
            theme="buttonCreateSm"
            content="Thêm mới"
            sx={{ mb: '10px' }}
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/users/user-role/add',
                  hash: `id=${input.id}`
                },
                null,
                { shallow: true }
              );
            }}
          />
        </Stack>

        <Box fullWidth>
          <Stack direction="row" spacing={2}>
            <TextField
              size="small"
              variant="outlined"
              label="Từ khoá"
              color="primary"
              type="search"
              placeholder="Nhập từ khoá để tìm kiếm"
              onBlur={handleBlur('keyword')}
            />

            <CustomButton
              theme="buttonSearchSm"
              content="Hiển thị"
              onClick={handleGet}
            />
          </Stack>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={results.items || []}
            page={1 + Math.floor(input?.offset / limit)}
            count={Math.ceil(results?.total / limit)}
            onPageChange={onPageChange('page')}
          />
        </Box>
      </Page>

      {state && state.message && (
        <SnackbarWrapper
          id={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </>
  );
};

export default GetRoles;
