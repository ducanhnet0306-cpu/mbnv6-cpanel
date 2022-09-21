import { Close } from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { Stack, TextField } from '@mui/material';
import {
  CategorySelection,
  Confirmation,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import useDialog from 'hooks/useDialog';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { newsAction } from 'redux/actions';
import { websites } from 'utils';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const limit = 20;

// define hardcode data
const SiteIdFilter_Item = [{ value: 0, label: 'Tất cả' }, ...websites];
const PublishStatus_Item = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Đã publish' },
  { value: 2, label: 'Chưa publish' }
];
const FocusStatus_Item = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Tin nổi bật' },
  { value: 2, label: 'Không là tin nổi bật' }
];
const ApproveStatus_Item = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Đã duyệt' },
  { value: 2, label: 'Chưa duyệt' }
];

function extractField(ds) {
  const { result } = ds;
  return result;
}

// Main
export function NewsListing({ mode }) {
  // state

  const isNewsFocuses = mode === 'news-focuses';

  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    getCategoriesConfig: { result: categoriesDataSource },
    filterNews,
    deleteNews,
    focusesNews,
    filterNewsFocuses,
    deleteNewsFocuses,
    loadNews: loadNewsMessage
  } = useSelector(x => x.news);

  let newsList;
  if (isNewsFocuses) {
    newsList = extractField(filterNewsFocuses);
  } else {
    newsList = extractField(filterNews);
  }

  const currentParamsRef = useRef({});

  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [input, setInput] = useState(() => {
    const {
      site_id,
      category_id,
      publish_status,
      focus_status,
      approve_status,
      keyword,
      offset
    } = parse(location.hash, { parseNumbers: true });
    return {
      keyword: keyword || '',
      approve_status: approve_status || ApproveStatus_Item[0].value,
      focus_status: focus_status || FocusStatus_Item[0].value,
      publish_status: publish_status || PublishStatus_Item[0].value,
      category_id: category_id || 0,
      site_id: site_id || SiteIdFilter_Item[0].value,
      offset: offset || 0,
      limit
    };
  });

  const dialog = useDialog();

  // effect
  // handle Confirmation
  useEffect(() => {
    if (!isMobile) {
      setOpenConfirmation(false);
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  useEffect(() => {
    dispatch(newsAction.getCategoriesConfig.request());

    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }

    return () => dispatch(newsAction.resetState);
  }, []);

  useEffect(() => {
    if (loadNewsMessage.content) {
      const { type, content } = loadNewsMessage;
      toast(content, { type });
    }
  }, [loadNewsMessage]);

  // Handle error of filterNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = filterNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [filterNews.loading]);

  // Handle error of filterNewsFocuses action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = filterNewsFocuses;
    if (!loading && type) {
      toast.error(message);
    }
  }, [filterNewsFocuses.loading]);

  // Handle error of deleteNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deleteNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deleteNews.loading]);

  // Handle error of deleteNewsFocuses action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deleteNewsFocuses;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deleteNewsFocuses.loading]);

  // Handle error of focusesNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = focusesNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [focusesNews.loading]);

  // Handle success of focusesNews action
  useEffect(() => {
    const { result } = focusesNews;
    if (result) {
      const { message } = result;
      toast.success(message);
      dialog.hide();
      handleSearch({ recall: true });
    }
  }, [focusesNews.result]);

  // Handle success of deleteNews action
  useEffect(() => {
    const { result } = deleteNews;
    if (result) {
      const { message } = result;
      toast.success(message);
      let offset = input.offset;
      let shouldPrevPage = newsList.items.length < 2 && offset > 0;
      if (shouldPrevPage) {
        offset -= limit;
      }
      handleSearch({ recall: !shouldPrevPage, offset });
    }
  }, [deleteNews.result]);

  // Handle success of deleteNewsFocuses action
  useEffect(() => {
    const { result } = deleteNewsFocuses;
    if (result) {
      const { message } = result;
      toast.success(message);
      let offset = input.offset;
      let shouldPrevPage = newsList.items.length < 2 && offset > 0;
      if (shouldPrevPage) {
        offset -= limit;
      }
      handleSearch({ recall: !shouldPrevPage, offset });
    }
  }, [deleteNewsFocuses.result]);

  // function

  const onDeleteId = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });

  const onConfirmDelete = id => {
    if (isNewsFocuses) {
      dispatch(newsAction.deleteNewsFocuses.request({ id: id }));
    } else {
      dispatch(newsAction.deleteNews.request({ id: id }));
    }
    setOpenConfirmation(false);
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };
  // handle filter when open popup
  const handleFilterModal = (e, useDefault) => {
    // set default for filters
    if (useDefault) {
      setInput({
        approve_status: ApproveStatus_Item[0].value,
        focus_status: FocusStatus_Item[0].value,
        publish_status: PublishStatus_Item[0].value,
        category_id: 0,
        site_id: SiteIdFilter_Item[0].value
      });
    }
    // setUseFilter(true);
    if (!useDefault) {
      handleSearch({ offset: 0 });
      setOpenFilterModal(false);
    }
  };

  const renderContent = () => {
    return (
      <>
        <Stack m={isMobile ? (0, 2) : null}>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            gap={2}
            flexWrap="wrap"
            mb={2}
          >
            <SelectFilter
              label="Site"
              sx={!isMobile ? defaultSx : { with: '100%' }}
              dataSource={SiteIdFilter_Item}
              onChange={handleChange('site_id')}
              value={input.site_id}
            />
            <CategorySelection
              label="Chuyên mục"
              styles={!isMobile ? defaultSx : { with: '100%' }}
              dataSource={categoriesDataSource}
              onChange={handleChange('category_id')}
              initialValue={input.category_id}
            />
            <SelectFilter
              label="Publish"
              sx={!isMobile ? defaultSx : { with: '100%' }}
              dataSource={PublishStatus_Item}
              onChange={handleChange('publish_status')}
              value={input.publish_status}
            />

            {!isNewsFocuses && (
              <>
                <SelectFilter
                  label="Tin nổi bật"
                  sx={!isMobile ? defaultSx : { with: '100%' }}
                  dataSource={FocusStatus_Item}
                  onChange={handleChange('focus_status')}
                  value={input.focus_status}
                />
              </>
            )}

            <SelectFilter
              label="Duyệt tin"
              sx={!isMobile ? defaultSx : { with: '100%' }}
              dataSource={ApproveStatus_Item}
              onChange={handleChange('approve_status')}
              value={input.approve_status}
            />
          </Stack>
          <Stack
            direction="row"
            spacing={defaultSpacing}
            justifyContent="center"
          >
            <CustomButton
              content="Xóa bộ lọc"
              hidden={!isMobile}
              onClick={e => handleFilterModal(e, true)}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              hidden={!isMobile}
              onClick={e => handleFilterModal(e, false)}
            />
          </Stack>
        </Stack>
      </>
    );
  };
  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ offset: (v - 1) * limit });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch({ recall = false, offset = -1 }) {
    if (recall) {
      if (isNewsFocuses) {
        dispatch(
          newsAction.filterNewsFocuses.request(currentParamsRef.current)
        );
      } else {
        dispatch(newsAction.filterNews.request(currentParamsRef.current));
      }
      return;
    }
    let buildParams = {
      ...input,
      focus_status: isNewsFocuses ? 1 : input.focus_status
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    currentParamsRef.current = buildParams;
    if (isNewsFocuses) {
      dispatch(newsAction.filterNewsFocuses.request(buildParams));
    } else {
      dispatch(newsAction.filterNews.request(buildParams));
    }
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  function handleSetFocus({ id }, category_id, site_id) {
    const buildParams = {
      id,
      category_id,
      site_id
    };
    dispatch(newsAction.focusesNews.request(buildParams));
  }

  const onLoadNews = useCallback(() => {
    dispatch(newsAction.loadNews.request({ site_id: 0, code: '' }));
  });

  // define column of table
  const columns = useMemo(() => {
    return [
      {
        id: 'index',
        type: 'index',
        label: 'STT',
        align: 'center'
      },
      {
        id: 'covers',
        label: 'Hình',
        minWidth: 140,
        type: 'image',
        format: v => v && v[0]
      },
      { id: 'refer_code', label: 'Mã', minWidth: 170 },
      { id: 'title', label: 'Tiêu đề', minWidth: 170 },
      { id: 'publish', label: 'Publish', type: 'checkbox' },
      { id: 'is_focus', label: 'Nổi bật', type: 'checkbox' },
      {
        id: 'is_approved',
        label: 'Duyệt tin',
        type: 'checkbox'
      },
      { id: 'sort', label: 'Sắp xếp' },
      {
        id: 'fn',
        label: 'Thao tác',
        minWidth: 180,
        align: 'right',
        render: item => (
          <>
            <Stack
              direction="row"
              spacing={defaultSpacing}
              justifyContent="flex-end"
            >
              {!isNewsFocuses && (
                <>
                  <CustomButton
                    content="Sửa"
                    onClick={() => {
                      router.push(router.pathname + '/edit#id=' + item.id);
                    }}
                  />
                </>
              )}
              <CustomButton content="Xóa" onClick={() => onDeleteId(item.id)} />

              {!isNewsFocuses && (
                <>
                  <CustomButton
                    content="Tin nổi bật"
                    onClick={() => {
                      dialog.setData(item);
                      dialog.show();
                    }}
                  />
                </>
              )}
            </Stack>
          </>
        )
      }
    ];
  }, []);

  return (
    <>
      <Head>
        <title>Tin tức {isNewsFocuses && ' nổi bật'}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: `Tin tức ${isNewsFocuses && ' nổi bật'}` }]}
          />
        }
      >
        {!isNewsFocuses && (
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            onClick={() => router.push(router.pathname + '/add')}
            sx={{ marginBottom: '10px' }}
          />
        )}
        <Stack>
          <Box fullWidth>
            {isMobile ? (
              <Dialog
                fullWidth
                open={openFilterModal}
                onClose={handleCloseModal}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  padding={2}
                  alignItems="center"
                  marginLeft={2}
                >
                  <h2>Bộ lọc</h2>
                  <Close onClick={handleCloseModal} />
                </Stack>
                {renderContent()}
              </Dialog>
            ) : (
              <>{renderContent()}</>
            )}
            <Stack direction="row" spacing={defaultSpacing}>
              <TextField
                label="Từ khóa"
                size={defaultSize}
                sx={defaultSx}
                defaultValue={input.keyword}
                onBlur={handleBlur}
              />
              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
                hidden={!isMobile}
              />
              <CustomButton
                content="Tìm kiếm"
                theme="buttonSearchSm"
                onClick={() => handleSearch({ offset: 0 })}
                showOnlyStartIcon={isMobile}
              />
              {!isNewsFocuses && (
                <CustomButton content="Áp dụng" onClick={() => onLoadNews()} />
              )}
            </Stack>
          </Box>
        </Stack>
      </Page>
      <Box isPadding={false} fullWidth style={{ mb: -10, overflow: 'visible' }}>
        <SimpleTable
          total={newsList?.total}
          columns={columns}
          rows={newsList?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(newsList?.total / limit)}
          onPageChange={handleChange('page')}
        />

        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmation}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
        <SetNewsFocus dialog={dialog} onOk={handleSetFocus} />
      </Box>
    </>
  );
}

