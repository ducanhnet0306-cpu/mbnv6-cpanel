import { useEffect, useState } from 'react';
import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { rewardRuleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Confirmation, DataTable } from 'components/common';
import { display, formatCurrency, formatDateTime, websites } from 'utils';

const defaultLimit = 20;

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const { id, publish } = cell.row.original;

  const handleDelete = () => {
    setOpen(false);
    dispatch(rewardRuleAction.deleteRewardRule.request({ id }));
  };

  const handleDisplay = () => {
    dispatch(
      rewardRuleAction.setDisplayRewardRule.request({
        id,
        is_enabled: !publish
      })
    );
  };

  const [open, setOpen] = useState(false);

  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          color={publish ? 'error' : 'success'}
          size="small"
          variant="contained"
          onClick={handleDisplay}
        >
          {publish ? <p>Ẩn</p> : <p>Hiện</p>}
        </Button>

        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/reward-rules/edit',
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
        content={'Bạn có chắc muốn xóa quy tắc khuyến mãi này?'}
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
    Header: 'Tên quy tắc',
    headerAlign: 'center',
    align: 'center',
    accessor: 'name',
    width: 50
  },
  {
    Header: 'Tên chương trình',
    headerAlign: 'center',
    align: 'center',
    accessor: 'reward_name',
    width: 50
  },
  {
    Header: 'Quy định giá trị',
    headerAlign: 'center',
    align: 'center',
    accessor: 'rule_amounts',
    width: 50,
    Cell: cell => formatCurrency(cell.value)
  },
  {
    Header: 'Mã loại hóa đơn',
    headerAlign: 'center',
    align: 'center',
    accessor: 'invoice_type_id',
    width: 100
  },
  {
    Header: 'Mô tả',
    headerAlign: 'center',
    align: 'center',
    accessor: 'description',
    width: 50
  },
  {
    Header: 'Ngày tạo',
    headerAlign: 'center',
    align: 'center',
    accessor: 'created',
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

const RewardRules = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getRewardRules: {
      name,
      site_id,
      status,
      results,
      loading,
      message,
      onDelete
    },
    setDisplayRewardRule,
    onToggle
  } = useSelector(state => state.rewardRule);

  const [input, setInput] = useState({
    name: name,
    site_id: site_id,
    status: status,
    offset: 0,
    onToggle: onToggle
  });

  // Effects.
  useEffect(() => {
    getRewardRules({
      name: input.name,
      site_id: input.site_id,
      status: input.status,
      offset: input.offset
    });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    if (onDelete) {
      getRewardRules({
        name: input.name,
        site_id: input.site_id,
        status: input.status,
        offset: input.offset
      });
    }
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle) {
      getRewardRules({
        name: input.name,
        site_id: input.site_id,
        status: input.status,
        offset: input.offset
      });

      toast(setDisplayRewardRule.message.content);
    }
  }, [onToggle]);

  // Functions.
  const getRewardRules = ({ name, site_id, status, offset }) => {
    setInput({
      ...input,
      name: name,
      site_id: site_id,
      status: status,
      offset: offset,
      onToggle: onToggle
    });

    router.push(
      {
        pathname: '/reward-rules',
        hash: stringify({ name, site_id, status, offset, limit: defaultLimit })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      rewardRuleAction.getRewardRules.request({
        name,
        site_id,
        status,
        offset,
        limit: defaultLimit
      })
    );
  };

  const handleChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  const handleGet = (e, value = 1) => {
    let offset = (value - 1) * defaultLimit;

    getRewardRules({
      name: input.name,
      site_id: input.site_id,
      status: input.status,
      offset: offset
    });
  };

  // Render.
  return (
    <MainContent>
      <br />

      <h1>Danh sách quy tắc khuyến mãi</h1>

      <br />

      <Stack direction="row" spacing={2}>
        <TextField
          variant="outlined"
          label="Từ khoá"
          defaultValue={name || ''}
          color="primary"
          type="search"
          placeholder="Nhập từ khoá để tìm kiếm"
          onBlur={handleChange('name')}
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
          {display.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          sx={{ width: '25ch' }}
          variant="outlined"
          label="Site"
          color="primary"
          value={input.site_id}
          onChange={handleChange('site_id')}
        >
          {websites.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getRewardRules({
              name: input.name,
              site_id: input.site_id,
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
            router.push({ pathname: '/reward-rules/add' });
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

export default RewardRules;
