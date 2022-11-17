import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { roleFunctionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';
import { BackdropLoading, Confirmation } from 'components/common';

const defaultLimit = 5;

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

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [itemToDelete, setItemToDelete] = useState({
    roleId: null,
    functionId: null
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
    const { content, type } = message;
    if (type) {
      toast(content, { type });
    }
  }, [message]);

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

  const handleDelete = (roleId, functionId) => {
    setOpenConfirmation(true);
    setItemToDelete({
      roleId: roleId,
      functionId: functionId
    });
  };
  const onConfirmDelete = item => {
    setOpenConfirmation(false);
    dispatch(roleFunctionAction.removeFunctionFromRole.request(item));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setItemToDelete({
      roleId: null,
      functionId: null
    });
  };

  const actions = item => {
    const functionId = item.id;

    const { roleId } = parse(location.hash, { parseNumbers: true });

    return (
      <>
        <CustomButton
          content="Xóa"
          onClick={() => handleDelete(roleId, functionId)}
        />
      </>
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
        label: 'Thao tác',
        id: 'functions',
        align: 'right',
        width: 170,
        render: item => actions(item)
      }
    ],
    []
  );

  // Render.
  return (
    <>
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
        <BackdropLoading loading={loading} />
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
              content="Tìm kiếm"
              onClick={() => handleGet()}
            />

            <CustomButton
              theme="buttonCreateSm"
              content="Thêm mới"
              sx={{ mb: '10px' }}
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
          </Stack>
        </Box>
      </Page>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns}
          rows={results.items || []}
          page={1 + Math.floor(input?.offset / defaultLimit)}
          count={Math.ceil(results?.total / defaultLimit)}
          onPageChange={onPageChange('page')}
          total={total}
        />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={itemToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default GetFunctions;