function SetNewsFocus(props) {
  const isMobile = useIsMobile();
  const { dialog, onOk } = props;
  const { display, data: news } = dialog.state;

  const {
    getCategoriesConfig: { result: _categoriesDataSource }
  } = useSelector(x => x.news);

  const [categoryId, setCategoryId] = useState();
  const [siteId, setSiteId] = useState(websites[0].value);

  const categoriesDataSource = useMemo(() => {
    if (_categoriesDataSource) {
      const ds = { ..._categoriesDataSource };
      delete ds[Object.keys(ds)[0]];
      setCategoryId(ds[Object.keys(ds)[0]].id);
      return ds;
    }
  }, [_categoriesDataSource]);

  const _onOk = () => onOk(news, categoryId, siteId);

  return (
    <Dialog open={display} onClose={dialog.hide} fullWidth maxWidth="xl">
      <Stack
        direction="row"
        justifyContent="space-between"
        padding={2}
        alignItems="center"
        marginLeft={2}
      >
        <h2>Xét tin nổi bật</h2>
        <Close onClick={dialog.hide} />
      </Stack>
      <Stack
        direction={!isMobile ? 'row' : 'column'}
        spacing={defaultSpacing}
        p={2}
      >
        <CategorySelection
          styles={{ with: '100%' }}
          dataSource={categoriesDataSource}
          label="Chuyên mục"
          onChange={setCategoryId}
        />
        <SelectFilter
          sx={{ with: '100%' }}
          dataSource={websites}
          label="Site"
          onChange={setSiteId}
          value={siteId}
        />
        <Stack direction="row" spacing={defaultSpacing} justifyContent="center">
          <CustomButton
            content="Trở về"
            theme="buttonBackSm"
            onClick={dialog.hide}
          />
          <CustomButton content="Xét tin nổi bật" onClick={_onOk} />
        </Stack>
      </Stack>
    </Dialog>
  );
}
