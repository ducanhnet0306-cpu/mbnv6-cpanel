import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { roleFunctionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { DataTable } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';

const defaultLimit = 5;

const actions = item => {
  const dispatch = useDispatch();

  const functionId = item.id;

  const { roleId } = parse(location.hash, { parseNumbers: true });

  const handleDelete = () => {
    dispatch(
      roleFunctionAction.removeFunctionFromRole.request({ roleId, functionId })
    );
  };

  return (
    <>
      <CustomButton content="Xóa" onClick={() => handleDelete()} />
    </>
  );
};

const columns = [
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
    label: 'Thao tác',
    headerAlign: 'center',
    align: 'right',
    width: 170,
    render: item => actions(item)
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
    if (offset < 0) offset = 0;
    let params = { roleId, keyword, offset, limit };
    setInput(params);

    router.push(
      {
        pathname: '/roles/functions',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    dispatch(roleFunctionAction.getFunctionsByRoleId.request(params));
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = () => {
    GetFunctionsByRoleId({ ...input, offset: 0 });
  };

  function onPageChange(type) {
    return v =>
      GetFunctionsByRoleId({ ...input, offset: (v - 1) * defaultLimit });
  }
  // Render.
  return (
    <MainContent>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Danh sách vai trò', uri: '/roles' },
              { label: 'Danh sách chức năng thuộc vai trò' }
            ]}
          />
        }
      >
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm chức năng"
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
        />
        <br />
        <Box fullWidth>
          <Stack direction="row" spacing={2}>
            <TextField
              style={{ width: 500 }}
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
              onClick={() => handleGet()}
            />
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
          page={1 + Math.floor(input?.offset / defaultLimit)}
          count={Math.ceil(results?.total / defaultLimit)}
          onPageChange={onPageChange('page')}
        />
      </Box>
    </MainContent>
  );
};

export default GetFunctions;
