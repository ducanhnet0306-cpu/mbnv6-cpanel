import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { categoryAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { DataTable } from 'components/common';
import { MSG_TYPES } from 'utils';
import { RenderIsActive } from 'components/common';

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

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id, code, code_url, name, enabled } = cell.row.original;

  const {
    getCategoriesByParentId: { status }
  } = useSelector(state => state.category);

  const handleDelete = () => {
    dispatch(categoryAction.deleteCategory.request({ id }));
  };

  const handleDisplay = () => {
    dispatch(
      categoryAction.editCategory.request({
        id,
        code,
        code_url,
        name,
        enabled: !enabled
      })
    );
  };

  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          color={enabled ? 'error' : 'success'}
          size="small"
          variant="contained"
          onClick={handleDisplay}
        >
          {enabled ? <p>Ẩn</p> : <p>Hiện</p>}
        </Button>

        <Button
          color="warning"
          size="small"
          variant="contained"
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
        >
          Sửa
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={handleDelete}
        >
          Xóa
        </Button>

        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/categories/by-parent',
                hash: stringify({ id, status: status, code, name })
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
          }}
        >
          Chuyên mục con
        </Button>
      </Stack>
    </>
  );
};

const columns = [
  {
    Header: '#',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 70
  },
  {
    Header: 'Tên',
    accessor: 'name',
    width: 100
  },
  {
    Header: 'Mã',
    accessor: 'code',
    width: 50
  },
  {
    Header: 'Mã URL',
    accessor: 'code_url',
    width: 150
  },
  {
    Header: 'Icon',
    accessor: 'icon_url',
    width: 100
  },
  {
    Header: 'Hiệu lực',
    accessor: 'enabled',
    width: 50,
    Cell: RenderIsActive
  },
  {
    Header: 'Flow',
    accessor: 'flow_id',
    width: 50
  },
  {
    Header: 'Sắp xếp',
    accessor: 'sort',
    width: 50
  },
  {
    Header: 'Thao tác',
    headerAlign: 'center',
    align: 'center',
    Cell: cell => actions(cell)
  }
];

const DisplayCategories = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getCategoriesByParentId: { parent_id, results, loading, message, onDelete },
    getCategoryConfig: { getCategoryConfig },
    onToggle
  } = useSelector(state => state.category);

  const { id, code } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    name: '',
    status: 1,
    offset: 0,
    onToggle: onToggle
  });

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
    if (parent_id === 0) {
      getCategoriesByParentId({
        id: parent_id,
        status: input.status,
        offset: input.offset
      });
    }

    dispatch(categoryAction.getCategoryConfig.request());
  }, []);

  useEffect(() => {
    if (message.type && id !== undefined) toast(message.content);
    if (message.type === MSG_TYPES.SUCCESS) toast(message.content);
  }, [message.type]);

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
    <MainContent>
      <br />

      <Breadcrumbs separator="›" aria-label="breadcrumb">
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
                router.push(`/categories/by-parent#${x.id}`);
                dispatch(
                  categoryAction.getCategoriesByParentId.request({
                    id: x.id,
                    status: input.status,
                    offset: 0
                  })
                );
              }}
            />
          ))}
      </Breadcrumbs>

      <br />

      <h1>Danh sách chuyên mục</h1>

      <br />

      <Stack direction="row" spacing={2}>
        <TextField
          select
          sx={{ width: '25ch' }}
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

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getCategoriesByParentId({
              id: parent_id,
              status: input.status,
              offset: 0
            })
          }
        >
          Hiển thị
        </Button>

        <Button
          color="primary"
          size="small"
          variant="contained"
          onClick={e => {
            let hash =
              parent_id === 0 ? {} : { parent_id: id, parent_code: code };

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
        >
          Thêm
        </Button>
      </Stack>

      <br />

      {results.total > 0 && (
        <DataTable
          stickyHeader
          mode="normal"
          loading={loading}
          columns={columns}
          onChange={handleGet}
          {...results}
        />
      )}
    </MainContent>
  );
};

export default DisplayCategories;
