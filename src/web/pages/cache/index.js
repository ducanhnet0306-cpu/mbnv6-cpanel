import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack, FormControl, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { BackdropLoading, CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { cacheAction } from 'redux/actions';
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

const GetCache = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [cacheIdForDelete, setCacheIdForDelete] = useState(null);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const { caches, loading, onDelete, message, total } = useSelector(
    state => state.cache
  );

  const [input, setInput] = useState({
    code_or_cache_type: '',
    offset: 0,
    limit: defaultLimit
  });

  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: { code_or_cache_type: '' },
    mode: 'onBlur'
  });

  const isMobile = useIsMobile();

  // Effects.
  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash, ['code_or_cache_type']);
      reset(data);
      getAllCaches(data, true);
    }
  }, []);

  useEffect(() => {
    if (onDelete) {
      let page = 1 + Math.floor(input?.offset / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      if (page > 1 && numberOfRecord === 1) {
        getAllCaches(
          {
            code_or_cache_type: input.code_or_cache_type,
            limit: input.limit,
            offset: input.offset - defaultLimit
          },
          true
        );
      } else {
        getAllCaches(
          {
            code_or_cache_type: input.code_or_cache_type,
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
  const getAllCaches = (
    { code_or_cache_type, limit, offset },
    isTotal = true
  ) => {
    if (offset < 0) offset = 0;
    setInput({
      ...input,
      code_or_cache_type: code_or_cache_type,
      offset: offset,
      limit: limit
    });

    router.push(
      {
        pathname: '/cache',
        hash: stringify({ code_or_cache_type, limit, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      cacheAction.getCaches.request({
        code_or_cache_type,
        limit,
        offset
      })
    );

    if (isTotal) {
      dispatch(
        cacheAction.getTotalCaches.request({
          code_or_cache_type
        })
      );
    }
  };

  const onSubmit = () => {
    const data = getValues();
    getAllCaches(
      {
        code_or_cache_type: data.code_or_cache_type,
        limit: defaultLimit,
        offset: 0
      },
      true
    );
  };

  const handleClean = () => {
    dispatch(cacheAction.cleanMessage());
  };

  const onDeleteCache = useCallback(id => {
    setCacheIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(cacheAction.deleteCache.request({ id }));
  };

  const onCancelDelete = () => {
    setCacheIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  const handleGet = () => {
    return v =>
      getAllCaches(
        {
          code_or_cache_type: input.code_or_cache_type,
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
          <title>Cache</title>
        </Head>
        <Stack direction="row" spacing={2} justifyContent="center">
          <CustomButton
            content="Sửa"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/cache/edit',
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
            onClick={() => onDeleteCache(id)}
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
        minWidth: 100
      },
      {
        label: 'code',
        id: 'code',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'name',
        id: 'name',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'cache_type',
        id: 'cache_type',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'cache_param',
        id: 'cache_param',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'description',
        id: 'description',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'roles',
        id: 'roles',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'used_by',
        id: 'used_by',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'used_at',
        id: 'used_at',
        type: 'datetime',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'used_command',
        id: 'used_command',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'created_by',
        id: 'created_by',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'created',
        id: 'created',
        type: 'datetime',
        align: 'center',
        minWidth: 200
      },
      {
        label: 'updated_by',
        id: 'updated_by',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'updated',
        id: 'updated',
        type: 'datetime',
        align: 'center',
        minWidth: 200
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
      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Cache' }]} />}>
        <BackdropLoading loading={loading} />
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push({ pathname: '/cache/add' }, null, {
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
                  name="code_or_cache_type"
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
            rows={caches}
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
        data={cacheIdForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default GetCache;
