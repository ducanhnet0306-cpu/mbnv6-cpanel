import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { SnackbarWrapper } from 'components/common';
import { MainContent } from 'components/layout/common';
import { wardAction } from 'redux/actions';
import { useRouter } from 'next/router';
import DataTable from 'components/common/data-table';
import Link from 'next/link';

const GetWards = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, offset, limit, loading, open, message } = useSelector(
    state => state.ward
  );

  const [input, setInput] = useState({
    districtId: 0,
    offset: offset,
    limit: limit
  });

  const ref = useRef();

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    ref.current = parse(location.hash, { parseNumbers: true });

    setInput({ ...input, districtId: ref.current.districtId });
    getWardsByDistrictId({ ...input, districtId: ref.current.districtId });
  }, []);

  // Functions.
  const getWardsByDistrictId = ({ districtId, offset, limit }) => {
    dispatch(
      wardAction.getWardsByDistrictId.request({ districtId, offset, limit })
    );
  };

  const handleClean = () => {
    dispatch(wardAction.cleanMessage());
  };

  const handleDelete = e => {
    e.preventDefault();
    dispatch(wardAction.deleteWard.request({ id: e.target.id }));
  };

  const handleGet = (e, value = 1) => {
    let offset = value === 1 ? 0 : (value - 1) * input.limit;
    let params = { ...input, offset: offset };

    router.push(
      {
        pathname: '/ward/by-parent',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    getWardsByDistrictId(params);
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
                  pathname: '/ward/edit',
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
      <h1>Danh sách phường/xã thuộc quận/huyện</h1>

      <br />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <Link href={{ pathname: '/city' }} passHref>
          <Button style={{ height: '3.5rem' }} variant="contained">
            Back
          </Button>
        </Link>
      </Stack>

      <br />

      <DataTable
        stickyHeader
        mode="normal"
        loading={loading}
        columns={columns}
        onChange={handleGet}
        {...results}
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
