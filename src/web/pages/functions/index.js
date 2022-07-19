import { MenuItem, Stack, TextField } from '@mui/material';
import {
  DataTable,
  RenderIsActive,
  SnackbarWrapper,
  Title
} from 'components/common';
import { memo, useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';

const RenderCommand = ({ item, dispatch, router }) => {
  const { id, total_roles } = item;
  let has_roles = total_roles !== 0;

  const handleDelete = e => {
    e.preventDefault();
    dispatch(functionAction.deleteFunction.request({ id: id }));
  };

  return (
    <>
      <Stack direction="row" spacing={2}>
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
          onClick={e => handleDelete(e)}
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

  // Render
  const columns = useMemo(
    () => [
      {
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
        label: 'Diễn giải',
        id: 'description',
        minWidth: 200
      },
      {
        label: 'Trạng thái',
        id: 'is_active',
        minWidth: 80,
        type: 'checkbox'
      },
      {
        label: 'Số vai trò',
        id: 'total_roles'
      },
      {
        id: 'commands',
        Header: '',
        render: item => RenderCommand({ item, dispatch, router })
      }
    ],
    []
  );

  return (
    <>
      <MainContent>
        <Page
          BreadcrumbRender={<BreadCrumb options={[{ label: 'Chức năng' }]} />}
        >
          <CustomButton
            theme="buttonCreateSm"
            content="Thêm mới"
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
          <br />
          <Box fullWidth>
            <Stack direction="row" spacing={3}>
              <TextField
                style={{ width: 515 }}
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
                sx={{ width: 150 }}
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
            </Stack>
            {message && (
              <SnackbarWrapper
                key={message.type}
                open={open}
                handleClose={() => dispatch(functionAction.cleanMessage())}
                color={message.type}
                content={message.content}
              />
            )}
          </Box>
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -24, overflow: 'hidden' }}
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
      </MainContent>
    </>
  );
};

export default memo(Function);
