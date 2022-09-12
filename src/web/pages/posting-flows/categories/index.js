import { useSelector, useDispatch } from 'react-redux';
import { useCallback, useEffect, useState } from 'react';
import { categoryAction, postingFlowAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import { Stack, TextField } from '@mui/material';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { BackdropLoading, CustomButton, SimpleTable } from 'components/common';
import { Confirmation } from 'components/common';
import router from 'next/router';

const CatgoriesByFlowId = () => {
  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4
  };
  const dispatch = useDispatch();
  const {
    categories,
    message: cMessage,
    loading: cLoading
  } = useSelector(state => state.category);
  const { getPostingFlow } = useSelector(state => state.postingFlow);
  const { postingFlow, message: pMessage } = getPostingFlow;
  const [categoryIdForDelete, setCategoryIdForDelete] = useState(null);
  const [categoryIdForUpdate, setCategoryIdForUpdate] = useState(0);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  useEffect(async () => {
    if (location.hash) {
      // Get Posting Flow By Id.
      const { id } = parse(location.hash, { parseNumbers: true });
      dispatch(postingFlowAction.getPostingFlow.request({ id }));
    }
  }, []);
  useEffect(() => {
    // Get Categories By Flow Id.
    const { id } = parse(location.hash, { parseNumbers: true });
    if (
      postingFlow !== undefined &&
      postingFlow.id > 0 &&
      postingFlow.id == id
    ) {
      fetchCategoiesByFlowId(postingFlow.id);
    } else {
      dispatch(categoryAction.cleanData());
    }
  }, [postingFlow]);

  const fetchCategoiesByFlowId = id => {
    dispatch(categoryAction.getCategoriesByFlowId.request({ flow_id: id }));
  };
  const onDelete = useCallback(id => {
    setCategoryIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(categoryAction.deleteCategory.request({ id }));
  };

  const onCancelDelete = () => {
    setCategoryIdForDelete(null);
    setOpenConfirmDelete(false);
  };
  useEffect(() => {
    if (
      pMessage.type === MSG_TYPES.ERROR ||
      pMessage.type === MSG_TYPES.SUCCESS
    ) {
      toast(pMessage.content);
      dispatch(postingFlowAction.clearGetPostingFlowMessage());
    }
  }, [pMessage]);
  useEffect(() => {
    if (cMessage) toast(cMessage.content);
    if (cMessage?.type == 'success') fetchCategoiesByFlowId(postingFlow.id);
    dispatch(categoryAction.cleanMessage());
  }, [cMessage]);
  // const deleteCategoryFlowById = () => {
  //   dispatch(
  //     categoryAction.updateCategoryFlowById.request({
  //       id: categoryIdForDelete,
  //       flow_id: 0
  //     })
  //   );
  //   setCategoryIdForDelete(0);
  //   setOpenConfirmDelete(false);
  //   fetchCategoiesByFlowId(postingFlow.id);
  // };
  const updateCategoryFlowById = () => {
    if (categoryIdForUpdate > 0) {
      dispatch(
        categoryAction.updateCategoryFlowById.request({
          id: categoryIdForUpdate,
          flow_id: postingFlow.id
        })
      );
    } else {
      toast('Chưa nhập mã chuyên mục');
    }
  };
  const onChangeNewCategoryId = e => {
    setCategoryIdForUpdate(e.target.value);
  };

  const renderActions = item => {
    let id = item.id;
    return (
      <>
        <CustomButton content="Xóa" onClick={() => onDelete(id)} />
      </>
    );
  };
  const columns = [
    {
      label: 'Stt',
      headerAlign: 'center',
      align: 'center',
      id: 'index',
      minWidth: 70
    },
    {
      label: 'Mã',
      id: 'code',
      minWidth: 70
    },
    {
      label: 'Tên chuyên mục',
      id: 'name',
      minWidth: 70
    },
    {
      id: 'actions',
      align: 'center',
      label: 'Thao tác',
      align: 'right',
      render: item => renderActions(item)
    }
  ];
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Danh sách flow đăng tin' },
              postingFlow !== undefined
                ? { label: `Danh sách chuyên mục - ${postingFlow.name}` }
                : 'Danh sách chuyên mục'
            ]}
          />
        }
      >
        <BackdropLoading loading={cLoading} />
        <Stack gap={2} direction="row" style={{ marginBottom: '10px' }}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={() => router.back()}
          />
        </Stack>
        <Box fullWidth>
          {postingFlow !== undefined && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
            >
              <TextField
                id="category_id_update"
                label="Chuyên mục"
                placeholder="Nhập id chuyên mục để thêm mới"
                size="small"
                onChange={e => onChangeNewCategoryId(e)}
                style={{ width: 300 }}
              />
              <Stack
                direction="row"
                justifyContent={{ xs: 'center', sm: 'flex-start' }}
              >
                <CustomButton
                  content="Thêm mới"
                  theme="buttonSearchSm"
                  onClick={() => updateCategoryFlowById()}
                />
              </Stack>
            </Stack>
          )}
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            onPageChange={() => 0}
            rows={categories}
          />
        </Box>
        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chuyên mục chứ?"
          open={openConfirmDelete}
          data={categoryIdForDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </Page>
    </>
  );
};
export default CatgoriesByFlowId;
