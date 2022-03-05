import { useSelector, useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import { categoryAction, postingFlowAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import {
  CircularProgress,
  Backdrop,
  Box,
  Button,
  Modal,
  Stack,
  TextField
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import { Title } from 'components/common';
import DataTable from 'components/common/data-table';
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

  const renderActions = cell => {
    const { id } = cell.row.values;
    return (
      <>
        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={() => deleteCategoriesHandler(id)}
        >
          Xóa
        </Button>
      </>
    );
  };
  const columns = [
    {
      Header: 'Stt',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 70
    },
    {
      accessor: 'id'
    },
    {
      Header: 'Mã',
      accessor: 'code',
      width: 70
    },
    {
      Header: 'Tên chuyên mục',
      accessor: 'name',
      width: 70
    },
    {
      id: 'actions',
      align: 'center',
      Cell: cell => renderActions(cell)
    }
  ];
  return (
    <Box m={4}>
      <MainContent>
        {postingFlow !== undefined && (
          <Title name={postingFlow.name + ' - Danh sách chuyên mục'} />
        )}
        {postingFlow === undefined && <Title name="Danh sách chuyên mục" />}
        <br />
        {postingFlow !== undefined && (
          <Stack direction="row" spacing={2}>
            <TextField
              id="category_id_update"
              label="Chuyên mục"
              placeholder="Nhập id chuyên mục để thêm mới"
              size="small"
              onChange={e => onChangeNewCategoryId(e)}
              style={{ width: 300 }}
            />
            <Button
              color="primary"
              variant="contained"
              size="small"
              style={{ width: 100 }}
              onClick={() => updateCategoryFlowById()}
            >
              Thêm mới
            </Button>
          </Stack>
        )}
        <DataTable
          stickyHeader
          mode="none"
          loading={cLoading}
          columns={columns}
          onChange={() => 0}
          items={categories}
        />
        <Modal
          open={openConfirmDelete}
          onClose={() => cancelDeleteCategoriesHandler()}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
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
          </Box>
        </Modal>
      </MainContent>
    </Box>
  );
};
export default CatgoriesByFlowId;
