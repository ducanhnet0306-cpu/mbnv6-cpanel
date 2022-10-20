import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack, FormControl, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { BackdropLoading, CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { classifiedBlogAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';
import Head from 'next/head';
import { parseHashLocation } from 'utils/util';
import { Controller, useForm } from 'react-hook-form';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultLimit = 20;
const defaultSx = { width: 300 };

const GetClassifiedBlogs = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [classifiedBlogIdForDelete, setClassifiedBlogIdForDelete] =
    useState(null);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const { classifiedBlogs, loading, onDelete, message, total } = useSelector(
    state => state.classifiedBlog
  );

  const [input, setInput] = useState({
    code: '',
    offset: 0,
    limit: defaultLimit
  });

  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: { code: '' },
    mode: 'onBlur'
  });

  const isMobile = useIsMobile();

  // Effects.
  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash, ['code']);
      reset(data);
      getAllClassifiedBlogs(data, true);
    }
  }, []);

  useEffect(() => {
    if (onDelete) {
      let page = 1 + Math.floor(input?.offset / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      if (page > 1 && numberOfRecord === 1) {
        getAllClassifiedBlogs(
          {
            code: input.code,
            limit: input.limit,
            offset: input.offset - defaultLimit
          },
          true
        );
      } else {
        getAllClassifiedBlogs(
          {
            code: input.code,
            limit: input.limit,
            offset: input.offset
          },
          true
        );
      }
    }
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
  const getAllClassifiedBlogs = ({ code, limit, offset }, isTotal = true) => {
    if (offset < 0) offset = 0;
    setInput({
      ...input,
      code: code,
      offset: offset,
      limit: limit
    });

    router.push(
      {
        pathname: '/classified-blogs',
        hash: stringify({ code, limit, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      classifiedBlogAction.getClassifiedBlogs.request({
        code,
        limit,
        offset
      })
    );
    if (isTotal) {
      dispatch(classifiedBlogAction.getTotalClassifiedBlogs.request({ code }));
    }
  };
  const onSubmit = () => {
    const data = getValues();
    getAllClassifiedBlogs(
      {
        code: data.code,
        limit: defaultLimit,
        offset: 0
      },
      true
    );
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

  const handleGet = () => {
    return v =>
      getAllClassifiedBlogs(
        {
          code: input.code,
          limit: defaultLimit,
          offset: (v - 1) * defaultLimit
        },
        false
      );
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
        label: 'code',
        id: 'code',
        align: 'center',
        minWidth: 20
      },
      {
        label: 'name',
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
        label: 'sort',
        id: 'sort',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'category_id',
        id: 'category_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'subcategory_id',
        id: 'subcategory_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'city_id',
        id: 'city_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'district_id',
        id: 'district_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'ward_id',
        id: 'ward_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'street_id',
        id: 'street_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'project_id',
        id: 'project_id',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'property_type',
        id: 'property_type',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'property_subtype',
        id: 'property_subtype',
        align: 'center',
        minWidth: 115
      },
      {
        label: 'price',
        id: 'price',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'area',
        id: 'area',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'rooms',
        id: 'rooms',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'directions',
        id: 'directions',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'legals',
        id: 'legals',
        align: 'center',
        minWidth: 35
      },
      {
        label: 'job_type',
        id: 'job_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'contract_type',
        id: 'contract_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'salary',
        id: 'salary',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'experience',
        id: 'experience',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'gender',
        id: 'gender',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'education',
        id: 'education',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'brand_id',
        id: 'brand_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'model_id',
        id: 'model_id',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'vehicle_year',
        id: 'vehicle_year',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'vehicle_status',
        id: 'vehicle_status',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'car_type',
        id: 'car_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'car_fuel',
        id: 'car_fuel',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'vehicle_origin',
        id: 'vehicle_origin',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'motorbike_type',
        id: 'motorbike_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'motorbike_capacity',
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

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControl sx={!isMobile ? defaultSx : { width: '200px' }}>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Từ khóa" size={defaultSize} />
                  )}
                />
              </FormControl>

              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
              />
            </Stack>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -24, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={classifiedBlogs}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(input?.offset / defaultLimit)}
            total={total}
            onPageChange={handleGet('page')}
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
