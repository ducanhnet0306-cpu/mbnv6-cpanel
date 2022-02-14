import { useEffect, useMemo, useRef } from 'react';
import { Button, Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { wardAction } from 'redux/actions';
import { useRouter } from 'next/router';
import DataTable from 'components/common/data-table';

const GetWards = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, loading, open, message, onDelete } = useSelector(
    state => state.ward
  );

  const ref = useRef();

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    ref.current = parse(location.hash, { parseNumbers: true });

    getWardsByDistrictId({ districtId: ref.current.districtId });
  }, []);

  useEffect(() => {
    if (onDelete) getWardsByDistrictId({ districtId: ref.current.districtId });
  }, [onDelete]);

  // Functions.
  const getWardsByDistrictId = ({ districtId }) => {
    dispatch(wardAction.getWardsByDistrictId.request({ districtId }));
  };

  const handleClean = () => {
    dispatch(wardAction.cleanMessage());
  };

  const handleDelete = e => {
    e.preventDefault();
    dispatch(wardAction.deleteWard.request({ id: e.target.id }));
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
                  pathname: '/wards/edit',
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
        <Chip
          label="Tỉnh/Thành"
          onClick={() => router.push({ pathname: '/cities' })}
        />
        <Chip label="Quận/Huyện" onClick={() => router.back()} />
        <Chip label="Phường/Xã" onClick={() => 0} />
      </Breadcrumbs>

      <br />

      <h1>Danh sách phường/xã thuộc quận/huyện</h1>

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <Button
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/wards/add',
                hash: stringify({ districtId: ref.current.districtId })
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
        items={results}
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

export default GetWards;
