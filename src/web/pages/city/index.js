import { Button, Stack } from '@mui/material';

import { SnackbarWrapper, Title } from 'components/common';
import DataTable from 'components/common/data-table';
import { memo, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions/cities-action';
import { stringify } from 'query-string';

export const RenderCommand = ({ cell, dispatch, router }) => {
  const { id } = cell.row.values;
  const handleDelete = e => {
    e.preventDefault();
    dispatch(cityAction.deleteCity.request({ id }));
  };

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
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
          handleClose={() => cleanMessage()}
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

  const [input, setInput] = useState({
    offset: 0,
    limit: 20
  });

  const { message, open, isFirstLoad, loading, cities } = useSelector(state => {
    return state.cities;
  });

  const handlePageChange = (e, value) => {
    const newInput = { ...input, offset: (value - 1) * input.limit };
    setInput(newInput);
    dispatch(cityAction.getCities.request(newInput));
  };

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
    }
    dispatch(cityAction.getCities.request({ offset: 0, limit: 20 }));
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
        <Title name="Danh sách Tỉnh/Thành" url={{ pathname: '/city' }} />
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
          onChange={handlePageChange}
          mode="normal"
        />

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => cleanMessage()}
            color={message.type}
            content={message.content}
          />
        )}
      </div>
    </MainContent>
  );
}

export default memo(GetCities);
