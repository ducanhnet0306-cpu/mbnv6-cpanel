import { LoadingButton } from '@mui/lab';
import { Button, Stack, TextField } from '@mui/material';
import { Confirmation } from 'components/common';
import DataTable, { RenderDate } from 'components/common/data-table';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { postingFlowAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES } from 'utils';

const defaultSx = { width: 350 };
const defaultPage = 1;
const defaultLimit = 20;

const formDefaultValues = {
  name: ''
};

const PostingFlows = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getPostingFlows: {
      pageCount,
      postingFlows,
      loading,
      message: getPostingFlowsMessage
    },
    deletePostingFlow: deletePostingFlowMessage
  } = useSelector(state => state.postingFlow);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  // Clear data when unmount.
  useEffect(() => {
    return () => dispatch(postingFlowAction.clearAllGetPostingFlows());
  }, []);

  // Get data message.
  useEffect(() => {
    if (getPostingFlowsMessage.content) {
      const { content, type } = getPostingFlowsMessage;
      const onClose = () =>
        dispatch(postingFlowAction.clearGetPostingFlowsMessage());
      toast(content, { type, onClose });
    }
  }, [getPostingFlowsMessage]);

  // Delete message.
  useEffect(() => {
    if (deletePostingFlowMessage.content) {
      const { content, type } = deletePostingFlowMessage;
      const onClose = () =>
        dispatch(postingFlowAction.clearDeletePostingFlowMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && postingFlows.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetPostingFlows(data, page);
      }
    }
  }, [deletePostingFlowMessage]);

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      // Reset form values, page và thực hiện lấy danh sách.
      reset(data);
      setCurPage(data.offset / data.limit + 1);
      filterData(data);
    }
  }, []);

  const filterData = data => {
    dispatch(postingFlowAction.getPostingFlows.request(data));
  };

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetPostingFlows(data, defaultPage);
  };

  /** router.push có hash, sau đó dispatch lấy ds. */
  const pushRouteAndGetPostingFlows = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/posting-flows', hash: stringify(data) });
    filterData(data);
  };

  const disabledSubmit = () => loading;

  const onAdd = () => {
    router.push({ pathname: '/posting-flows/posting-flow' }, undefined, {
      shallow: true
    });
  };

  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(postingFlowAction.deletePostingFlow.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetPostingFlows(data, page);
  };

  const columns = useMemo(
    () => (router, onDelete) =>
      [
        { Header: '#', accessor: 'index', width: 70 },
        { accessor: 'id', Header: 'ID' },
        { Header: 'Tên flow', accessor: 'name', width: 170 },
        { Header: 'Ngày cập nhật', accessor: 'updated', Cell: RenderDate },
        {
          id: 'commands',
          Header: '',
          Cell: cell => {
            const { id } = cell.row.values;
            return (
              <Stack spacing={2} direction="row">
                <Button
                  variant="outlined"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/categories',
                        hash: stringify({ id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                >
                  Chuyên mục
                </Button>
                <Button
                  variant="outlined"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/posting-flow-fields',
                        hash: stringify({ flow_id: id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                >
                  Thiết lập
                </Button>
                <Button
                  variant="outlined"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/posting-flow',
                        hash: stringify({ id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                >
                  Sửa
                </Button>
                <Button
                  color="error"
                  variant="outlined"
                  onClick={() => onDelete(id)}
                >
                  Xoá
                </Button>
              </Stack>
            );
          }
        }
      ],
    []
  );

  return (
    <>
      <Head>
        <title>
          {`${resources.postingFlow.pageTitle} | ${resources.postingFlow.listPageTitle}`}
        </title>
      </Head>

      <MainContent>
        <h1>Danh sách flow đăng tin</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField {...field} sx={defaultSx} label="Từ khóa" />
              )}
            />
          </Stack>

          <Stack spacing={3} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton
              variant="outlined"
              type="submit"
              disabled={disabledSubmit()}
            >
              Hiển thị
            </LoadingButton>

            <Button variant="outlined" onClick={onAdd}>
              Thêm mới
            </Button>
          </Stack>
        </form>

        <DataTable
          stickyHeader
          columns={columns(router, onDelete)}
          items={postingFlows}
          limit={defaultLimit}
          loading={loading}
          mode="normal"
          page={curPage}
          pageCount={pageCount}
          onChange={pageChangeHandler}
        />

        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa flow đăng tin chứ?"
          open={openConfirmation}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </MainContent>
    </>
  );
};

export default PostingFlows;
