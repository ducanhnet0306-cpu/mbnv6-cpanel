import { useEffect, useState } from 'react';
import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { paygateAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Confirmation, DataTable } from 'components/common';
import { Statuses, formatCurrency, formatDateTime, PAY_SOURCES } from 'utils';
import { RenderIsActive } from 'components/common';

const defaultLimit = 20;

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id, enabled } = cell.row.original;

  const [open, setOpen] = useState(false);

  const handleDelete = () => {
    setOpen(false);
    dispatch(paygateAction.deleteWalletPaygate.request({ id }));
  };

  const handleDisplay = () => {
    dispatch(
      paygateAction.setDisplayWalletPaygate.request({
        id: id,
        is_enabled: !enabled
      })
    );
  };

  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          color={enabled ? 'error' : 'success'}
          size="small"
          variant="contained"
          onClick={handleDisplay}
        >
          {enabled ? <p>Ẩn</p> : <p>Hiện</p>}
        </Button>

        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/paygates/edit',
              hash: stringify({ id })
            });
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
        content={'Bạn có chắc muốn xóa cổng thanh toán này?'}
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
    Header: 'Mã',
    accessor: 'code',
    width: 50
  },
  {
    Header: 'Tên',
    accessor: 'name',
    width: 100
  },
  {
    Header: 'Số TK',
    accessor: 'account_no',
    width: 100
  },
  {
    Header: 'Hạn mức',
    accessor: 'debt_limit',
    width: 50,
    Cell: cell => formatCurrency(cell.value)
  },
  {
    Header: 'Loại',
    accessor: 'source_id',
    width: 50
  },
  {
    Header: 'Trạng thái',
    accessor: 'enabled',
    width: 50,
    Cell: RenderIsActive
  },
  {
    Header: 'Ngày cập nhật',
    accessor: 'updated',
    width: 50,
    Cell: cell => formatDateTime(cell.value)
  },
  {
    Header: 'Thao tác',
    headerAlign: 'center',
    align: 'center',
    Cell: cell => actions(cell)
  }
];

const sources = [
  { id: PAY_SOURCES.STAFF, name: 'Nhân viên' },
  { id: PAY_SOURCES.WALLET, name: 'Ví điện tử' },
  { id: PAY_SOURCES.BANK, name: 'Ngân hàng' }
];

const DisplayPaygates = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getWalletPaygates: { source_id, status, offset, results, loading, message },
    setDisplayWalletPaygate,
    onDelete,
    onToggle
  } = useSelector(state => state.paygate);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    keyword: '',
    source_id: source_id || sources[0].id,
    status: status,
    offset: offset,
    onDelete: onDelete,
    onToggle: onToggle
  });

  // Effects.
  useEffect(() => {
    getWalletPaygates({
      keyword: input.keyword,
      source_id: input.source_id,
      status: input.status,
      offset: input.offset
    });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    if (onDelete !== input.onDelete) {
      getWalletPaygates({
        keyword: input.keyword,
        source_id: input.source_id,
        status: input.status,
        offset: input.offset
      });
    }
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle) {
      getWalletPaygates({
        keyword: input.keyword,
        source_id: input.source_id,
        status: input.status,
        offset: input.offset
      });

      toast(setDisplayWalletPaygate.message.content);
    }
  }, [onToggle]);

  // Functions.
  const getWalletPaygates = ({ keyword, source_id, status, offset }) => {
    setInput({
      ...input,
      keyword: keyword,
      source_id: source_id,
      status: status,
      offset: offset,
      onDelete: onDelete,
      onToggle: onToggle
    });

    router.push(
      {
        pathname: '/paygates',
        hash: stringify({ keyword, source_id, status, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      paygateAction.getWalletPaygates.request({
        keyword,
        source_id,
        status,
        offset
      })
    );
  };

  const handleChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = (e, value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getWalletPaygates({
      keyword: input.keyword,
      source_id: input.source_id,
      status: input.status,
      offset: offset
    });
  };

  // Render.
  return (
    <MainContent>
      <br />

      <h1>Danh sách cổng thanh toán</h1>

      <br />

      <Stack direction="row" spacing={2}>
        <TextField
          variant="outlined"
          label="Từ khoá"
          color="primary"
          type="search"
          placeholder="Tìm theo mã hoặc số tài khoản"
          onBlur={handleChange('keyword')}
        />

        <TextField
          select
          sx={{ width: '25ch' }}
          variant="outlined"
          label="Trạng thái"
          color="primary"
          value={input.status}
          onChange={handleChange('status')}
        >
          {Statuses.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          sx={{ width: '25ch' }}
          variant="outlined"
          label="Loại"
          color="primary"
          value={input.source_id}
          onChange={handleChange('source_id')}
        >
          {sources.map(x => (
            <MenuItem key={`sid-${x.id}`} value={x.id}>
              {x.name}
            </MenuItem>
          ))}
        </TextField>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getWalletPaygates({
              keyword: input.keyword,
              source_id: input.source_id,
              status: input.status,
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
            router.push({
              pathname: '/paygates/add',
              hash: stringify({ parent_id: id })
            });
          }}
        >
          Thêm
        </Button>
      </Stack>

      <br />

      {results?.total > 0 && (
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

export default DisplayPaygates;
