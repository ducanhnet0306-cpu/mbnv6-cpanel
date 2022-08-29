import { useSelector, useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import { categoryAction, postingFlowAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import { Button, Modal, Stack, TextField } from '@mui/material';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { CustomButton } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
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
  const [categoryIdForDelete, setCategoryForDelete] = useState(0);
  const [categoryIdForUpdate, setCategoryForUpdate] = useState(0);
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
  const deleteCategoriesHandler = id => {
    setCategoryForDelete(id);
    setOpenConfirmDelete(true);
  };
  const cancelDeleteCategoriesHandler = () => {
    setCategoryForDelete(0);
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
  const deleteCategoryFlowById = () => {
    dispatch(
      categoryAction.updateCategoryFlowById.request({
        id: categoryIdForDelete,
        flow_id: 0
      })
    );
    setCategoryForDelete(0);
    setOpenConfirmDelete(false);
    fetchCategoiesByFlowId(postingFlow.id);
  };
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
    setCategoryForUpdate(e.target.value);
  };

  const renderActions = item => {
    let id = item.id;
    return (
      <>
        <CustomButton
          content="Xóa"
          onClick={() => deleteCategoriesHandler(id)}
        />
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
          style={{ marginBottom: -24, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            onPageChange={() => 0}
            rows={categories}
          />
        </Box>

        <Modal
          open={openConfirmDelete}
          onClose={() => cancelDeleteCategoriesHandler()}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <div sx={style}>
            <h3 style={{ textAlign: 'center' }}> Xác nhận xóa </h3>
            <br />
            <Stack direction="row" spacing={20}>
              <Button
                color="primary"
                variant="contained"
                onClick={() => deleteCategoryFlowById()}
              >
                Đồng ý
              </Button>
              <Button
                color="error"
                variant="contained"
                onClick={() => cancelDeleteCategoriesHandler()}
              >
                Hủy
              </Button>
            </Stack>
          </div>
        </Modal>
      </Page>
    </>
  );
};
export default CatgoriesByFlowId;
