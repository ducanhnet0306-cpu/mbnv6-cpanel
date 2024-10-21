import { Stack } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { bannedDomainServices } from 'services';
import { apiHelper, CellTypes } from 'utils';

const breadcrumbs = [{ label: 'Danh sách tên miền bị cấm' }];

const BannedDomains = () => {
  const router = useRouter();

  const [params, setParams] = useState({ offset: 0, limit: 20 });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ items: [], total: 0 });

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const hash = parse(location.hash, { parseNumbers: true });
      const formValues = { ...params, ...hash };
      setParams(formValues);
      getBannedDomains(formValues);
    } else {
      getBannedDomains(params);
    }
  }, []);

  const getBannedDomains = async data => {
    setLoading(true);

    router.push({ pathname: router.pathname, hash: stringify(data) }, null, {
      shallow: true
    });

    const { success, response } = await apiHelper(
      bannedDomainServices.getList,
      data
    );
    if (success && response) {
      setData({ ...response });
    }

    setLoading(false);
  };

  const columns = [
    { id: 'index', type: 'index', label: 'STT', minWidth: 20 },
    { id: 'domain', label: 'Tên miền', minWidth: 140 },
    { id: 'reason', label: 'Loại', minWidth: 140 },
    {
      id: 'created',
      label: 'Ngày tạo',
      type: CellTypes.DateTime,
      minWidth: 170
    },
    {
      id: 'fn',
      label: 'Quản lý',
      minWidth: 180,
      render: row => (
        <Stack direction="row" spacing={2}>
          <CustomButton
            sx={{ background: '#0096FF' }}
            // width={70}
            content="Xóa"
            onClick={() => onDelete(row)}
          />
        </Stack>
      )
    }
  ];

  const onDelete = row => {
    setOpenConfirmDelete(true);
    setSelectedRow(row);
  };

  const onConfirmDelete = async () => {
    const { success } = await apiHelper(
      bannedDomainServices.delete,
      { id: selectedRow.id },
      { toastIfSuccess: true }
    );

    if (success) {
      getBannedDomains(params);
    }

    setOpenConfirmDelete(false);
  };

  const onCancelDelete = () => {
    setOpenConfirmDelete(false);
    setSelectedRow(null);
  };

  const onPageChange = page => {
    const offset = (page - 1) * params.limit;
    const newParams = { ...params, offset };
    setParams(newParams);
    getBannedDomains(newParams);
  };

  return (
    <>
      <Head>
        <title>Quản lý tài khoản</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={breadcrumbs} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới tên miền"
          onClick={() => router.push(router.pathname + '/add')}
        />

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 24, overflow: 'visible' }}
        >
          <SimpleTable
            total={data.total}
            columns={columns}
            rows={data.items}
            page={1 + Math.floor(params.offset / params.limit)}
            count={Math.ceil(data.total / params.limit)}
            onPageChange={onPageChange}
          />
        </Box>

        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmDelete}
          data={selectedRow}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </Page>
    </>
  );
};

export default BannedDomains;
