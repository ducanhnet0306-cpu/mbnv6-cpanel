import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  CustomButton,
  SnackbarWrapper
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { classifiedBlogAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';
import Head from 'next/head';

const GetClassifiedBlogs = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [classifiedBlogIdForDelete, setClassifiedBlogIdForDelete] =
    useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const { classifiedBlogs, loading, open, onDelete, message } = useSelector(
    state => state.classifiedBlog
  );

  // Effects.
  useEffect(() => {
    getclassifiedBlogs();
  }, []);

  useEffect(() => {
    if (onDelete) getclassifiedBlogs();
  }, [onDelete]);

  // Functions.
  const getclassifiedBlogs = () => {
    dispatch(classifiedBlogAction.getClassifiedBlogs.request());
  };

  const handleClean = () => {
    dispatch(classifiedBlogAction.cleanMessage());
  };

  const onDeleteClassifiedBlog = useCallback(id => {
    setClassifiedBlogIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(classifiedBlogAction.deleteClassifiedBlog.request({ id }));
  };

  const onCancelDelete = () => {
    setClassifiedBlogIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  // Render.
  const renderActions = item => {
    const { id } = item;
    return (
      <>
        <Head>
          <title>SEO | Blogs</title>
        </Head>
        <Stack direction="row" spacing={2} justifyContent="center">
          <CustomButton
            content="Sửa"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/classified-blogs/edit',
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
            onClick={() => onDeleteClassifiedBlog(id)}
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
        type: 'index',
        minWidth: 20
      },
      {
        label: 'Mã',
        id: 'code',
        align: 'center',
        minWidth: 20
      },
      {
        label: 'Tên',
        id: 'name',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'p',
        id: 'p',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'Sort',
        id: 'sort',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'Mã danh mục',
        id: 'category_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Mã danh mục con',
        id: 'subcategory_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Mã thành phố',
        id: 'city_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Mã quận',
        id: 'district_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Mã đường',
        id: 'street_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Mã dự án',
        id: 'project_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Loại tài sản',
        id: 'property_type',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Loại tài sản phụ',
        id: 'property_subtype',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Giá',
        id: 'price',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Khu vực',
        id: 'area',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Rooms',
        id: 'rooms',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Directions',
        id: 'directions',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Legals',
        id: 'legals',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Loại công việc',
        id: 'job_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Loại hợp đồng',
        id: 'contract_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Lương',
        id: 'salary',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Kinh nghiệm',
        id: 'experience',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Giới tính',
        id: 'gender',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Học vấn',
        id: 'education',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Mã nhãn hiệu',
        id: 'brand_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Mã model',
        id: 'model_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Đời xe',
        id: 'vehicle_year',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Tình trạng xe',
        id: 'vehicle_status',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Loại xe',
        id: 'car_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Nhiên liệu',
        id: 'car_fuel',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Xuất xứ xe',
        id: 'vehicle_origin',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Loại xe máy',
        id: 'motorbike_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Công xuất',
        id: 'motorbike_capacity',
        align: 'center',
        minWidth: 120
      },
      {
        id: 'actions',
        label: 'Thao tác',
        headerAlign: 'right',
        align: 'center',
        render: item => renderActions(item)
      }
    ],
    []
  );

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Blogs' }]} />}>
        <BackdropLoading loading={loading} />
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push({ pathname: '/classified-blogs/add' }, null, {
                shallow: true
              });
            }}
            sx={{ marginBottom: '10px' }}
          />
        </Stack>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            onPageChange={() => 0}
            rows={classifiedBlogs}
          />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa blog chứ?"
        open={openConfirmDelete}
        data={classifiedBlogIdForDelete}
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

export default GetClassifiedBlogs;
