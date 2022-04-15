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

const siteId = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: '1',
    label: 'Mogi'
  },
  {
    value: '2',
    label: 'Mua Bán'
  }
];

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id, code, name, publish } = cell.row.original;

  const {
    getCategoriesCmsByParentId: { site_id, status }
  } = useSelector(state => state.category);

  const handleDelete = () => {
    dispatch(categoryAction.deleteCategoryCms.request({ id }));
  };

  const handleDisplay = () => {
    dispatch(
      categoryAction.setDisplayCategoryCms.request({
        id: id,
        is_enabled: !publish
      })
    );
  };

  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          color={publish ? 'error' : 'success'}
          size="small"
          variant="contained"
          onClick={handleDisplay}
        >
          {publish ? <p>Ẩn</p> : <p>Hiện</p>}
        </Button>

        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/categories/news/edit',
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
                pathname: '/categories/news/by-parent',
                hash: stringify({
                  id,
                  site_id: site_id,
                  status: status,
                  code,
                  name
                })
              },
              null,
              { shallow: true }
            );
            dispatch(
              categoryAction.getCategoriesCmsByParentId.request({
                id,
                site_id: site_id,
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
    Header: 'Mã',
    accessor: 'code',
    width: 50
  },
  {
    Header: 'Mã URL',
    accessor: 'url',
    width: 100
  },
  {
    Header: 'Tên',
    accessor: 'name',
    width: 100
  },
  {
    Header: 'Mô tả',
    accessor: 'description',
    width: 150
  },
  {
    Header: 'Hiển thị',
    accessor: 'publish',
    width: 50
  },
  {
    Header: 'Sắp xếp',
    accessor: 'sort',
    width: 50
  },
  {
    Header: 'Ngày cập nhật',
    accessor: 'updated',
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
    getCategoriesCmsByParentId: {
      parent_id,
      results,
      loading,
      message,
      onDelete
    },
    getCategoryCmsConfig: { getCategoryCmsConfig },
    onToggle
  } = useSelector(state => state.category);

  const { id, code } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    name: '',
    site_id: 0,
    status: 1,
    offset: 0,
    onToggle: onToggle
  });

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
    if (message.type && id !== undefined) toast(message.content);
    if (message.type === MSG_TYPES.SUCCESS) toast(message.content);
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

  const handleGet = (e, value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getCategoriesCmsByParentId({
      id: parent_id,
      site_id: input.site_id,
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
            router.push('/categories/news');
            dispatch(
              categoryAction.getCategoriesCmsByParentId.request({
                id: 0,
                site_id: input.site_id,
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
                router.push(`/categories/news/by-parent#${x.id}`);
                dispatch(
                  categoryAction.getCategoriesCmsByParentId.request({
                    id: x.id,
                    site_id: input.site_id,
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

        <TextField
          select
          sx={{ width: '25ch' }}
          variant="outlined"
          label="Site"
          color="primary"
          value={input.site_id}
          onChange={handleChange('site_id')}
        >
          {siteId.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getCategoriesCmsByParentId({
              id: parent_id,
              site_id: input.site_id,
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
                pathname: '/categories/news/add',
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
