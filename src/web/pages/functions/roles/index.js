import { Stack } from '@mui/material';
import {
  BackdropLoading,
  CustomInput,
  SnackbarWrapper
} from 'components/common';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { functionAction } from 'redux/actions';
import { useRouter } from 'next/router';
import CustomButton from 'components/common/custom-button';
import SimpleTable from 'components/common/simple-table-design';

const RolesByFunction = () => {
  // Init
  const router = useRouter();
  const dispatch = useDispatch();

  const { message, open, functions, roles, loading } = useSelector(
    state => state.func
  );
  const { offset, limit, keyword, is_active } = functions;

  const [input, setInput] = useState({
    function_id: 0,
    offset: 0,
    limit: 20,
    keyword: ''
  });

  // Functions
  const getRoles = ({ function_id, offset, limit, keyword }) => {
    dispatch(
      functionAction.getRolesByFunctionId.request({
        function_id,
        offset,
        limit,
        keyword
      })
    );
  };

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  function handlePageChange(type) {
    return v => onPageChagne({ ...input, offset: (v - 1) * input.limit });
  }

  const onPageChange = value => {
    router.push(
      {
        pathname: '/functions/roles',
        hash: stringify(value)
      },
      undefined,
      { shallow: true }
    );

    setInput(value);
    getRoles(value);
  };

  const handlePost = e => {
    e.preventDefault();

    router.push(
      {
        pathname: '/functions/roles',
        hash: stringify(input)
      },
      undefined,
      { shallow: true }
    );

    getRoles({ ...input, offset: 0 });
  };

  // Effects
  useEffect(() => {
    if (location.hash) {
      const { function_id } = parse(location.hash, { parseNumbers: true });
      setInput({ ...input, function_id });
      getRoles({ ...input, function_id });
    }
  }, []);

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
        minWidth: 200
      },
      {
        label: 'Tên',
        id: 'name',
        minWidth: 200
      }
    ],
    []
  );

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label: 'Chức năng',
                uri:
                  '/functions#' +
                  stringify({ offset, limit, keyword, is_active })
              },
              { label: 'Danh sách vai trò' }
            ]}
          />
        }
      >
        <BackdropLoading loading={loading} />
        <Box fullWidth>
          <Stack direction="row" spacing={2}>
            <CustomInput
              size="small"
              id="keyword"
              label="Từ khoá"
              inputType="code"
              value={input.keyword}
              placeholder="Nhập từ khoá để tìm kiếm"
              onChange={handleChange('keyword')}
            />
            <CustomButton
              theme="buttonSearchSm"
              content="Tìm kiếm"
              onClick={handlePost}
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
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            total={roles.total}
            columns={columns}
            rows={roles?.items}
            page={1 + Math.floor(input?.offset / limit)}
            count={Math.ceil(roles?.total / limit)}
            onPageChange={handlePageChange('page')}
          />
        </Box>
      </Page>
    </>
  );
};

export default RolesByFunction;
