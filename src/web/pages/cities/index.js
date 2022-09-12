import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  CustomButton,
  SnackbarWrapper
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';

const GetCities = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [citiesIdForDelete, setCitiesIdForDelete] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const { cities, loading, open, message, onDelete } = useSelector(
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

  const onDeleteCities = useCallback(id => {
    setCitiesIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(cityAction.deleteCity.request({ id }));
  };

  const onCancelDelete = () => {
    setCitiesIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  // Render.
  const renderActions = item => {
    const { id } = item;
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
                  pathname: '/cities/edit',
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
            onClick={() => onDeleteCities(id)}
          />

          <CustomButton
            content={'Danh sách quận/huyện'}
            size="small"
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
          />
        </Stack>
      </>
    );
  };

  const columns = useMemo(
    () => [
      {
        label: 'STT',
        headerAlign: 'center',
        align: 'center',
        id: 'index',
        minWidth: 70
      },
      {
        label: 'Mã',
        id: 'code',
        minWidth: 100
      },
      {
        label: 'Mã URL',
        id: 'code_url',
        minWidth: 100
      },
      {
        label: 'Tên',
        id: 'name',
        minWidth: 150
      },
      {
        label: 'Sort',
        id: 'sort',
        minWidth: 150
      },
      {
        id: 'actions',
        label: 'Thao tác',
        headerAlign: 'center',
        align: 'right',
        render: item => renderActions(item)
      }
    ],
    []
  );

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách tỉnh/thành' }]} />
        }
      >
        <BackdropLoading loading={loading} />
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push({ pathname: '/cities/add' }, null, { shallow: true });
            }}
            sx={{ marginBottom: '10px' }}
          />
        </Stack>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable columns={columns} onPageChange={() => 0} rows={cities} />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa tỉnh chứ?"
        open={openConfirmDelete}
        data={citiesIdForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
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
    </>
  );
};

export default memo(GetCities);
