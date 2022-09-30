import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse, stringify } from 'query-string';
import { BackdropLoading, CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { classifiedBlogAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';
import Head from 'next/head';

const defaultLimit = 20;
const defaultPage = 1;

const GetClassifiedBlogs = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [params, setParams] = useState();

  const [classifiedBlogIdForDelete, setClassifiedBlogIdForDelete] =
    useState(null);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const [curPage, setCurPage] = useState(defaultPage);

  const { classifiedBlogs, loading, onDelete, message, pageCount, total } =
    useSelector(state => state.classifiedBlog);

  // Effects.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      setCurPage(data.offset / data.limit + 1);
      setParams(data);
      getclassifiedBlogs(data);
    }
  }, []);

  useEffect(() => {
    if (onDelete) getclassifiedBlogs(params);
  }, [onDelete]);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Functions.
  const getclassifiedBlogs = data => {
    dispatch(classifiedBlogAction.getClassifiedBlogs.request(data));
  };

  const handleClean = () => {
    dispatch(classifiedBlogAction.cleanMessage());
  };

  const getPageClassifiedBlogs = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push(
      { pathname: '/classified-blogs', hash: stringify(data) },
      undefined,
      {
        shallow: true
      }
    );
    getclassifiedBlogs(data);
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

  const pageChangeHandler = page => {
    setCurPage(page);
    getPageClassifiedBlogs(params, page);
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
        label: 'Mã số',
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
        label: 'Sắp xếp',
        id: 'sort',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'Chuyên mục chính',
        id: 'category_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Chuyên mục cấp 2',
        id: 'subcategory_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Tỉnh/Thành',
        id: 'city_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Quận/Huyện',
        id: 'district_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Phường/Xã',
        id: 'ward_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Đường',
        id: 'street_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Dự án',
        id: 'project_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Loại bất động sản',
        id: 'property_type',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Kiểu bất động sản',
        id: 'property_subtype',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'Khoảng giá',
        id: 'price',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Khoảng diện tích',
        id: 'area',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Danh sách số phòng',
        id: 'rooms',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Danh sách hướng',
        id: 'directions',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Danh sách pháp lý',
        id: 'legals',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'Ngành nghề',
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
        label: 'Khoảng lương',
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
        label: 'Trình độ học vấn',
        id: 'education',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Hãng',
        id: 'brand_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Dòng xe',
        id: 'model_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Nằm sản xuất/ Năm đăng ký',
        id: 'vehicle_year',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Tình trạng (Đã sử dụng/mới)',
        id: 'vehicle_status',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Kiểu dáng xe ô tô',
        id: 'car_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Nhiên liệu ô tô',
        id: 'car_fuel',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Xuất xứ',
        id: 'vehicle_origin',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Kiểu dáng xe máy',
        id: 'motorbike_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'Dung tích xe máy',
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
          style={{ marginBottom: -24, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={classifiedBlogs}
            page={curPage}
            count={pageCount}
            total={total}
            onPageChange={pageChangeHandler}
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
    </>
  );
};

export default GetClassifiedBlogs;
