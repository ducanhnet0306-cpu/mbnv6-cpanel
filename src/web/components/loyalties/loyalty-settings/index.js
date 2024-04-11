import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import { CellTypes, MSG_TYPES } from 'utils';
import { Stack } from '@mui/material';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { loyaltySettingAction } from 'redux/actions';
import { toast } from 'react-toastify';

const BC = [{ label: 'Loyalties', uri: '/loyalties' }, { label: 'Thiết lập' }];

const LoyaltySetting = () => {
  const router = useRouter();
  const isMobile = useIsMobile();

  const dispatch = useDispatch();
  const {
    loyalties: { list: listing, message, loading },
    delete: { loading: loadingDelete, message: messageDelete }
  } = useSelector(state => state.loyaltySetting);

  const [detail, setDetail] = useState({});
  const [openDelete, setOpenDelete] = useState(false);

  useEffect(() => {
    return () => dispatch(loyaltySettingAction.cleanMessageGetLoyalties());
  }, []);

  useEffect(() => {
    return () => dispatch(loyaltySettingAction.cleanMessageDelete());
  }, []);

  useEffect(() => {
    getListing();
  }, []);

  /* Get loyalties */
  const getListing = () => {
    dispatch(loyaltySettingAction.getLoyalties.request());
  };

  // Listing action
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      const onClose = () =>
        dispatch(loyaltySettingAction.cleanMessageGetLoyalties());
      toast(content, { type, onClose });
    }
  }, [message]);

  // Delete action
  useEffect(() => {
    if (messageDelete?.content) {
      const { type, content } = messageDelete;
      const onClose = () => dispatch(loyaltySettingAction.cleanMessageDelete());
      toast(content, { type, onClose });
      if (messageDelete.type === MSG_TYPES.SUCCESS) {
        getListing();
      }
    }
  }, [messageDelete]);

  const handelAdd = () => {
    router.push('/loyalties/loyalty-settings/add');
  };

  const handelEdit = row => {
    const { id } = row;

    router.push({
      pathname: '/loyalties/loyalty-settings/edit',
      hash: stringify({
        id
      })
    });
  };

  const handelDelete = row => {
    setDetail(row);
    setOpenDelete(true);
  };

  const onDelete = () => {
    const { id } = detail;
    onCancelDelete();
    dispatch(loyaltySettingAction.deleteLoyalty.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenDelete(false);
    setDetail({});
  };
  const renderAction = item => {
    return (
      <Stack spacing={1} direction="row" justifyContent="flex-end">
        <CustomButton content="Xóa" onClick={() => handelDelete(item)} />
        <CustomButton content="Sửa" onClick={() => handelEdit(item)} />
      </Stack>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'id', label: 'Mã loại khách hàng', minWidth: 50 },
    { id: 'name', label: 'Loại khách hàng', minWidth: 50, align: 'left' },
    {
      id: 'amount',
      type: CellTypes.Money,
      label: 'Số tiền để nâng hạng',
      align: 'right',
      minWidth: 140
    },
    {
      id: 'maintain_amount',
      type: CellTypes.Money,
      label: 'Số tiền để duy trì hạng',
      align: 'right',
      minWidth: 140
    },
    {
      id: 'exchange_amount',
      label: 'Đơn vị số tiền để quy đổi',
      align: 'right',
      minWidth: 50
    },
    {
      id: 'exchange_points',
      label: 'Số điểm được quy đổi',
      align: 'right',
      minWidth: 50
    }
    // {
    //   id: 'fn',
    //   label: '',
    //   align: 'right',
    //   minWidth: 100,
    //   render: item => renderAction(item)
    // }
  ];

  const renderListing = useMemo(() => {
    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable columns={columns} rows={listing} />
      </Box>
    );
  }, [listing]);

  return (
    <>
      <Head>
        <title>Thiết lập</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {/* <Box fullWidth>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            showOnlyStartIcon={isMobile}
            onClick={() => handelAdd()}
          />
        </Box> */}
        {renderListing}
      </Page>

      {openDelete && (
        <Confirmation
          title="Xác nhận xóa"
          content={
            <div>
              Bạn có chắc muốn xóa <i> Mã loại khách hàng {detail?.id}</i>
            </div>
          }
          onConfirm={onDelete}
          onCancel={onCancelDelete}
          open={openDelete}
        />
      )}
    </>
  );
};

export default LoyaltySetting;
