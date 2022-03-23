import { useEffect, useMemo, useRef } from 'react';
import { Button, Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { useRouter } from 'next/router';
import DataTable from 'components/common/data-table';
import Link from 'next/link';

const GetDistricts = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { districts, loading, open, message, onDelete } = useSelector(
    state => state.city
  );

  const ref = useRef();

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    ref.current = parse(location.hash, { parseNumbers: true });

    getDistrictsByCityId({ cityId: ref.current.cityId });
  }, []);

  useEffect(() => {
    if (onDelete) getDistrictsByCityId({ cityId: ref.current.cityId });
  }, [onDelete]);

  // Functions.
  const getDistrictsByCityId = ({ cityId }) => {
    dispatch(cityAction.getDistrictsByCityId.request({ cityId }));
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
                  pathname: '/districts/edit',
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
            size="small"
            variant="contained"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/wards/by-parent',
                  hash: stringify({ districtId: id })
                },
                null,
                { shallow: true }
              );
            }}
          >
            Danh sách phường/xã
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
        Header: 'ID',
        accessor: 'id',
        width: 170
      },
      {
        Header: 'Mã',
        accessor: 'code',
        width: 170
      },
      {
        Header: 'Mã URL',
        accessor: 'code_url',
        width: 170
      },
      {
        Header: 'Tên',
        accessor: 'name',
        width: 170
      },
      {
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
        <Chip label="Tỉnh/Thành" onClick={() => router.back()} />
        <Chip label="Quận/Huyện" onClick={() => 0} />
      </Breadcrumbs>

      <br />

      <h1>Danh sách quận/huyện thuộc tỉnh/thành</h1>

      <br />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <Button
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/districts/add',
                hash: stringify({ cityId: ref.current.cityId })
              },
              null,
              { shallow: true }
            );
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
        items={districts}
      />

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

export default GetDistricts;
