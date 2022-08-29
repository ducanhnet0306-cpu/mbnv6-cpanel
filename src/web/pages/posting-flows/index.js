import { Stack, TextField, useMediaQuery, FormControl } from '@mui/material';
import { Confirmation } from 'components/common';
import { MainContent, BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { postingFlowAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES, DeviceWidth } from 'utils';
import { BackdropLoading } from './../../components/common/backdrop-loading';
import SimpleTable from './../../components/common/simple-table-design';
import CustomButton from './../../components/common/custom-button/index';

const defaultSx = { width: 350 };
const defaultSize = 'small';
const defaultPage = 1;
const defaultLimit = 20;
const BC_data = [{ label: 'Danh sách flow đăng tin' }];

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
      message: getPostingFlowsMessage,
      total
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

  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetPostingFlows(data, page);
  };
  const columns = useMemo(
    () => (router, onDelete) =>
      [
        { label: 'STT', id: 'index', minWidth: 30 },
        { label: 'Tên flow', id: 'name', minWidth: 170 },
        { label: 'Ngày cập nhật', id: 'updated', type: 'datetime' },
        {
          id: 'commands',
          label: 'Thao tác',
          align: 'right',
          render: item => {
            return (
              <Stack spacing={2} direction="row" justifyContent={'flex-end'}>
                <CustomButton
                  content="Chuyên mục"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/categories',
                        hash: stringify({ id: item.id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                />

                <CustomButton
                  content="Thiết lập"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/posting-flow-fields',
                        hash: stringify({ flow_id: item.id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                />

                <CustomButton
                  content="Sửa"
                  onClick={() =>
                    router.push(
                      {
                        pathname: '/posting-flows/posting-flow',
                        hash: stringify({ id: item.id })
                      },
                      null,
                      { shallow: true }
                    )
                  }
                />

                <CustomButton content="Xóa" onClick={() => onDelete(item.id)} />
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

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={onAdd}
          sx={{ marginBottom: '10px' }}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControl style={!isMobile ? defaultSx : { width: '200px' }}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} size={defaultSize} label="Từ khóa" />
                  )}
                />
              </FormControl>

              <CustomButton
                content="Tìm kiếm"
                type="submit"
                theme="buttonSearchSm"
                disabled={disabledSubmit()}
              />
            </Stack>
          </form>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -24, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns(router, onDelete)}
          rows={postingFlows}
          page={curPage}
          count={pageCount}
          onPageChange={pageChangeHandler}
          total={total}
        />
      </Box>
      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa flow đăng tin chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};
export default PostingFlows;
