import { memo, useEffect, useMemo } from 'react';
import { Button, Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { useRouter } from 'next/router';
import DataTable from 'components/common/data-table';

const GetCities = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, loading, open, message, onDelete } = useSelector(
    state => state.city
  );

  // Effects.
  useEffect(() => {
    getCities();
  }, []);

  useEffect(() => {
    if (onDelete) getCities();
  }, [onDelete]);

  // Functions.
  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  const handleClean = () => {
    dispatch(cityAction.cleanMessage());
  };

  const handleDelete = e => {
    e.preventDefault();
    dispatch(cityAction.deleteCity.request({ id: e.target.id }));
  };

  // Render.
  const renderActions = cell => {
    const { id } = cell.row.original;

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
                  pathname: '/cities/edit',
                  hash: stringify({ id })
                },
                null,
                { shallow: true }
              );
            }}
          >
            Sửa
          </Button>

          <Button
            color="error"
            id={id}
            size="small"
            variant="contained"
            onClick={handleDelete}
          >
            Xóa
          </Button>

          <Button
            color="warning"
            size="small"
            variant="contained"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/districts/by-parent',
                  hash: stringify({ cityId: id })
                },
                null,
                { shallow: true }
              );
            }}
          >
            Danh sách quận/huyện
          </Button>
        </Stack>
      </>
    );
  };

  const columns = useMemo(
    () => [
      {
        Header: '#',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 70
      },
      {
        Header: 'Mã',
        accessor: 'code',
        width: 100
      },
      {
        Header: 'Mã URL',
        accessor: 'code_url',
        width: 100
      },
      {
        Header: 'Tên',
        accessor: 'name',
        width: 150
      },
      {
        Header: 'Sort',
        accessor: 'sort',
        width: 150
      },
      {
        id: 'actions',
        Header: 'Thao tác',
        headerAlign: 'center',
        align: 'center',
        Cell: cell => renderActions(cell)
      }
    ],
    []
  );

  return (
    <MainContent>
      <br />

      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="Tỉnh/Thành" onClick={() => 0} />
      </Breadcrumbs>

      <br />

      <h1>Danh sách tỉnh/thành</h1>

      <br />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <Button
          variant="contained"
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push({ pathname: '/cities/add' }, null, { shallow: true });
          }}
        >
          Thêm
        </Button>
      </Stack>

      <br />

      <DataTable
        stickyHeader
        mode="none"
        loading={loading}
        columns={columns}
        onChange={() => 0}
        items={results}
      />

      {message && (
        <SnackbarWrapper
          id={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default memo(GetCities);
