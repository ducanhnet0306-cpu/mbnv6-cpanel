import { useEffect, useMemo, useState } from 'react';
import {
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, Page } from 'components/layout/common';
import { categoryAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { CustomButton, BackdropLoading, Confirmation } from 'components/common';
import { MSG_TYPES } from 'utils';
import HomeIcon from '@mui/icons-material/Home';
import SimpleTable from 'components/common/simple-table-design';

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

const defaultLimit = 20;

const display = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: '1',
    label: 'Hiệu lực'
  },
  {
    value: '2',
    label: 'Không hiệu lực'
  }
];

function Actions({ item }) {
  const dispatch = useDispatch();

  const router = useRouter();

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const {
    id,
    code,
    code_url,
    name,
    enabled,
    sort,
    icon_pos,
    icon_url,
    flow_id
  } = item;

  const {
    getCategoriesByParentId: { status }
  } = useSelector(state => state.category);

  const handleDisplay = () => {
    dispatch(
      categoryAction.editCategory.request({
        id,
        code,
        code_url,
        name,
        sort,
        icon_pos,
        icon_url,
        flow_id,
        enabled: !enabled
      })
    );
  };

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(categoryAction.deleteCategory.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const subCategories = e => {
    e.preventDefault();
    router.push(
      {
        pathname: '/categories/by-parent',
        hash: stringify({
          id,
          status: status,
          code,
          name
        })
      },
      null,
      { shallow: true }
    );
    dispatch(
      categoryAction.getCategoriesByParentId.request({
        id,
        status: status,
        offset: 0
      })
    );
    localStorage.setItem(
      'subCategories',
      JSON.stringify({ id, status: status, code, name })
    );
  };

  return (
    <>
      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <CustomButton
          content={enabled ? <p>Ẩn</p> : <p>Hiện</p>}
          size="small"
          onClick={handleDisplay}
        />

        <CustomButton
          content="Sửa"
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/categories/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <CustomButton content="Xóa" size="small" onClick={() => onDelete(id)} />

        <CustomButton
          content="Chuyên mục con"
          size="small"
          onClick={subCategories}
        />
      </Stack>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
}

const columns = [
  {
    label: 'STT',
    align: 'center',
    id: 'index',
    minWidth: 70
  },
  {
    label: 'Tên',
    id: 'name',
    minWidth: 170
  },
  {
    label: 'Mã',
    id: 'code',
    minWidth: 50
  },
  {
    label: 'Mã URL',
    id: 'code_url',
    minWidth: 150
  },
  {
    label: 'Icon',
    id: 'icon_url',
    minWidth: 100
  },
  {
    label: 'Vị trí',
    id: 'icon_pos',
    render: item => {
      const { icon_pos } = item;
      let iconPosStr = '';
      if (icon_pos) {
        iconPosStr = JSON.parse(icon_pos);
      }
      return <>{icon_pos ? `${iconPosStr.x}:${iconPosStr.y}` : '0:0'}</>;
    },
    minWidth: 100
  },
  {
    label: 'Hiệu lực',
    id: 'enabled',
    align: 'center',
    type: 'checkbox'
  },
  {
    label: 'Flow',
    id: 'flow_id',
    minWidth: 50
  },
  {
    label: 'Sắp xếp',
    id: 'sort'
  },
  {
    label: 'Thao tác',
    id: 'actions',
    align: 'right',
    render: item => <Actions item={item} />
  }
];

const DisplayCategories = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getCategoriesByParentId: { parent_id, results, loading, message, onDelete },
    getCategoryConfig: { getCategoryConfig },
    editCategory,
    onToggle
  } = useSelector(state => state.category);

  const { id, code } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    name: '',
    status: 1,
    offset: 0,
    onToggle: onToggle
  });
  const subCategories = JSON.parse(localStorage.getItem('subCategories'));

  const currentCategory = useMemo(() => {
    if (getCategoryConfig && parent_id !== 0) {
      if (getCategoryConfig[parent_id] !== undefined) {
        return BuildReverseList(
          getCategoryConfig,
          'parent',
          getCategoryConfig[parent_id]
        );
      }
    }

    return null;
  }, [getCategoryConfig, parent_id]);

  // Effects.
  useEffect(() => {
    return () => dispatch(categoryAction.cleanMessage());
  }, []);

  useEffect(() => {
    if (parent_id === 0) {
      getCategoriesByParentId({
        id: parent_id,
        status: input.status,
        offset: input.offset
      });
    } else if (subCategories) {
      getCategoriesByParentId({
        id: subCategories.id,
        status: subCategories.status,
        offset: input.offset
      });
    }

    dispatch(categoryAction.getCategoryConfig.request());
  }, []);

  useEffect(() => {
    const { content, type } = message;
    if (type) toast(content, { type });
  }, [message.type]);

  useEffect(() => {
    const { type, content } = editCategory.message;
    if (type) toast(content, { type });
  }, [editCategory.message]);

  console.log('editCategory.message: ', editCategory.message);

  useEffect(() => {
    if (onDelete)
      getCategoriesByParentId({
        id: parent_id,
        status: input.status,
        offset: input.offset
      });
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle)
      getCategoriesByParentId({
        id: parent_id,
        status: input.status,
        offset: input.offset
      });
  }, [onToggle]);

  // Functions.
  const getCategoriesByParentId = ({ id, status, offset }) => {
    setInput({ ...input, status: status, offset: offset, onToggle: onToggle });

    let path = '/categories';
    let hash = { status, offset };

    if (input.id !== 0) {
      path += '/by-parent';
      hash = { ...hash, id, offset };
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
      categoryAction.getCategoriesByParentId.request({ id, status, offset })
    );
  };

  const handleChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = (e, value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getCategoriesByParentId({
      id: parent_id,
      status: input.status,
      offset: offset
    });
  };

  // Render.
  return (
    <>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Typography>
          <HomeIcon sx={{ mr: 0.5 }} fontSize="medium" />
        </Typography>

        <Chip
          label="Chuyên mục"
          onClick={() => {
            router.push('/categories');
            dispatch(
              categoryAction.getCategoriesByParentId.request({
                id: 0,
                status: input.status,
                offset: 0
              })
            );
          }}
        />

        {currentCategory &&
          currentCategory.map(x => (
            <Chip
              key={x.id}
              label={x.name}
              onClick={() => {
                router.push({
                  pathname: '/categories/by-parent',
                  hash: stringify({
                    id: x.id,
                    status: input.status,
                    code: x.code,
                    name: x.name
                  })
                });
                dispatch(
                  categoryAction.getCategoriesByParentId.request({
                    id: x.id,
                    status: input.status,
                    offset: 0
                  })
                );
                localStorage.setItem(
                  'subCategories',
                  JSON.stringify({
                    id: x.id,
                    status: input.status,
                    code: x.code,
                    name: x.name
                  })
                );
              }}
            />
          ))}
      </Breadcrumbs>
      <BackdropLoading loading={loading} />
      <Page>
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          size="small"
          sx={{ mb: '10px', mt: '10px' }}
          onClick={e => {
            let hash =
              parent_id === 0
                ? {}
                : {
                    parent_id: subCategories.id,
                    parent_code: subCategories.code
                  };

            e.preventDefault();
            router.push(
              {
                pathname: '/categories/add',
                hash: stringify(hash)
              },
              null,
              { shallow: true }
            );
          }}
        />

        <Box fullWidth>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems="center"
          >
            <TextField
              select
              sx={{ width: '25ch' }}
              size="small"
              variant="outlined"
              label="Trạng thái"
              color="primary"
              value={input.status}
              onChange={handleChange('status')}
            >
              {display.map(x => (
                <MenuItem key={x.value} value={x.value}>
                  {x.label}
                </MenuItem>
              ))}
            </TextField>

            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              onClick={() =>
                getCategoriesByParentId({
                  id: parent_id,
                  status: input.status,
                  offset: 0
                })
              }
            />
          </Stack>
        </Box>
      </Page>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        {results.total > 0 && (
          <SimpleTable
            columns={columns}
            onPageChange={handleGet}
            rows={results.items}
          />
        )}
      </Box>
    </>
  );
};

export default DisplayCategories;
