import { MenuItem, Stack, TextField, useMediaQuery } from '@mui/material';
import { CustomButton } from 'components/common';
import { memo, useCallback, useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import { postingfieldAction, postingAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { DeviceWidth, formatDateTime } from 'utils';
import { BackdropLoading, SimpleTable } from './../../components/common';
import { Confirmation } from 'components/common';

const BC_data = [{ label: 'Danh sách trường dữ liệu' }];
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

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const getPostingfields = ({ table_name, group_id, sort }) => {
    dispatch(
      postingfieldAction.getPostingfields.request({
        table_name,
        group_id,
        sort
      })
    );
  };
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

  // Delete Postingfiled by Id.
  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(postingfieldAction.deletePostingfield.request({ id: id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  // Render
  const columns = onDeletePostingfield => [
    {
      label: 'STT',
      headerAlign: 'center',
      align: 'center',
      id: 'index',
      minWidth: 50
    },
    {
      id: 'table_name',
      label: 'Bảng',
      minWidth: 50
    },
    {
      label: 'Nhóm',
      id: 'group_id',
      minWidth: 50
    },
    {
      label: 'Tên trường',
      id: 'name',
      minWidth: 200
    },
    {
      label: 'Label',
      id: 'label',
      minWidth: 100
    },
    {
      label: 'Placeholder',
      id: 'placeholder',
      minWidth: 150
    },
    {
      label: 'Data type',
      id: 'data_type',
      minWidth: 100
    },
    {
      label: 'Input type',
      id: 'input_type',
      minWidth: 50
    },
    {
      label: 'Sắp xếp',
      id: 'sort',
      minWidth: 70
    },
    {
      label: 'Cấp cha',
      id: 'parent_id',
      minWidth: 70
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      minWidth: 100,
      render: item => <>{formatDateTime(item.updated)}</>
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => {
        return (
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <CustomButton
              content="Sửa"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/postingfields/postingfield',
                    hash: stringify({ id: item.id })
                  },
                  null,
                  { shallow: false }
                );
              }}
            />

            <CustomButton
              content="Xóa"
              onClick={() => {
                onDeletePostingfield(item.id);
              }}
            />
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          sx={{ marginBottom: '10px' }}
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
        />
        <BackdropLoading loading={loading} />

        <>
          <Box fullWidth>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <TextField
                id="table_name"
                select
                label="Bảng dữ liệu"
                size="small"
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
                size="small"
                variant="outlined"
                value={input?.group_id ? input.group_id : ''}
                onChange={handleChange('group_id')}
                sx={!isMobile ? { width: 250 } : { width: 150 }}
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
                size="small"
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

              <CustomButton
                content="Tìm kiếm"
                theme="buttonSearchSm"
                onClick={e => handlePost(e)}
              />
            </Stack>
          </Box>

          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, overflow: 'visible' }}
          >
            <SimpleTable
              rows={postingfields.items}
              columns={columns(onDelete)}
              onPageChange={handlePageChange}
              indexKey={true}
            />
          </Box>

          {/* Confirmations */}
          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa field đăng tin chứ?"
            open={openConfirmation}
            data={idToDelete}
            onConfirm={onConfirmDelete}
            onCancel={onCancelDelete}
          />
        </>
      </Page>
    </>
  );
};
export default memo(Postingfield);
