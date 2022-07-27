import { useEffect, useState } from 'react';
import {
  Button,
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { linkAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Confirmation, DataTable } from 'components/common';
import { Statuses, formatDateTime } from 'utils';
import { RenderIsActive } from 'components/common';

const defaultLimit = 20;

const actions = cell => {
  const dispatch = useDispatch();

  const router = useRouter();

  const {
    getLinksByParentId: { parent_id, link_type_id, status }
  } = useSelector(state => state.link);

  const { id, publish } = cell.row.original;

  const [open, setOpen] = useState(false);

  const handleDelete = () => {
    setOpen(false);
    dispatch(linkAction.deleteLink.request({ id }));
  };

  const handleDisplay = () => {
    dispatch(
      linkAction.setDisplayLink.request({
        id: id,
        publish: !publish
      })
    );
  };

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
              pathname: '/links/edit',
              hash: stringify({ id, parent_id })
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

        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/links/by-parent',
              hash: stringify({ id, link_type_id, status, offset: 0 })
            });
            dispatch(
              linkAction.getLinksByParentId.request({
                id,
                link_type_id,
                status,
                offset: 0
              })
            );
          }}
        >
          Link con
        </Button>
      </Stack>

      <Confirmation
        title="Xác nhận xóa"
        content={'Bạn có chắc muốn xóa link này?'}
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
    Header: 'Tên',
    accessor: 'name',
    width: 100
  },
  {
    Header: 'URL',
    accessor: 'url',
    width: 100
  },
  {
    Header: 'Sắp xếp',
    accessor: 'sort',
    width: 50
  },
  {
    Header: 'Hiển thị',
    accessor: 'publish',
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

const DisplayLink = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getLinksByParentId: { parent_id, link_type_id, status, offset, results },
    getLinkTypes,
    setDisplayLink,
    loading,
    message,
    onDelete,
    onToggle
  } = useSelector(state => state.link);

  const { id } = parse(location.hash, { parseNumbers: true });

  const [input, setInput] = useState({
    id: 0,
    link_type_id: 1,
    status: 1,
    offset: 0,
    onDelete: onDelete,
    onToggle: onToggle
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      // Refresh page, hash is available for routing.
      const params = parse(location.hash, { parseNumbers: true });

      dispatch(linkAction.getLinkTypes.request());
      getLinksByParentId(params);
    } else {
      // First load/Redirect to page through the menu bar, hash is not available for routing.
      let params = { ...input };

      delete params.onDelete;
      delete params.onToggle;

      dispatch(linkAction.cleanMessages());

      router.push({
        pathname: '/links/by-parent',
        hash: stringify(params)
      });
    }
  }, []);

  useEffect(() => {
    if (location.hash && message.type && id !== undefined)
      toast(message.content);
  }, [message?.type]);

  useEffect(() => {
    if (onDelete !== input.onDelete) {
      getLinksByParentId({
        id: parent_id,
        link_type_id: link_type_id,
        status: status,
        offset: offset
      });
    }
  }, [onDelete]);

  useEffect(() => {
    if (onToggle !== input.onToggle) {
      getLinksByParentId({
        id: parent_id,
        link_type_id: link_type_id,
        status: status,
        offset: offset
      });

      toast(setDisplayLink.message.content);
    }
  }, [onToggle]);

  // Functions.
  const getLinksByParentId = ({ id, link_type_id, status, offset }) => {
    setInput({
      ...input,
      onDelete: onDelete,
      onToggle: onToggle
    });

    dispatch(
      linkAction.getLinksByParentId.request({
        id,
        link_type_id,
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
    let params = { ...input, offset: offset };

    getLinksByParentId(params);
  };

  // Render.
  return (
    <MainContent>
      <br />

      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip
          label="Links"
          onClick={() => {
            dispatch(linkAction.cleanMessages());
            router.push('/links');
          }}
        />
      </Breadcrumbs>

      <h1>Danh sách link</h1>

      <br />

      <Stack direction="row" spacing={2}>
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
          label="Loại link"
          color="primary"
          value={input.link_type_id}
          onChange={handleChange('link_type_id')}
        >
          {Array.isArray(getLinkTypes?.results) &&
            getLinkTypes?.results.map(x => (
              <MenuItem key={`ltid-${x.id}`} value={x.id}>
                {x.name}
              </MenuItem>
            ))}
        </TextField>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() =>
            getLinksByParentId({
              id: parent_id,
              link_type_id: input.link_type_id,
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
              pathname: '/links/add',
              hash: stringify({ parent_id: id })
            });
          }}
        >
          Thêm
        </Button>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() => dispatch(linkAction.loadLinkCache.request())}
        >
          Áp dụng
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

export default DisplayLink;
