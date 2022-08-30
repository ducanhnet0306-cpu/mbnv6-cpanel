import { useEffect, useState } from 'react';
import { Stack, TextField, useMediaQuery } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent, Box, BreadCrumb, Page } from 'components/layout/common';
import { wordBlackListAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation, CustomButton } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import { DeviceWidth } from 'utils';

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
    headerAlign: 'center',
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

  const dispatch = useDispatch();

  const {
    getWordBlackList: { results, loading, message, onDelete }
  } = useSelector(state => state.wordBlackList);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    keyword: '',
    offset: 0
  });

  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  // Effects.
  useEffect(() => {
    getWordBlackList({ keyword: input.keyword, offset: input.offset });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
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

  const handleGet = (e, value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getWordBlackList({
      keyword: input.keyword,
      offset: offset
    });
  };

  // Render.
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách từ khóa cấm' }]} />
        }
      >
        <BackdropLoading loading={loading} />

        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          size="small"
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
        />

        <br />

        <Box fullWidth>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={2}
            alignItems="center"
          >
            <TextField
              variant="outlined"
              label="Từ khoá"
              color="primary"
              type="search"
              size="small"
              placeholder="Nhập từ khoá để tìm kiếm"
              onBlur={handleBlur('keyword')}
            />

            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              sx={{ alignItems: 'center' }}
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
          fullWidth
          isPadding={false}
          style={{ marginBottom: -24, overflow: 'visible' }}
        >
          {results.total > 0 && (
            <SimpleTable
              columns={columns}
              onPageChange={handleGet}
              rows={results.items}
            />
          )}
        </Box>
      </Page>

      <br />
    </>
  );
};

export default DisplayWordBlackList;
