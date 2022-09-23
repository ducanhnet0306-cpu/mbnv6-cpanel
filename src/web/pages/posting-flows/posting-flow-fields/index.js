import { parse } from 'query-string';
import { Backdrop, CircularProgress, Stack, Button } from '@mui/material';
import SimpleTable from 'components/common/simple-table-design';
import { useRouter } from 'next/router';
import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { postingFlowFieldAction } from 'redux/actions';
import { BackdropLoading, Confirmation, SelectFilter } from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';

// defineCustomButton,  hardcode data
const TableFilter_Item = [
  { value: '', label: 'Tất cả' },
  { value: 'classifieds', label: 'Chung' },
  { value: 'properties', label: 'Bất động sản' },
  { value: 'jobs', label: 'Việc làm' },
  { value: 'vehicles', label: 'Ô tô, xe máy' }
];
const StatusFilter_Item = [
  { value: 'true', label: 'Sử dụng' },
  { value: 'false', label: 'Chưa sử dụng' }
];
const GroupFilter_Attribute = { value: 'id', label: 'name' };

const defaultSx = { width: 250 };
// Main
function PostingFlowField() {
  // state
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    getPostingFlow,
    getPostingGroup,
    getPostingFlowFields,
    deletePostingFlowField,
    addPostingFlowField
  } = useSelector(x => x.postingFlowField);
  const { result: postingFlow } = getPostingFlow;
  const { result: groupList } = getPostingGroup;
  const { result: postingFlowFiedList, loading } = getPostingFlowFields;
  const currentParamsRef = useRef({ include: 'true' });
  const currentInclude = currentParamsRef.current.include;
  const [input, setInput] = useState({
    table_name: '',
    group_id: '',
    include: 'true'
  });
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [openConfirmUse, setOpenConfirmUse] = useState(false);
  const [itemForUse, setItemForUse] = useState({});

  // effect
  useEffect(() => {
    const { flow_id } = parse(location.hash, { parseNumbers: true });
    dispatch(postingFlowFieldAction.getPostingFlow.request({ id: flow_id }));
    dispatch(postingFlowFieldAction.getPostingGroup.request());
    return () => dispatch(postingFlowFieldAction.resetState);
  }, [router]);
  // Handle error of getPostingFlow action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getPostingFlow;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getPostingFlow.loading]);
  // Handle error of getPostingFlowFields action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getPostingFlowFields;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getPostingFlowFields.loading]);
  // Handle error of deletePostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deletePostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deletePostingFlowField.loading]);
  // Handle error of addPostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addPostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [addPostingFlowField.loading]);
  // Handle success of deletePostingFlowField action
  useEffect(() => {
    const { result } = deletePostingFlowField;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch({ recall: true });
    }
  }, [deletePostingFlowField.result]);
  // Handle success of addPostingFlowField action
  useEffect(() => {
    const { result } = addPostingFlowField;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch({ recall: true });
    }
  }, [addPostingFlowField.result]);

  // Handle delete
  const onDelete = useCallback(id => {
    setOpenConfirmDelete(true);
    setIdToDelete(id);
  });
  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(postingFlowFieldAction.deletePostingFlowField.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmDelete(false);
    setIdToDelete(null);
  };

  // Handle use
  const onUse = useCallback(item => {
    setOpenConfirmUse(true);
    setItemForUse(item);
  });
  const onConfirmUse = item => {
    const newItem = { ...item };
    delete newItem.id;
    newItem.flow_id = postingFlow.id;
    newItem.field_id = item.id;
    dispatch(postingFlowFieldAction.addPostingFlowField.request(newItem));
    console.log('newItem', item);
    setOpenConfirmUse(false);
  };
  const onCancelUse = () => {
    setOpenConfirmUse(false);
    setItemForUse({});
  };

  // define column of table
  const columns = useMemo(() => {
    if (!groupList) {
      return [];
    }
    // function handleUse(item) {
    //   console.log('item:', item);
    //   let text = 'Bạn có chắc sẽ thực hiện hành động sử dụng chứ?';
    //   if (!confirm(text)) {
    //     return;
    //   }
    //   const newItem = { ...item };
    //   delete newItem.id;
    //   newItem.flow_id = postingFlow.id;
    //   newItem.field_id = item.id;
    //   dispatch(postingFlowFieldAction.addPostingFlowField.request(newItem));
    // }
    // function handleDelete(id) {
    //   let text = 'Bạn có chắc sẽ thực hiện xóa chứ?';
    //   if (!confirm(text)) {
    //     return;
    //   }
    //   dispatch(postingFlowFieldAction.deletePostingFlowField.request({ id }));
    // }

    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 170 },
      { id: 'table_name', label: 'Table', minWidth: 170 },
      { id: 'name', label: 'Name', minWidth: 170 },
      { id: 'label', label: 'Label', minWidth: 100 },
      {
        id: 'group_id',
        label: 'Nhóm',
        minWidth: 170,
        format: id => groupList.find(x => x.id == id)?.name || id
      },
      { id: 'sort', label: 'Sắp xếp', minWidth: 100 },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 170,
        align: 'right',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <CustomButton
                content="Sửa"
                onClick={() =>
                  router.push(router.pathname + '/edit#id=' + item.id)
                }
              />
              {currentInclude === 'false' ? (
                <>
                  <CustomButton
                    content={'Sử dụng'}
                    onClick={() => {
                      onUse(item);
                    }}
                  />
                </>
              ) : (
                <>
                  <CustomButton
                    content="Xóa"
                    onClick={() => {
                      onDelete(item.id);
                    }}
                  />
                </>
              )}
            </Stack>
          </>
        )
      }
    ];
  }, [groupList, currentInclude]);
  // function
  function handleChange(type) {
    return v => setInput({ ...input, [type]: v });
  }
  function handleSearch({ recall = false }) {
    if (recall) {
      dispatch(
        postingFlowFieldAction.getPostingFlowFields.request(
          currentParamsRef.current
        )
      );
      return;
    }
    const { table_name, group_id, include } = input;
    let buildParams = { flow_id: postingFlow.id, include };
    if (table_name) {
      buildParams.table_name = table_name;
    }
    if (group_id) {
      buildParams.group_id = +group_id;
    }
    currentParamsRef.current = { ...buildParams };
    dispatch(postingFlowFieldAction.getPostingFlowFields.request(buildParams));
  }
  // Nothing when flow is not exists
  if (!postingFlow) {
    return '';
  }
  // Loading initial
  if (getPostingGroup.loading || !groupList) {
    return (
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
        open
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: `Trường dữ liệu - ${postingFlow.name}` }]}
          />
        }
      >
        <BackdropLoading loading={loading} />
        <Stack>
          {/* Title */}
          <Stack spacing={2} direction="row" style={{ marginBottom: '10px' }}>
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={() => router.back()}
            />
          </Stack>

          {/* Filter */}
          <Box fullWidth>
            <Stack
              spacing={2}
              direction={{ xs: 'column', sm: 'row' }}
              alignItems="center"
            >
              <SelectFilter
                dataSource={TableFilter_Item}
                label="Lựa chọn bảng"
                onChange={handleChange('table_name')}
                value={input.table_name}
                size="small"
                sx={defaultSx}
              />

              <SelectFilter
                dataSource={StatusFilter_Item}
                label="Trạng thái"
                onChange={handleChange('include')}
                value={input.include}
                size="small"
                sx={defaultSx}
              />

              <SelectFilter
                dataSource={groupList}
                label="Nhóm"
                onChange={handleChange('group_id')}
                value={input.group_id}
                attribute={GroupFilter_Attribute}
                size="small"
                sx={defaultSx}
              />
              <Stack gap={2} direction="row">
                <CustomButton
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  onClick={handleSearch}
                />
              </Stack>
            </Stack>
          </Box>

          {/* Table */}
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, overflow: 'visible' }}
          >
            <SimpleTable columns={columns} rows={postingFlowFiedList} />
          </Box>
        </Stack>
      </Page>

      {/* Use Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn có chắc sẽ thực hiện xóa chứ?"
        open={openConfirmDelete}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />

      {/* Use Confirmations */}
      <Confirmation
        title="Xác nhận sử dụng"
        content="Bạn có chắc sẽ thực hiện hành động sử dụng chứ?"
        open={openConfirmUse}
        data={itemForUse}
        onConfirm={onConfirmUse}
        onCancel={onCancelUse}
      />
    </>
  );
}

export default PostingFlowField;
