import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  CustomButton
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { statTypeAction } from 'redux/actions';
import { useRouter } from 'next/router';
import SimpleTable from 'components/common/simple-table-design';
import { Confirmation } from 'components/common';
import { formatDateTime } from 'utils';

const BC_data = [{ label: 'Thiết lập thống kê' }];
const BC_data_detail = [{ label: 'Thiết lập thống kê' }, { label: 'Chi tiết' }];

const GetStatTypes = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [statTypeIdForDelete, setStatTypeIdForDelete] = useState(null);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [idForDetail, setIdForDetail] = useState();

  const { result, statTypes, loading, deletedSuccess, message } = useSelector(
    state => state.statType
  );

  // Effects.
  useEffect(() => {
    getAllstatTypes();
  }, []);

  useEffect(() => {
    if (deletedSuccess) {
      getAllstatTypes();
    }
  }, [deletedSuccess]);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Get detail
  useEffect(() => {
    if (result) {
      if (idForDetail) {
        dispatch(statTypeAction.getStatType.request({ id: idForDetail }));
      }
    }
  }, [idForDetail]);

  // Functions.
  const getAllstatTypes = () => {
    dispatch(statTypeAction.getStatTypes.request());
  };

  const handleClean = () => {
    dispatch(statTypeAction.cleanMessage());
  };

  const onDeleteStatType = useCallback(id => {
    setStatTypeIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(statTypeAction.deleteStatType.request({ id }));
  };

  const onCancelDelete = () => {
    setStatTypeIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  const onDetail = id => {
    setOpenDetail(true);
    setIdForDetail(id);
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
  };

  // Render.
  const renderActions = item => {
    const { id } = item;
    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="center">
          <ButtonMain
            content="Chi tiết"
            size="small"
            onClick={() => onDetail(id)}
          />

          <ButtonSecondary
            content="Sửa"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/stat-types/edit',
                  hash: stringify({ id })
                },
                null,
                { shallow: true }
              );
            }}
          />

          <ButtonSecondary
            content="Xóa"
            size="small"
            onClick={() => onDeleteStatType(id)}
          />
        </Stack>
      </>
    );
  };

  const columns = useMemo(
    () => [
      {
        label: 'STT',
        headerAlign: 'center',
        align: 'center',
        type: 'index',
        minWidth: 20
      },
      {
        label: 'Tên',
        id: 'Name',
        align: 'center',
        minWidth: 142
      },
      {
        label: 'Code',
        id: 'code',
        align: 'center',
        minWidth: 142
      },
      {
        label: 'Is All',
        id: 'is_all',
        align: 'center',
        type: 'checkbox',
        minWidth: 75
      },
      {
        label: 'Is Month',
        id: 'is_month',
        align: 'center',
        type: 'checkbox',
        minWidth: 75
      },
      {
        label: 'Is Week',
        id: 'is_week',
        align: 'center',
        type: 'checkbox',
        minWidth: 75
      },
      {
        label: 'Is Day',
        id: 'is_day',
        align: 'center',
        type: 'checkbox',
        minWidth: 75
      },
      {
        label: 'Interval',
        id: 'interval',
        align: 'center',
        minWidth: 100
      },
      {
        label: 'Description',
        id: 'description',
        align: 'center',
        minWidth: 150
      },
      {
        label: 'Next Process (dd/mm/yyyy hh:mm)',
        id: 'next_process',
        align: 'center',
        type: 'datetime',
        minWidth: 150
      },
      {
        label: 'Update',
        id: 'update',
        align: 'center',
        type: 'datetime',
        minWidth: 150
      },
      {
        id: 'actions',
        label: 'Thao tác',
        headerAlign: 'right',
        align: 'center',
        render: item => renderActions(item)
      }
    ],
    []
  );

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={loading} />
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push({ pathname: '/stat-types/add' }, null, {
                shallow: true
              });
            }}
            sx={{ marginBottom: '10px' }}
          />
        </Stack>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -24, overflow: 'visible' }}
        >
          <SimpleTable columns={columns} rows={statTypes} />
        </Box>
      </Page>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa blog chứ?"
        open={openConfirmDelete}
        data={statTypeIdForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />

      {/** Popup Detail */}
      <Dialog open={openDetail} onClose={handleCloseDetail} fullWidth>
        <DialogTitle>
          <BreadCrumb options={BC_data_detail} />
        </DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>Tên: {result.Name}</Typography>
              <Typography>Code: {result.code}</Typography>
              <Typography>
                Is All: {result.is_all ? 'true' : 'false'}
              </Typography>
              <Typography>
                Is Month: {result.is_month ? 'true' : 'false'}
              </Typography>
              <Typography>
                Is Week: {result.is_week ? 'true' : 'false'}
              </Typography>
            </Stack>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }} width="50%">
              <Typography>
                Is Day: {result.is_day ? 'true' : 'false'}
              </Typography>
              <Typography>Interval: {result.interval}</Typography>
              <Typography>Description: {result.description}</Typography>
              <Typography>
                Next Process: {formatDateTime(result.next_process)}
              </Typography>
              <Typography>Update: {result.update}</Typography>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GetStatTypes;
