import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { linkAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation, CustomButton } from 'components/common';
import { BuildReverseList, Statuses } from 'utils';
import SimpleTable from 'components/common/simple-table-design';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import HomeIcon from '@mui/icons-material/Home';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300 };
const defaultMaxSx = { width: '100%', maxWidth: 300 };
const defaultLimit = 20;
const BC_data = [{ uri: '/links ', label: 'Footer links' }];

function Actions({ item }) {
  const dispatch = useDispatch();

  const router = useRouter();

  const {
    getLinksByParentId: { parent_id, link_type_id, status }
  } = useSelector(state => state.link);

  const { id, publish } = item;

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const onDeleteId = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(linkAction.deleteLink.request({ id: id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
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
          content={publish ? 'Ẩn' : 'Hiện'}
          onClick={handleDisplay}
        />

        <CustomButton
          content="Sửa"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/links/edit',
              hash: stringify({ id, parent_id })
            });
          }}
        />
        <CustomButton content="Xóa" onClick={() => onDeleteId(id)} />
        <CustomButton
          content="Link con"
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

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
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
    id: 'actions',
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
  const isMobile = useIsMobile();

  const {
    getLinksByParentId: { parent_id, link_type_id, status, offset, results },
    getLinkTypes,
    setDisplayLink,
    loading,
    message,
    onDelete,
    onToggle,
    getLinkConfig: { getLinkConfig }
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

  const currentLink = useMemo(() => {
    if (getLinkConfig && parent_id !== 0) {
      if (getLinkConfig[parent_id] !== undefined) {
        return BuildReverseList(
          getLinkConfig,
          'parent',
          getLinkConfig[parent_id]
        );
      }
    }

    return null;
  }, [getLinkConfig, parent_id]);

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
    dispatch(linkAction.getLinkConfig.request());
  }, []);

  useEffect(() => {
    const { content, type } = message;
    if (location.hash && message.type && id !== undefined)
      toast(content, { type });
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
    const { content, type } = setDisplayLink.message;
    if (onToggle !== input.onToggle) {
      getLinksByParentId({
        id: parent_id,
        link_type_id: link_type_id,
        status: status,
        offset: offset
      });
      toast(content, { type });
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

  return (
    <>
      <Head>
        <title>Footer links</title>
      </Head>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Typography>
          <HomeIcon sx={{ mr: 0.5 }} fontSize="medium" />
        </Typography>

        <Chip
          label="Footer links"
          onClick={() => {
            router.push('/links');

            getLinksByParentId({
              id: 0,
              status: input.status,
              link_type_id: link_type_id,
              offset: 0
            });
          }}
        />

        {currentLink &&
          currentLink.map(x => (
            <Chip
              key={x.id}
              label={x.name}
              onClick={() => {
                router.push(`/links/by-parent#${x.id}`);

                getLinksByParentId({
                  id: x.id,
                  status: input.status,
                  link_type_id: link_type_id,
                  offset: 0
                });
              }}
            />
          ))}
      </Breadcrumbs>
      <BackdropLoading loading={loading} />
      <Page>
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
          sx={{ marginBottom: '10px', mt: '10px' }}
        />
        <Box fullWidth>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            gap={2}
            flexWrap="wrap"
          >
            <Stack spacing={defaultSpacing} direction="row">
              <TextField
                select
                variant="outlined"
                label="Trạng thái"
                size={defaultSize}
                sx={!isMobile ? defaultSx : defaultMaxSx}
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
                size={defaultSize}
                sx={!isMobile ? defaultSx : defaultMaxSx}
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
            </Stack>

            <Stack direction="row" justifyContent={'space-between'} spacing={2}>
              <CustomButton
                content="Tìm kiếm"
                theme="buttonSearchSm"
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
                content="Áp dụng"
                onClick={() => dispatch(linkAction.loadLinkCache.request())}
              />
            </Stack>
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -12, overflow: 'visible' }}
        >
          {results?.total > 0 && (
            <SimpleTable
              columns={columns}
              onChange={handleGet}
              rows={results.items}
            />
          )}
        </Box>
      </Page>
    </>
  );
};

export default DisplayLink;
