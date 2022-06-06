import AddIcon from '@mui/icons-material/Add';
import { DialogContent } from '@mui/material';
import { DialogActions } from '@mui/material';
import { DialogTitle } from '@mui/material';
import { Dialog } from '@mui/material';
import { Button, Stack, TextField } from '@mui/material';
import { CategorySelection, SelectFilter } from 'components/common';
import SimpleTable from 'components/common/simpletable';
import useDialog from 'hooks/useDialog';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { newsAction } from 'redux/actions';
import { websites } from 'utils';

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

const minWidth = 200;
const limit = 20;

function extractField(ds) {
  const { result } = ds;
  return result;
}

// Main
export function NewsListing({ mode }) {
  // state

  const isNewsFocuses = mode === 'news-focuses';

  const router = useRouter();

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
    function handleDelete(id) {
      let action;
      if (isNewsFocuses) {
        action = 'bỏ tin nổi bật';
      } else {
        action = 'xóa tin';
      }
      let text = `Bạn có chắc sẽ ${action} này chứ?`;
      if (!confirm(text)) {
        return;
      }
      if (isNewsFocuses) {
        dispatch(newsAction.deleteNewsFocuses.request({ id }));
      } else {
        dispatch(newsAction.deleteNews.request({ id }));
      }
    }

    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 70 },
      {
        id: 'covers',
        label: 'Hình',
        minWidth: 140,
        type: 'image',
        format: v => v && v[0]
      },
      { id: 'refer_code', label: 'Mã', minWidth: 170 },
      { id: 'title', label: 'Tiêu đề', minWidth: 170 },
      { id: 'publish', label: 'Publish', minWidth: 170, type: 'checkbox' },
      { id: 'is_focus', label: 'Nổi bật', minWidth: 170, type: 'checkbox' },
      {
        id: 'is_approved',
        label: 'Duyệt tin',
        minWidth: 170,
        type: 'checkbox'
      },
      { id: 'sort', label: 'Sắp xếp', minWidth: 170 },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 180,
        align: 'center',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="center">
              {!isNewsFocuses && (
                <>
                  <Button
                    color="warning"
                    size="small"
                    variant="contained"
                    onClick={() => {
                      router.push(router.pathname + '/edit#id=' + item.id);
                    }}
                  >
                    Sửa
                  </Button>
                </>
              )}

              <Button
                color="error"
                size="small"
                variant="contained"
                onClick={() => handleDelete(item.id)}
              >
                Xóa
              </Button>

              {!isNewsFocuses && (
                <>
                  <Button
                    color="success"
                    size="small"
                    variant="contained"
                    onClick={() => {
                      dialog.setData(item);
                      dialog.show();
                    }}
                  >
                    Tin nổi bật
                  </Button>
                </>
              )}
            </Stack>
          </>
        )
      }
    ];
  }, []);

  return (
    <Stack sx={{ mt: 2, overflow: 'hidden' }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <h1>Tin tức{isNewsFocuses && ' nổi bật'}</h1>
        {!isNewsFocuses && (
          <>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => router.push(router.pathname + '/add')}
            >
              Thêm mới
            </Button>

            <Button variant="outlined" onClick={() => onLoadNews()}>
              Áp dụng
            </Button>
          </>
        )}
      </Stack>
      <br />

      {/* Filter */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={SiteIdFilter_Item}
          label="Site"
          onChange={handleChange('site_id')}
          value={input.site_id}
        />

        <CategorySelection
          styles={{ flexBasis: minWidth }}
          dataSource={categoriesDataSource}
          label="Chuyên mục"
          onChange={handleChange('category_id')}
          initialValue={input.category_id}
        />

        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={PublishStatus_Item}
          label="Publish"
          onChange={handleChange('publish_status')}
          value={input.publish_status}
        />

        {!isNewsFocuses && (
          <>
            <SelectFilter
              sx={{ flexBasis: minWidth }}
              dataSource={FocusStatus_Item}
              label="Tin nổi bật"
              onChange={handleChange('focus_status')}
              value={input.focus_status}
            />
          </>
        )}

        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={ApproveStatus_Item}
          label="Duyệt tin"
          onChange={handleChange('approve_status')}
          value={input.approve_status}
        />

        <TextField
          sx={{ m: 1, minWidth, flex: 1 }}
          label="Từ khóa"
          variant="outlined"
          defaultValue={input.keyword}
          onBlur={handleBlur}
        />

        <Button
          sx={{ m: 1 }}
          variant="contained"
          onClick={() => handleSearch({ offset: 0 })}
        >
          Tìm kiếm
        </Button>
      </Stack>

      {/* Table */}
      <Stack sx={{ overflow: 'auto' }}>
        <SimpleTable
          columns={columns}
          rows={newsList?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(newsList?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Stack>

      <SetNewsFocus dialog={dialog} onOk={handleSetFocus} />
    </Stack>
  );
}

function SetNewsFocus(props) {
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
    <Dialog open={display} onClose={dialog.hide} maxWidth="xl" fullWidth>
      <DialogTitle>Xét tin nổi bật</DialogTitle>
      <DialogContent>
        <Stack gap={2} direction="row">
          <CategorySelection
            styles={{ flexBasis: minWidth }}
            dataSource={categoriesDataSource}
            label="Chuyên mục"
            onChange={setCategoryId}
          />
          <SelectFilter
            sx={{ flexBasis: minWidth }}
            dataSource={websites}
            label="Site"
            onChange={setSiteId}
            value={siteId}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={_onOk}>
          Xét tin nổi bật
        </Button>
        <Button color="error" variant="contained" onClick={dialog.hide}>
          Trở về
        </Button>
      </DialogActions>
    </Dialog>
  );
}
