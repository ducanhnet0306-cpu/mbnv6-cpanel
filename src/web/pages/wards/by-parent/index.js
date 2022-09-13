import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SimpleTable,
  SnackbarWrapper
} from 'components/common';
import { Box } from 'components/layout/common';
import { wardAction } from 'redux/actions';
import { useRouter } from 'next/router';

const GetWards = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { results, loading, open, message, onDelete } = useSelector(
    state => state.ward
  );

  const ref = useRef();

  const [idForDelete, setIdForDelete] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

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

  const handleDelete = useCallback(id => {
    setIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(wardAction.deleteWard.request({ id }));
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
                  pathname: '/wards/edit',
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
        <Chip
          label="Tỉnh/Thành"
          onClick={() => router.push({ pathname: '/cities' })}
        />
        <Chip label="Quận/Huyện" onClick={() => router.back()} />
        <Chip label="Phường/Xã" onClick={() => 0} />
      </Breadcrumbs>

      <BackdropLoading loading={loading} />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <CustomButton
          content="Thêm mới"
          size="small"
          theme="buttonCreateSm"
          sx={{ marginBottom: '10px' }}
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
        />
      </Stack>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable columns={columns} rows={results} onChange={() => 0} />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa phường/xã chứ?"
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

export default GetWards;
