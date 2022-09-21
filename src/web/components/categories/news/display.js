import { useCallback, useEffect, useMemo, useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { categoryAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Confirmation, CustomButton, SimpleTable } from 'components/common';
import { Statuses, websites } from 'utils';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultLimit = 20;

function BuildReverseList(array, attribute, current) {
  if (current[attribute] == 0) {
    // Stop.
    return [current];
  }

  const previous = array[current[attribute]];

  if (previous) {
    const nodes = BuildReverseList(array, attribute, previous);

    return [...nodes, current];
  }

  return [current];
}

const DisplayCategories = () => {
  // Init.
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    getCategoriesCmsByParentId: {
      parent_id,
      site_id,
      status,
      offset,
      results,
      loading,
      message,
      onDelete
    },
    getCategoryCmsConfig: { getCategoryCmsConfig },
    onToggle
  } = useSelector(state => state.category);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    name: '',
    parent_id: parent_id,
    site_id: site_id,
    status: status,
    offset: offset,
    onToggle: onToggle
  });
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const currentCategory = useMemo(() => {
    if (getCategoryCmsConfig && parent_id !== 0) {
      if (getCategoryCmsConfig[parent_id] !== undefined) {
        return BuildReverseList(
          getCategoryCmsConfig,
          'parent',
          getCategoryCmsConfig[parent_id]
        );
      }
    }

    return null;
  }, [getCategoryCmsConfig, parent_id]);

  // Effects.
  useEffect(() => {
    if (parent_id === 0) {
      getCategoriesCmsByParentId({
        id: parent_id,
        site_id: input.site_id,
        status: input.status,
        offset: input.offset
      });
    }

    dispatch(categoryAction.getCategoryCmsConfig.request());
  }, []);

  useEffect(() => {
    const { content, type } = message;
    if (type) toast(content, { type });
  }, [message.type]);

  useEffect(() => {
    if (onDelete)
      getCategoriesCmsByParentId({
        id: parent_id,
        site_id: input.site_id,
        status: input.status,
        offset: input.offset
      });
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle)
      getCategoriesCmsByParentId({
        id: parent_id,
        site_id: input.site_id,
        status: input.status,
        offset: input.offset
      });
  }, [onToggle]);

  // Functions.

  const onDeleteId = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(categoryAction.deleteCategoryCms.request({ id: id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const RenderCommand = ({ item, dispatch, router }) => {
    const { id, publish } = item;

    const {
      getCategoriesCmsByParentId: { site_id, status }
    } = useSelector(state => state.category);

    const handleDisplay = () => {
      dispatch(
        categoryAction.setDisplayCategoryCms.request({
          id: id,
          publish: !publish
        })
      );
    };

    return (
      <>
        <Stack
          direction="row"
          justifyContent="flex-end"
          spacing={defaultSpacing}
        >
          <CustomButton
            content={publish ? 'Ẩn' : 'Hiện'}
            onClick={handleDisplay}
          />
          <CustomButton
            content="Sửa"
            onClick={e => {
              e.preventDefault();
              router.push({
                pathname: '/categories/news/edit',
                hash: stringify({ id })
              });
            }}
          />
          <CustomButton content="Xóa" onClick={() => onDeleteId(id)} />
          <CustomButton
            content="Chuyên mục con"
            sx={{ width: 'auto' }}
            onClick={e => {
              e.preventDefault();
              router.push({
                pathname: '/categories/news/by-parent',
                hash: stringify({
                  id,
                  site_id: site_id,
                  status: status
                })
              });
              dispatch(
                categoryAction.getCategoriesCmsByParentId.request({
                  id,
                  site_id: site_id,
                  status: status,
                  offset: 0
                })
              );
            }}
          />
        </Stack>
      </>
    );
  };

  const columns = [
    {
      label: 'STT',
      align: 'center',
      id: 'index',
      minWidth: 20
    },
    {
      label: 'Mã',
      id: 'code',
      minWidth: 50
    },
    {
      label: 'Mã URL',
      id: 'url',
      minWidth: 100
    },
    {
      label: 'Tên',
      id: 'name',
      minWidth: 100
    },
    {
      label: 'Mô tả',
      id: 'description',
      minWidth: 150
    },
    {
      label: 'Hiển thị',
      id: 'publish',
      minWidth: 50,
      type: 'checkbox'
    },
    {
      label: 'Sắp xếp',
      id: 'sort',
      minWidth: 50
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      minWidth: 50,
      type: 'datetime'
    },
    {
      label: 'Thao tác',
      align: 'right',
      render: item => RenderCommand({ item, dispatch, router })
    }
  ];

  const getCategoriesCmsByParentId = ({ id, site_id, status, offset }) => {
    setInput({ ...input, status: status, offset: offset, onToggle: onToggle });

    let path = '/categories/news';
    let hash = { site_id, status, offset };

    if (input.id !== 0) {
      path += '/by-parent';
      hash = { ...hash, id };
    }

    router.push(
      {
        pathname: path,
        hash: stringify(hash)
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      categoryAction.getCategoriesCmsByParentId.request({
        id,
        site_id,
        status,
        offset
      })
    );
  };

  const handleChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = (value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getCategoriesCmsByParentId({
      id: parent_id,
      site_id: input.site_id,
      status: input.status,
      offset: offset
    });
  };

  return (
    <>
      <Head>
        <title>Danh sách chuyên mục</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách chuyên mục' }]} />
        }
      >
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/categories/news/add',
              hash: stringify({ parent_id: id })
            });
          }}
          sx={{ marginBottom: '10px' }}
        />
        <Box fullWidth>
          <Stack direction="row" spacing={defaultSpacing}>
            <TextField
              label="Trạng thái"
              select
              size={defaultSize}
              sx={defaultSx}
              value={input.status}
              onChange={handleChange('status')}
            >
              {Statuses.map(x => (
                <MenuItem key={x.value} value={x.value}>
                  {x.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Site"
              select
              size={defaultSize}
              sx={defaultSx}
              value={input.site_id}
              onChange={handleChange('site_id')}
            >
              {websites.map(x => (
                <MenuItem key={x.value} value={x.value}>
                  {x.label}
                </MenuItem>
              ))}
            </TextField>
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
              onClick={() =>
                getCategoriesCmsByParentId({
                  id: parent_id,
                  site_id: input.site_id,
                  status: input.status,
                  offset: 0
                })
              }
            />
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -10, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={results.items || []}
            limit={defaultLimit}
            total={results.total}
            page={results.page}
            count={results.pageCount}
            onPageChange={handleGet}
          />
          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa chuyên mục này?"
            open={openConfirmation}
            data={idToDelete}
            onConfirm={onConfirmDelete}
            onCancel={onCancelDelete}
          />
        </Box>
      </Page>
    </>
  );
};

export default DisplayCategories;
