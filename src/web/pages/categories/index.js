import { useEffect, useState } from 'react';
import {
  Button,
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { categoryAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import DataTable from 'components/common/data-table';

const status = [
  {
    value: '0',
    label: 'Tất cả'
  },
  {
    value: '1',
    label: 'Không hiệu lực'
  },
  {
    value: '2',
    label: 'Hiệu lực'
  }
];

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id, code, code_url, name, enabled, parent_id } = cell.row.original;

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
          color="primary"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/categories/add',
                hash: stringify({ parent_id: id, parent_code: code })
              },
              null,
              { shallow: true }
            );
          }}
        >
          Thêm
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
                hash: stringify({ id, parent_id })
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
                hash: stringify({ id, name })
              },
              null,
              { shallow: true }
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
    width: 50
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

const GetCategories = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getCategories: { results, loading, message, onDelete },
    onToggle
  } = useSelector(state => state.category);

  const [input, setInput] = useState({
    status: 0,
    onToggle: onToggle
  });

  // Effects.
  useEffect(() => {
    getCategories({ status: input.status });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    if (onDelete) getCategories({ status: input.status });
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle) getCategories({ status: input.status });
  }, [onToggle]);

  // Functions.
  const getCategories = ({ status }) => {
    setInput({ ...input, onToggle: onToggle });

    router.push(
      {
        pathname: '/categories',
        hash: stringify({ status })
      },
      undefined,
      { shallow: true }
    );

    dispatch(categoryAction.getCategories.request({ status }));
  };

  const handleChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  // Render.
  return (
    <MainContent>
      <br />

      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="Chuyên mục" onClick={() => 0} />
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
          defaultValue={0}
          onChange={handleChange('status')}
        >
          {status.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() => getCategories({ ...input })}
        >
          Hiển thị
        </Button>

        <Button
          color="primary"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/categories/add'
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

      {results.length > 0 && (
        <DataTable
          stickyHeader
          mode="none"
          loading={loading}
          columns={columns}
          onChange={() => 0}
          items={results}
        />
      )}
    </MainContent>
  );
};

export default GetCategories;
