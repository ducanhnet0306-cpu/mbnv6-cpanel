import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { SnackbarWrapper, Title } from 'components/common';
import { action, userAction } from 'redux/actions';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';

import DataTable from 'components/common/data-table';
import { MainContent } from 'components/layout/common';
import VerificationDetail from './detail';
import { useRouter } from 'next/router';

const codeTypes = [
  {
    value: 'idcard',
    label: 'CCCD'
  },
  {
    value: 'passport',
    label: 'Passport'
  }
];

const RenderCommand = ({ cell, dispatch, router }) => {
  const { user_id } = cell.row.values;

  return (
    <Stack direction="row" spacing={2}>
      {user_id && (
        <Button
          color="success"
          size="medium"
          variant="outlined"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/users/user-verification',
                hash: stringify({ edit: '', id: user_id })
              },
              null,
              { shallow: false }
            );
            dispatch(userAction.getVerificationById.request({ id: user_id }));
          }}
        >
          {'Thông tin xác thực'}
        </Button>
      )}
    </Stack>
  );
};

const UserVerification = () => {
  // Init

  const {
    lookupCustomer,
    verificationDetail,
    open,
    message,
    loading,
    isFirstLoad,
    isReload
  } = useSelector(state => state.user);
  const { code, code_type } = lookupCustomer;

  const dispatch = useDispatch();

  const router = useRouter();

  const [input, setInput] = useState();

  // Functions
  const getCustomer = ({ code, code_type }) => {
    dispatch(userAction.lookupCustomer.request({ code, code_type }));
  };

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handlePost = e => {
    e.preventDefault();

    router.push({
      pathname: '/users/user-verification',
      hash: stringify(input)
    });

    getCustomer({ ...input });
  };

  const columns = useMemo(
    () => [
      {
        Header: '#',
        accessor: 'index',
        width: 50
      },
      {
        Header: 'Hạng mục',
        accessor: 'column_name',
        width: 200
      },
      {
        Header: 'Nội dung',
        accessor: 'column_value',
        width: 170
      },
      {
        accessor: 'images'
      },
      {
        accessor: 'user_id'
      },
      {
        id: 'commands',
        Header: 'Chức năng',
        Cell: cell => RenderCommand({ cell, dispatch, router }),
        width: 300
      }
    ],
    []
  );

  // Effects
  useEffect(() => {
    const { code, code_type } = lookupCustomer;
    // FirstLoad
    if (isFirstLoad) {
      // Refresh
      if (location.hash) {
        const params = parse(location.hash);
        getCustomer({ ...params });
        setInput({ ...params });
      }
      // True firstLoad
      else {
        //Extract initialState from store then setLocalInput (input)
        setInput({ code, code_type });
      }
    }
    // Redirect, Reload
    else {
      router.push(
        {
          pathname: '/users/user-verification',
          hash: stringify({ code, code_type })
        },
        undefined,
        { shallow: true }
      );
      getCustomer({ code, code_type });
      setInput({ code, code_type });
    }
  }, [isReload]);

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title
            name="Tài khoản: Thông tin xác thực"
            url={{ pathname: '/users/user-verification' }}
          />
          <Stack direction="row" spacing={3}>
            <TextField
              id="code-input"
              label="Thông tin tìm kiếm"
              value={input?.code ? input.code : code}
              placeholder="Nhập..."
              onChange={handleChange('code')}
            />

            <TextField
              id="code-type-select"
              select
              label="Loại thông tin"
              value={input?.code_type ? input.code_type : code_type}
              variant="outlined"
              onChange={handleChange('code_type')}
              sx={{ width: 150 }}
            >
              {codeTypes.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <Button variant="contained" onClick={e => handlePost(e)}>
              Hiển thị
            </Button>
          </Stack>

          <DataTable
            stickyHeader
            {...lookupCustomer}
            hiddenColumns={['images', 'customer_id', 'user_id', 'index']}
            onChange={() => {}}
            loading={loading}
            columns={columns}
            mode="none"
          />

          {message && (
            <SnackbarWrapper
              key={message.type}
              open={open}
              handleClose={() => dispatch(userAction.cleanMessage())}
              color={message.type}
              content={message.content}
            />
          )}

          {verificationDetail.open && <VerificationDetail />}
        </div>
      </MainContent>
    </>
  );
};

export default UserVerification;
