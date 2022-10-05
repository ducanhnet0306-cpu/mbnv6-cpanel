import { useEffect, useState } from 'react';
import { Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { wordBlackListAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation, CustomButton } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultLimit = 50;

function Actions({ item }) {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id } = item;

  const handleDelete = () => {
    setOpen(false);
    dispatch(wordBlackListAction.deleteBlackListWord.request({ id }));
  };

  const [open, setOpen] = useState(false);

  return (
    <>
      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <CustomButton
          content="Sửa"
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/word-black-list/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <CustomButton
          content="Xóa"
          size="small"
          onClick={() => setOpen(true)}
        />
      </Stack>

      <Confirmation
        title="Xác nhận xóa"
        content={'Bạn có chắc muốn xóa từ khóa cấm này?'}
        onConfirm={handleDelete}
        onCancel={() => setOpen(false)}
        open={open}
      />
    </>
  );
}

const columns = [
  {
    label: 'STT',
    align: 'center',
    id: 'index',
    minWidth: 70
  },
  {
    label: 'Từ khóa',
    id: 'name',
    minWidth: 50
  },
  {
    label: 'Ngày tạo',
    id: 'created',
    minWidth: 50,
    type: 'datetime'
  },
  {
    label: 'Người tạo',
    id: 'created_by',
    minWidth: 50
  },
  {
    label: 'Ngày cập nhật',
    id: 'updated',
    minWidth: 50,
    type: 'datetime'
  },
  {
    label: 'Người cập nhật',
    id: 'updated_by',
    minWidth: 50
  },
  {
    label: 'Thao tác',
    headerAlign: 'center',
    align: 'right',
    render: item => <Actions item={item} />
  }
];

const DisplayWordBlackList = () => {
  // Init.
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    getWordBlackList: { results, loading, message, onDelete }
  } = useSelector(state => state.wordBlackList);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    keyword: '',
    offset: 0
  });

  // Effects.
  useEffect(() => {
    getWordBlackList({ keyword: input.keyword, offset: input.offset });
  }, []);

  useEffect(() => {
    const { content, type } = message;
    if (type) toast(content, { type });
  }, [message.type]);

  useEffect(() => {
    if (onDelete)
      getWordBlackList({ keyword: input.keyword, offset: input.offset });
  }, [onDelete]);

  // Functions.
  const getWordBlackList = ({ keyword, offset }) => {
    setInput({ ...input, keyword: keyword, offset: offset });

    router.push(
      {
        pathname: '/word-black-list',
        hash: stringify({ keyword, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      wordBlackListAction.getWordBlackList.request({
        keyword,
        offset,
        limit: defaultLimit
      })
    );
  };

  const handleBlur = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handlePageChange = page => {
    let offset = (page - 1) * defaultLimit;

    getWordBlackList({
      keyword: input.keyword,
      offset: offset
    });
  };

  return (
    <>
      <BackdropLoading loading={loading} />
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách từ khóa cấm' }]} />
        }
      >
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/word-black-list/add'
              },
              null,
              { shallow: true }
            );
          }}
          sx={{ marginBottom: '10px' }}
        />
        <Box fullWidth>
          <Stack direction="row" spacing={defaultSpacing}>
            <TextField
              variant="outlined"
              label="Từ khoá"
              type="search"
              size={defaultSize}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              placeholder="Nhập từ khoá để tìm kiếm"
              onBlur={handleBlur('keyword')}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              sx={{ minWidth: '115px' }}
              onClick={() =>
                getWordBlackList({
                  keyword: input.keyword,
                  offset: 0
                })
              }
            />
          </Stack>
        </Box>
        <Box
          isPadding={false}
          fullWidth
          style={{ marginBottom: -10, overflow: 'visible' }}
        >
          <SimpleTable
            total={results.total}
            rows={results.items || []}
            columns={columns}
            page={results.page}
            count={results.pageCount}
            onPageChange={handlePageChange}
          />
        </Box>
      </Page>
    </>
  );
};

export default DisplayWordBlackList;
