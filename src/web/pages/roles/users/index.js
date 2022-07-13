import { useEffect, useMemo, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { DataTable, SnackbarWrapper } from 'components/common';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { roleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';

const GetUsers = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, offset, limit, loading, open, message } = useSelector(
    state => state.role
  );

  const [input, setInput] = useState({
    id: 0,
    keyword: '',
    offset: 0,
    limit: limit
  });

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    const { id } = parse(location.hash, { parseNumbers: true });
    getUsersByRoleId({ ...input, id: id });
  }, []);

  // Functions.
  const getUsersByRoleId = ({ id, keyword, offset, limit }) => {
    let params = { id, keyword, offset, limit };
    setInput(params);

    router.push(
      {
        pathname: '/roles/users',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(roleAction.getUsersByRoleId.request(params));
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleClean = () => {
    dispatch(roleAction.cleanMessage());
  };

  const handleGet = () => {
    getUsersByRoleId({ ...input, offset: 0 });
  };

  function onPageChange(type) {
    return v => getUsersByRoleId({ ...input, offset: (v - 1) * input.limit });
  }

  // Render.
  const columns = useMemo(
    () => [
      {
        label: 'Stt',
        id: 'index',
        type: 'index',
        minWidth: 70
      },
      {
        label: 'Tên tài khoản',
        id: 'user_name',
        minWidth: 170
      },
      {
        label: 'Điện thoại',
        id: 'phone',
        minWidth: 170
      },
      {
        label: 'Mã',
        id: 'code',
        minWidth: 170
      },
      {
        label: 'Tên',
        id: 'full_name',
        minWidth: 170
      }
    ],
    []
  );

  return (
    <MainContent>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Danh sách vai trò', uri: '/roles' },
              { label: 'Danh sách tài khoản thuộc vai trò' }
            ]}
          />
        }
      >
        <Box fullWidth>
          <Stack direction="row" spacing={2}>
            <TextField
              size="small"
              style={{ width: 500 }}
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
              onClick={() => handleGet()}
            />
          </Stack>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={false}
        style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
      >
        <SimpleTable
          columns={columns}
          rows={results.items || []}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(results?.total / limit)}
          onPageChange={onPageChange('page')}
        />
      </Box>

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default GetUsers;
