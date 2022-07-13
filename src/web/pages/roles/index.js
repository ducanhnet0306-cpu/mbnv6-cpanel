import { memo, useEffect, useMemo, useState } from 'react';
import { Button, FormControl, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { DataTable, SnackbarWrapper } from 'components/common';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { roleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';

const GetRoles = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, offset, limit, loading, open, message, onDelete } =
    useSelector(state => state.role);

  const [input, setInput] = useState({
    keyword: '',
    offset: 0,
    limit: limit
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      // Refresh page, hash is available for routing.
      const params = parse(location.hash, { parseNumbers: true });

      getRoles(params);
      setInput(params);
    } else {
      // First load/Redirect to page through the menu bar, hash is not available for routing.
      handleGet();
    }
  }, []);

  useEffect(() => {
    if (onDelete) getRoles({ keyword: input.keyword, offset, limit });
  }, [onDelete]);

  // Functions.
  const getRoles = ({ keyword, offset, limit }) => {
    if (offset < 0) offset = 0;

    let params = { keyword, offset, limit };
    setInput(params);

    router.push(
      {
        pathname: '/roles',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(roleAction.getRoles.request(params));
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleClean = () => {
    dispatch(roleAction.cleanMessage());
  };

  const handleDelete = id => {
    dispatch(roleAction.deleteRole.request({ id: id }));
  };

  const handleGet = () => {
    getRoles({ ...input, offset: 0, limit: input.limit });
  };

  function onPageChange(type) {
    return v =>
      getRoles({ ...input, offset: (v - 1) * input.limit, limit: input.limit });
  }

  // Render.
  const renderActions = item => {
    const { id } = item;

    return (
      <Stack direction="row" spacing={2}>
        <CustomButton
          content="Sửa"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/roles/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <CustomButton content="Xóa" onClick={() => handleDelete(id)} />

        <CustomButton
          content="Danh sách tài khoản"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/roles/users',
                hash: stringify({ id: id })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <CustomButton
          content="Danh sách chức năng"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/roles/functions',
                hash: stringify({ roleId: id })
              },
              null,
              { shallow: true }
            );
          }}
        />
      </Stack>
    );
  };

  const columns = useMemo(
    () => [
      {
        label: 'Stt',
        id: 'index',
        type: 'index',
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
        id: 'actions',
        label: 'Thao tác',
        align: 'right',
        width: 200,
        render: item => renderActions(item)
      }
    ],
    []
  );

  return (
    <MainContent>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách vai trò' }]} />
        }
      >
        <CustomButton
          theme="buttonCreateSm"
          content="Tạo mới vai trò"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/roles/add',
                hash: ''
              },
              null,
              { shallow: true }
            );
          }}
        />
        <br />
        <Box fullWidth>
          <Stack direction="row" gap={2} flexWrap="wrap">
            <FormControl style={{ width: 500 }}>
              <TextField
                size="small"
                variant="outlined"
                label="Từ khoá"
                color="primary"
                type="search"
                placeholder="Nhập từ khoá để tìm kiếm"
                onBlur={handleBlur('keyword')}
              />
            </FormControl>

            <FormControl>
              <CustomButton
                content="Hiển thị"
                theme="buttonSearchSm"
                onClick={() => handleGet()}
              />
            </FormControl>
          </Stack>
        </Box>
      </Page>

      <br />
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

export default memo(GetRoles);
