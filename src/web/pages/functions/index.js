import { MenuItem, Stack, TextField } from '@mui/material';
import { BackdropLoading, Confirmation } from 'components/common';
import { memo, useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { Box, BreadCrumb, Page } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';
import { toast } from 'react-toastify';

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

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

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

    getFunctions({ ...input, keyword: input.keyword.trim(), offset: 0 });
  };

  function handlePageChange(type) {
    return v => onPageChange({ ...input, offset: (v - 1) * input.limit });
  }

  const onPageChange = ({ offset, limit, keyword, is_active }) => {
    if (offset < 0) offset = 0;
    const newInput = { offset, limit, keyword, is_active };
    setInput(newInput);

    router.push(
      {
        pathname: '/functions',
        hash: stringify(newInput)
      },
      undefined,
      { shallow: true }
    );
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

  useEffect(() => {
    const { content, type } = message;

    if (type) {
      toast(content, { type });
      dispatch(functionAction.cleanMessage());
    }
  }, [message.type]);

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(functionAction.deleteFunction.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const RenderCommand = ({ item, dispatch, router }) => {
    const { id, total_roles } = item;
    let has_roles = total_roles !== 0;

    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <CustomButton
            content="Sửa"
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
          />

          <CustomButton
            content="Xóa"
            onClick={() => onDelete(id)}
            disabled={has_roles}
          />
          <CustomButton
            content="Danh sách vai trò"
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
          />
        </Stack>
      </>
    );
  };

  // Render
  const columns = useMemo(
    () => [
      {
        id: 'index',
        label: 'Stt',
        type: 'index',
        align: 'center',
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
        label: 'Diễn giải',
        id: 'description',
        minWidth: 200
      },
      {
        label: 'Trạng thái',
        id: 'is_active',
        minWidth: 100,
        align: 'center',
        type: 'checkbox'
      },
      {
        label: 'Số vai trò',
        align: 'center',
        minWidth: 100,
        id: 'total_roles'
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'right',
        render: item => RenderCommand({ item, dispatch, router })
      }
    ],
    []
  );

  return (
    <>
      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Chức năng' }]} />}
      >
        <BackdropLoading loading={loading} />

        <Box fullWidth>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems="center"
          >
            <TextField
              style={{ width: 250 }}
              size="small"
              id="keyword"
              label="Từ khoá"
              value={input?.keyword !== undefined ? input.keyword : keyword}
              placeholder="Nhập từ khoá để tìm kiếm"
              onChange={handleChange('keyword')}
            />

            <TextField
              size="small"
              id="is-active"
              select
              label="Active"
              variant="outlined"
              value={input?.is_active ? input.is_active : is_active}
              onChange={handleChange('is_active')}
              sx={{ width: 250 }}
            >
              {types.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <CustomButton
              theme="buttonSearchSm"
              content="Tìm kiếm"
              onClick={e => handlePost(e)}
            />

            <CustomButton
              theme="buttonCreateSm"
              content="Thêm mới"
              sx={{ mb: '10px' }}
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
            />
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            total={functions.total}
            columns={columns}
            rows={functions?.items}
            page={1 + Math.floor(input?.offset / limit)}
            count={Math.ceil(functions?.total / limit)}
            onPageChange={handlePageChange('page')}
          />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default memo(Function);
