import { Button, MenuItem, Stack, TextField } from '@mui/material';
import DataTable from 'components/common/data-table';
import { memo, useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { postingfieldAction, postingAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { formatDateTime } from 'utils';

const dataTables = [
  {
    value: '',
    label: 'Tất cả'
  },
  {
    value: 'classifieds',
    label: 'Rao vặt'
  },
  {
    value: 'properties',
    label: 'Bất động sản'
  },
  {
    value: 'vehicles',
    label: 'Xe cộ'
  },
  {
    value: 'jobs',
    label: 'Việc làm'
  }
];

const dataSorts = [
  {
    value: 'default',
    label: 'Mặc định'
  },
  {
    value: 'table',
    label: 'Theo Bảng'
  },
  {
    value: 'group',
    label: 'Theo nhóm'
  }
];

const Postingfield = () => {
  // Init
  const dispatch = useDispatch();

  const router = useRouter();

  const { message, isFirstLoad, loading, postingfields } = useSelector(
    state => state.postingfield
  );

  const { postingGroups } = useSelector(state => state.posting);

  let postingGroupItems = postingGroups.response || [];

  const { table_name, group_id, sort } = postingfields;

  const [input, setInput] = useState();

  // Delete Postingfiled by Id.
  const deletePostingfield = id => {
    dispatch(postingfieldAction.deletePostingfield.request({ id: id }));
  };

  const getPostingfields = ({ table_name, group_id, sort }) => {
    dispatch(
      postingfieldAction.getPostingfields.request({
        table_name,
        group_id,
        sort
      })
    );
  };

  // Add option All.
  useEffect(() => {
    postingGroupItems.splice(0, 0, { id: 0, name: 'Tất cả' });
  }, [postingGroups]);

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handlePost = e => {
    e.preventDefault();

    router.push(
      {
        pathname: '/postingfields',
        hash: stringify(input)
      },
      undefined,
      { shallow: true }
    );

    getPostingfields({ ...input });
  };

  const handlePageChange = e => {
    e.preventDefault();

    router.push(
      {
        pathname: '/postingfields',
        hash: stringify(newInput)
      },
      undefined,
      { shallow: true }
    );

    setInput(newInput);
    getPostingfields(newInput);
  };

  // Get PostingGroups.
  useEffect(() => {
    dispatch(postingAction.getPostingGroups.request());
  }, []);

  // Effects.
  useEffect(() => {
    // FirstLoad
    if (isFirstLoad) {
      // Refresh
      if (location.hash) {
        const params = parse(location.hash, { parseNumbers: true });
        getPostingfields({ ...params });
        setInput({ ...params });
      }
      // True firstLoad
      else {
        //Extract initialState from store then setLocalInput (input)
        setInput({ table_name, group_id, sort });
      }
    }

    // Redirect, Reload
    else {
      router.push(
        {
          pathname: '/postingfields',
          hash: stringify({ table_name, group_id, sort })
        },
        undefined,
        { shallow: true }
      );
      getPostingfields({ table_name, group_id, sort });
      setInput({ table_name, group_id, sort });
    }
  }, [postingfields.isReload]);

  // Show thông báo.
  useEffect(() => {
    if (message) {
      toast(message.content, {
        type: message.type,
        onClose: () => dispatch(postingfieldAction.cleanMessage())
      });
    }
  }, [message]);

  // Render
  const columns = onDeletePostingfield => [
    {
      Header: 'STT',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 50
    },
    {
      accessor: 'table_name',
      Header: 'Bảng',
      width: 50
    },
    {
      Header: 'Nhóm',
      accessor: 'group_id',
      width: 50
    },
    {
      Header: 'Tên trường',
      accessor: 'name',
      width: 200
    },
    {
      Header: 'Label',
      accessor: 'label',
      width: 100
    },
    {
      Header: 'Placeholder',
      accessor: 'placeholder',
      width: 150
    },
    {
      Header: 'Data type',
      accessor: 'data_type',
      width: 100
    },
    {
      Header: 'Input type',
      accessor: 'input_type',
      width: 50
    },
    {
      Header: 'Sắp xếp',
      accessor: 'sort',
      width: 70
    },
    {
      Header: 'Cấp cha',
      accessor: 'parent_id',
      width: 70
    },
    {
      Header: 'Ngày cập nhật',
      accessor: 'updated',
      width: 100,
      Cell: cell => <>{formatDateTime(cell.row.values.updated)}</>
    },
    {
      id: 'commands',
      Header: '',
      Cell: cell => {
        const { id } = cell.row.original;
        return (
          <Stack direction="row" spacing={2}>
            <Button
              color="warning"
              size="small"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/postingfields/postingfield',
                    hash: stringify({ id })
                  },
                  null,
                  { shallow: false }
                );
              }}
            >
              {'Sửa'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                onDeletePostingfield(id);
              }}
            >
              Xóa
            </Button>
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <h1>Danh sách trường dữ liệu</h1>
          <br />
          <Stack direction="row" spacing={3}>
            <TextField
              id="table_name"
              select
              label="Bảng dữ liệu"
              variant="outlined"
              value={input?.table_name ? input.table_name : ''}
              onChange={handleChange('table_name')}
              sx={{ width: 150 }}
            >
              {dataTables.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              id="group_id"
              select
              label="Nhóm"
              variant="outlined"
              value={input?.group_id ? input.group_id : ''}
              onChange={handleChange('group_id')}
              sx={{ width: 250 }}
            >
              {postingGroupItems.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              id="sort"
              select
              label="Sắp xếp"
              value={input?.sort ? input.sort : ''}
              onChange={handleChange('sort')}
              sx={{ width: 150 }}
            >
              {dataSorts.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <Button variant="contained" onClick={e => handlePost(e)}>
              Hiển thị
            </Button>

            <Button
              color="warning"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/postingfields/postingfield',
                    hash: ''
                  },
                  null,
                  { shallow: true }
                );
              }}
            >
              Thêm mới
            </Button>
          </Stack>

          <DataTable
            stickyHeader
            {...postingfields}
            loading={loading}
            columns={columns(deletePostingfield)}
            onChange={handlePageChange}
            mode="none"
          />
        </div>
      </MainContent>
    </>
  );
};

export default memo(Postingfield);
