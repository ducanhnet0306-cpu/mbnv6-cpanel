import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  FormControl,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  CustomButton
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { classifiedBlogAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';
import { parseHashLocation } from 'utils/util';
import { Controller, useForm } from 'react-hook-form';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultLimit = 20;
const defaultSx = { width: 300 };
const BC_data = [{ label: 'Classified blogs' }];
const BC_data_detail = [{ label: 'Classified blogs' }, { label: 'Chi tiết' }];

const GetClassifiedBlogs = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [classifiedBlogIdForDelete, setClassifiedBlogIdForDelete] =
    useState(null);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [idForDetail, setIdForDetail] = useState();

  const { result, classifiedBlogs, loading, deletedSuccess, message, total } =
    useSelector(state => state.classifiedBlog);

  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: { code: '', offset: 0, limit: defaultLimit },
    mode: 'onBlur'
  });

  const isMobile = useIsMobile();

  // Effects.
  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash, ['code']);
      reset(data);
      getAllClassifiedBlogs(data);
    }
  }, []);

  useEffect(() => {
    const data = getValues();
    if (deletedSuccess) {
      let page = 1 + Math.floor(total / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      let offset = data.offset;

      if (page > 1 && numberOfRecord === 1) {
        offset = data.offset - defaultLimit;
      }

      getAllClassifiedBlogs({
        code: data.code,
        limit: data.limit,
        offset: offset
      });
    }
  }, [deletedSuccess]);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Get detail
  useEffect(() => {
    if (result) {
      if (idForDetail) {
        dispatch(
          classifiedBlogAction.getClassifiedBlog.request({ id: idForDetail })
        );
      }
    }
  }, [idForDetail]);

  // Functions.
  const getAllClassifiedBlogs = ({ code, limit, offset, isTotal = true }) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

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
    getAllClassifiedBlogs({
      code: data.code,
      limit: defaultLimit,
      offset: 0
    });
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
    const data = getValues();
    return v =>
      getAllClassifiedBlogs({
        code: data.code,
        limit: defaultLimit,
        offset: (v - 1) * defaultLimit,
        isTotal: false
      });
  };

  const onDetail = id => {
    setOpenDetail(true);
    setIdForDetail(id);
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
  };

  // Render.
  const renderActions = item => {
    const { id } = item;
    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="center">
          <ButtonMain
            content="Chi tiết"
            size="small"
            onClick={() => onDetail(id)}
          />

          <ButtonSecondary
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

          <ButtonSecondary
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
        minWidth: 142
      },
      {
        label: 'name',
        id: 'name',
        align: 'center',
        minWidth: 142
      },
      {
        label: 'q',
        id: 'q',
        align: 'center',
        minWidth: 50
      },
      {
        label: 'category_id',
        id: 'category_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'subcategory_id',
        id: 'subcategory_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'city_id',
        id: 'city_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'district_id',
        id: 'district_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'property_type',
        id: 'property_type',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'property_subtype',
        id: 'property_subtype',
        align: 'center',
        minWidth: 120
      },
      {
        label: 'brand_id',
        id: 'brand_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'model_id',
        id: 'model_id',
        align: 'center',
        minWidth: 25
      },
      {
        label: 'job_type',
        id: 'job_type',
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
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={loading} />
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
            page={1 + Math.floor(watch('offset') / defaultLimit)}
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

      {/** Popup Detail */}
      <Dialog open={openDetail} onClose={handleCloseDetail} fullWidth>
        <DialogTitle>
          <BreadCrumb options={BC_data_detail} />
        </DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>code: {result.code}</Typography>
              <Typography>name: {result.name}</Typography>
              <Typography>q: {result.q}</Typography>
              <Typography>sort: {result.sort}</Typography>
              <Typography>category_id: {result.category_id}</Typography>
              <Typography>subcategory_id: {result.subcategory_id}</Typography>
              <Typography>city_id: {result.city_id}</Typography>
              <Typography>district_id: {result.district_id}</Typography>
              <Typography>ward_id: {result.ward_id}</Typography>
              <Typography>street_id: {result.street_id}</Typography>
              <Typography>project_id: {result.project_id}</Typography>
            </Stack>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>property_type: {result.property_type}</Typography>
              <Typography>
                property_subtype: {result.property_subtype}
              </Typography>
              <Typography>price: {result.price}</Typography>
              <Typography>area: {result.area}</Typography>
              <Typography>rooms: {result.rooms}</Typography>
              <Typography>directions: {result.directions}</Typography>
              <Typography>legals: {result.legals}</Typography>
              <Typography>job_type: {result.job_type}</Typography>
              <Typography>contract_type: {result.contract_type}</Typography>
              <Typography>salary: {result.salary}</Typography>
              <Typography>experience : {result.experience}</Typography>
            </Stack>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>gender: {result.gender}</Typography>
              <Typography>education: {result.education}</Typography>
              <Typography>brand_id: {result.brand_id}</Typography>
              <Typography>model_id: {result.model_id}</Typography>
              <Typography>vehicle_year: {result.vehicle_year}</Typography>
              <Typography>vehicle_status: {result.vehicle_status}</Typography>
              <Typography>car_type: {result.car_type}</Typography>
              <Typography>car_fuel: {result.car_fuel}</Typography>
              <Typography>vehicle_origin : {result.vehicle_origin}</Typography>
              <Typography>motorbike_type: {result.motorbike_type}</Typography>
              <Typography>
                motorbike_capacity: {result.motorbike_capacity}
              </Typography>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GetClassifiedBlogs;
