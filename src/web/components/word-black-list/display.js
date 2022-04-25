import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { wordBlackListAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Confirmation, DataTable } from 'components/common';
import { MSG_TYPES } from 'utils';

const defaultLimit = 50;

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id } = cell.row.original;

  const handleDelete = () => {
    setOpen(false);
    dispatch(wordBlackListAction.deleteBlackListWord.request({ id }));
  };

  const [open, setOpen] = useState(false);

  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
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
        >
          Sửa
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={() => setOpen(true)}
        >
          Xóa
        </Button>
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
};

const columns = [
  {
    Header: '#',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 70
  },
  {
    Header: 'Từ khóa',
    accessor: 'name',
    width: 50
  },
  {
    Header: 'Ngày tạo',
    accessor: 'created',
    width: 50
  },
  {
    Header: 'Người tạo',
    accessor: 'created_by',
    width: 50
  },
  {
    Header: 'Ngày cập nhật',
    accessor: 'updated',
    width: 50
  },
  {
    Header: 'Người tạo',
    accessor: 'updated_by',
    width: 50
  },
  {
    Header: 'Thao tác',
    headerAlign: 'center',
    align: 'center',
    Cell: cell => actions(cell)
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

  // Effects.
  useEffect(() => {
    getWordBlackList({ keyword: input.keyword, offset: input.offset });
  }, []);

  useEffect(() => {
    if (message.type && id !== undefined) toast(message.content);
    if (message.type === MSG_TYPES.SUCCESS) toast(message.content);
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
    <MainContent>
      <br />

      <h1>Danh sách từ khóa cấm</h1>

      <br />

      <Stack direction="row" spacing={2}>
        <TextField
          variant="outlined"
          label="Từ khoá"
          color="primary"
          type="search"
          placeholder="Nhập từ khoá để tìm kiếm"
          onBlur={handleBlur('keyword')}
        />

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getWordBlackList({
              keyword: input.keyword,
              offset: 0
            })
          }
        >
          Hiển thị
        </Button>

        <Button
          color="primary"
          size="small"
          variant="contained"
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
        >
          Thêm
        </Button>
      </Stack>

      <br />

      {results.total > 0 && (
        <DataTable
          stickyHeader
          mode="normal"
          loading={loading}
          columns={columns}
          onChange={handleGet}
          {...results}
        />
      )}
    </MainContent>
  );
};

export default DisplayWordBlackList;
