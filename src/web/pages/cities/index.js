import { memo, useEffect, useMemo } from 'react';
import { Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { CustomButton, SnackbarWrapper } from 'components/common';
import { MainContent, BreadCrumb, Page } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';

const GetCities = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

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

  const handleDelete = e => {
    e.preventDefault();
    dispatch(cityAction.deleteCity.request({ id: e.target.id }));
  };

  // Render.
  const renderActions = item => {
    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <CustomButton
            content={'Sửa'}
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/cities/edit',
                  hash: stringify({ id: item.id })
                },
                null,
                { shallow: true }
              );
            }}
          />

          <CustomButton
            content={'Xóa'}
            id={item.id}
            size="small"
            onClick={handleDelete}
          />

          <CustomButton
            content={'Danh sách quận/huyện'}
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/districts/by-parent',
                  hash: stringify({ cityId: item.id })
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
        width: 70
      },
      {
        label: 'Mã',
        id: 'code',
        width: 100
      },
      {
        label: 'Mã URL',
        id: 'code_url',
        width: 100
      },
      {
        label: 'Tên',
        id: 'name',
        width: 150
      },
      {
        label: 'Sort',
        id: 'sort',
        width: 150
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
    <MainContent>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách tỉnh/thành' }]} />
        }
      >
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push({ pathname: '/cities/add' }, null, { shallow: true });
            }}
          />
        </Stack>

        <br />

        <SimpleTable
          loading={loading}
          columns={columns}
          onPageChange={() => 0}
          rows={cities}
        />
      </Page>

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
