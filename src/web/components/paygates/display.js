import { useEffect, useMemo, useState } from 'react';
import { MenuItem, Stack, TextField, useMediaQuery } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
import { paygateAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  Loading,
  SimpleTable
} from 'components/common';
import { Statuses, PAY_SOURCES, DeviceWidth } from 'utils';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

const defaultLimit = 20;

const sources = [
  { id: PAY_SOURCES.STAFF, name: 'Nhân viên' },
  { id: PAY_SOURCES.WALLET, name: 'Ví điện tử' },
  { id: PAY_SOURCES.BANK, name: 'Ngân hàng' }
];

const DisplayPaygates = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [open, setOpen] = useState(false);
  const [idForDelete, setIdForDelete] = useState(0);

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useIsMobile();

  const handleDelete = (openComfirm, id) => {
    setOpen(openComfirm);
    if (!openComfirm && id > 0) {
      dispatch(paygateAction.deleteWalletPaygate.request({ id }));
    } else if (openComfirm) {
      setIdForDelete(id);
    }
  };

  const columns = useMemo(() => {
    return [
      { label: 'Stt', id: 'index', type: 'index', minWidth: 70 },
      { label: 'Mã', id: 'code', minWidth: 50 },
      { label: 'Tên', id: 'name', minWidth: 100 },
      { label: 'Số TK', id: 'account_no', minWidth: 100 },
      { label: 'Hạn mức', id: 'debt_limit', minWidth: 50, type: 'money' },
      { label: 'Loại', align: 'center', id: 'source_id', minWidth: 50 },
      {
        label: 'Trạng thái',
        id: 'enabled',
        align: 'center',
        minWidth: 50,
        type: 'checkbox'
      },
      { label: 'Ngày cập nhật', id: 'updated', minWidth: 50, type: 'datetime' },
      {
        label: 'Thao tác',
        id: 'functions',
        align: 'right',
        render: item => actions(item, handleDelete)
      }
    ];
  });

  const actions = (item, handleDelete) => {
    const { id, enabled } = item;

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
          <CustomButton
            content={enabled ? 'Ẩn' : 'Hiện'}
            onClick={handleDisplay}
          />

          <CustomButton
            content="Sửa"
            onClick={e => {
              e.preventDefault();
              router.push({
                pathname: '/paygates/edit',
                hash: stringify({ id })
              });
            }}
          />

          <CustomButton content="Xóa" onClick={() => handleDelete(true, id)} />
        </Stack>
      </>
    );
  };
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
    if (offset < 0) offset = 0;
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

  function handleGet(type) {
    return v =>
      getWalletPaygates({
        keyword: input.keyword,
        source_id: input.source_id,
        status: input.status,
        offset: (v - 1) * defaultLimit
      });
  }

  // Render.
  return (
    <>
      <Head>
        <title>Hạn mức nhân viên</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Hạn mức nhân viên' }]} />
        }
      >
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={e => {
            e.preventDefault();
            router.push({
              pathname: '/paygates/add',
              hash: stringify({ parent_id: id })
            });
          }}
          sx={{ marginBottom: '10px' }}
        />
        <Box fullWidth>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Stack
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <TextField
                size="small"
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
                size="small"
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
            </Stack>
            <Stack
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <TextField
                style={{ width: '25ch' }}
                size="small"
                variant="outlined"
                label="Từ khoá"
                color="primary"
                type="search"
                placeholder="Tìm theo mã hoặc số tài khoản"
                onBlur={handleChange('keyword')}
              />

              <CustomButton
                theme="buttonSearchSm"
                content="Tìm kiếm"
                onClick={() =>
                  getWalletPaygates({
                    keyword: input.keyword,
                    source_id: input.source_id,
                    status: input.status,
                    offset: 0
                  })
                }
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </Box>
      </Page>
      <BackdropLoading loading={loading} />

      <Box
        fullWidth
        isPadding={false}
        style={{
          marginBottom: -14,
          overflow: 'visible'
        }}
      >
        <SimpleTable
          total={results.total}
          columns={columns}
          rows={results.items || []}
          onPageChange={handleGet('page')}
          page={1 + Math.floor(input?.offset / defaultLimit)}
          count={Math.ceil(results?.total / defaultLimit)}
        />
      </Box>
      <Confirmation
        title="Xác nhận xóa"
        content={'Bạn có chắc muốn xóa cổng thanh toán này?'}
        onConfirm={() => handleDelete(false, idForDelete)}
        onCancel={() => handleDelete(false, 0)}
        open={open}
      />
    </>
  );
};

export default DisplayPaygates;
