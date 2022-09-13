import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  DataTable,
  SimpleTable,
  SnackbarWrapper
} from 'components/common';
import { Box, MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { useRouter } from 'next/router';

const GetDistricts = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { districts, loading, open, message, onDelete } = useSelector(
    state => state.city
  );

  const ref = useRef();

  const [idForDelete, setIdForDelete] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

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

  const handleDelete = useCallback(id => {
    setIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(cityAction.deleteCity.request({ id }));
  };

  const onCancelDelete = () => {
    setIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  // Render.
  const renderActions = cell => {
    const { id } = cell;

    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <CustomButton
            content="Sửa"
            size="small"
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
          />

          <CustomButton
            content="Xóa"
            size="small"
            onClick={() => handleDelete(id)}
          />

          <CustomButton
            content="Danh sách phường/xã"
            size="small"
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
          />
        </Stack>
      </>
    );
  };

  const columns = useMemo(
    () => [
      {
        label: 'Stt',
        align: 'center',
        id: 'index',
        minWidth: 70
      },
      {
        label: 'ID',
        id: 'id',
        minWidth: 170
      },
      {
        label: 'Mã',
        id: 'code',
        minWidth: 170
      },
      {
        label: 'Mã URL',
        id: 'code_url',
        minWidth: 170
      },
      {
        label: 'Tên',
        id: 'name',
        minWidth: 170
      },
      {
        label: 'Thao tác',
        align: 'right',
        render: cell => renderActions(cell)
      }
    ],
    []
  );

  return (
    <>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="Tỉnh/Thành" onClick={() => router.back()} />
        <Chip label="Quận/Huyện" onClick={() => 0} />
      </Breadcrumbs>

      <BackdropLoading loading={loading} />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          size="small"
          sx={{ marginBottom: '10px' }}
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
        />
      </Stack>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable columns={columns} rows={districts} onChange={() => 0} />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa quận/huyện chứ?"
        open={openConfirmDelete}
        data={idForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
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
    </>
  );
};

export default GetDistricts;
