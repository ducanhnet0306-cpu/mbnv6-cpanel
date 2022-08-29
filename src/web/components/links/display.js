import { useEffect, useState } from 'react';
import {
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box } from 'components/layout/common';
import { linkAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation, CustomButton } from 'components/common';
import { DeviceWidth, Statuses } from 'utils';
import HomeIcon from '@mui/icons-material/Home';
import SimpleTable from 'components/common/simple-table-design';

const defaultLimit = 20;

function Actions({ item }) {
  const dispatch = useDispatch();

  const router = useRouter();

  const {
    getLinksByParentId: { parent_id, link_type_id, status }
  } = useSelector(state => state.link);

  const { id, publish } = item;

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
      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <CustomButton
          content={publish ? <p>Ẩn</p> : <p>Hiện</p>}
          onClick={handleDisplay}
        />

        <CustomButton
          content={'Sửa'}
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/links/edit',
              hash: stringify({ id, parent_id })
            });
          }}
        />

        <CustomButton content={'Xóa'} onClick={() => setOpen(true)} />

        <CustomButton
          content={'Link con'}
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
        />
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
}

const columns = [
  {
    label: '#',
    headerAlign: 'center',
    align: 'center',
    id: 'index',
    minWidth: 70
  },
  {
    label: 'Tên',
    id: 'name',
    minWidth: 100
  },
  {
    label: 'URL',
    id: 'url',
    minWidth: 100
  },
  {
    label: 'Sắp xếp',
    id: 'sort',
    minWidth: 50
  },
  {
    label: 'Hiển thị',
    id: 'publish',
    minWidth: 50,
    type: 'checkbox'
  },
  {
    label: 'Ngày cập nhật',
    id: 'updated',
    minWidth: 50,
    type: 'datetime'
  },
  {
    label: 'Thao tác',
    headerAlign: 'center',
    align: 'right',
    render: item => <Actions item={item} />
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

  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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
    <>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Typography>
          <HomeIcon sx={{ mr: 0.5 }} fontSize="medium" />
        </Typography>

        <Chip
          label="Links"
          onClick={() => {
            dispatch(linkAction.cleanMessages());
            router.push('/links');
          }}
        />
      </Breadcrumbs>

      <BackdropLoading loading={loading} />

      <br />

      <CustomButton
        content="Thêm mới"
        theme="buttonCreateSm"
        onClick={e => {
          e.preventDefault();
          router.push({
            pathname: '/links/add',
            hash: stringify({ parent_id: id })
          });
        }}
      />

      <br />

      <Box fullWidth>
        <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
          <TextField
            select
            variant="outlined"
            label="Trạng thái"
            size="small"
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
            variant="outlined"
            label="Loại link"
            color="primary"
            size="small"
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

          <Stack direction="row" justifyContent={'space-between'} spacing={2}>
            <CustomButton
              content={'Tìm kiếm'}
              theme={!isMobile ? 'buttonSearchSm' : ''}
              onClick={() =>
                getLinksByParentId({
                  id: parent_id,
                  link_type_id: input.link_type_id,
                  status: input.status,
                  offset: 0
                })
              }
            />

            <CustomButton
              content={'Áp dụng'}
              onClick={() => dispatch(linkAction.loadLinkCache.request())}
            />
          </Stack>
        </Stack>
      </Box>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -24, overflow: 'visible' }}
      >
        {results?.total > 0 && (
          <SimpleTable
            columns={columns}
            onChange={handleGet}
            rows={results.items}
          />
        )}
      </Box>
    </>
  );
};

export default DisplayLink;
