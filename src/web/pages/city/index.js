import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';

import { CustomInput, SnackbarWrapper, Title } from 'components/common';
import DataTable from 'components/common/data-table';
import { memo, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions/cities-action';
import { Breadcrumbs, Typography, Link } from '@mui/material';
import { parse, stringify } from 'query-string';

export const RenderCommand = ({ cell, dispatch, router }) => {
  const { id, total_roles } = cell.row.values;
  const handleDelete = e => {
    console.log('id', id);
    e.preventDefault();
    dispatch(cityAction.deleteCity.request({ id }));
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
                pathname: '/city/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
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
        >
          {'Xoá'}
        </Button>
      </Stack>
    </>
  );
};

// Render
function GetCities(props) {
  const dispatch = useDispatch();

  const router = useRouter();

  const { message, open, isFirstLoad, loading, cities } = useSelector(state => {
    console.log(state);
    return state.cities;
  });

  useEffect(() => {
    dispatch(cityAction.getCities.request());
  }, []);

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
  };

  const columns = useMemo(
    () => [
      {
        accessor: 'id',
        Header: 'ID'
      },
      {
        Header: 'Mã',
        accessor: 'code',
        width: 70
      },
      {
        accessor: 'name',
        Header: 'Tên',
        width: 170
      },
      {
        Header: 'Mã-Url',
        accessor: 'code_url',
        width: 70
      },
      {
        accessor: 'sort',
        Header: 'Sắp xếp',
        width: 170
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
    <MainContent>
      <div style={{ paddingTop: 15 }}>
        <Title
          name="Danh sách Tỉnh/Thành"
          url={{ pathname: '/cities/district' }}
        />
        <Stack direction="row" spacing={3}>
          <Button
            variant="contained"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/city/add',
                  hash: ''
                },
                null,
                { shallow: true }
              );
            }}
          >
            Thêm mới
          </Button>
        </Stack>
        <DataTable
          stickyHeader
          {...cities}
          loading={loading}
          columns={columns}
          onChange={() => {}}
          mode="normal"
        />

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => cleanMessage}
            color={message.type}
            content={message.content}
          />
        )}
      </div>
    </MainContent>
  );
}

export default memo(GetCities);
