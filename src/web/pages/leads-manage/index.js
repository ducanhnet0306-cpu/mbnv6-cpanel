import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  ComboBox,
  CustomButton,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  Box as BoxMUI
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useIsMobile } from 'hooks';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { crmRoleAction, leadsAction, userCpanelAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { FilterKeys, MSG_TYPES } from 'utils';
import { leadsService } from 'services';
import { useRouter } from 'next/router';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultGroupSx = { width: 350, background: 'white' };
const limit = 10;

const defaultValues = {
  phone: '',
  offset: 0,
  limit: defaultLimit,
  manage_group_id: 0
};

const schema = yup.object({
  phone: yup.string().matches(/(^$)||\d/, resources.common.phoneIsInvalidLength)
});

const LeadsManage = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const router = useRouter();

  const [isOpenLockLead, setIsOpenLockLead] = useState(false);
  const [isOpenTransferLead, setIsOpenTransferLead] = useState(false);
  const [numberOfDay, setNumberOfDay] = useState(0);
  const [userIdForLock, setUserIdForLock] = useState();
  const [userIdForTransfer, setUserIdForTransfer] = useState();
  const [idOfStaff, setIdOfStaff] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [transferLoading, setTransferLoading] = useState();
  const [newSourceLead, setNewSourceLead] = useState();
  const [sourceId, setSourceId] = useState(0);

  const {
    lockLeadSuccess,
    transferLeadSuccess,
    loading,
    message,
    leadsManage,
    totalLeadsManage,
    sourceLead
  } = useSelector(state => state.lead);
  const { crmRoles, crmRolesByManageId } = useSelector(x => x.crmRole);
  const { self } = useSelector(state => state.user);
  const { getCpanel } = useSelector(state => state.userCpanel);

  const { result } = getCpanel;

  const {
    setValue,
    watch,
    reset,
    handleSubmit,
    control,
    formState: { errors },
    getValues
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  //-----------------------Effects-------------------------
  useEffect(() => {
    return () => {
      handleCleanMessage();
    };
  }, []);

  useEffect(() => {
    const data = getValues();
    if (lockLeadSuccess) {
      setIsOpenLockLead(false);
      fetchData(data);
    }
  }, [lockLeadSuccess]);

  useEffect(() => {
    if (transferLeadSuccess) {
      setIsOpenTransferLead(false);
    }
  }, [transferLeadSuccess]);

  // Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }

    if (type === MSG_TYPES.SUCCESS) {
      setIdOfStaff('');
    }
  }, [message]);

  useEffect(() => {
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.LeadsManage));
    const data = getValues();

    if (dataFilter) {
      fetchData(dataFilter);
      reset({ ...dataFilter });
    } else {
      fetchData(data);
    }
  }, []);

  useEffect(() => {
    dispatch(crmRoleAction.getCrmRoles.request());
  }, []);

  useEffect(() => {
    fetchUserInfoCpanel();
  }, []);

  useEffect(() => {
    if (crmRolesByManageId) {
      const findUserId = crmRolesByManageId.findIndex(
        obj => obj.id === result.user_id
      );

      if (findUserId > -1) {
        crmRolesByManageId.splice(findUserId, 1);
      }
    }
  }, [crmRolesByManageId]);

  useEffect(() => {
    dispatch(leadsAction.getSourceLead.request());
  }, []);

  useEffect(() => {
    if (sourceLead) {
      const sourceLeadAll = [{ value: 0, label: 'Tất cả' }, ...sourceLead];
      setNewSourceLead(sourceLeadAll);
    }
  }, [sourceLead]);

  //-----------------------Functions-------------------------
  const onSubmit = data => {
    fetchData({ ...data, offset: 0 });
  };

  const handlePageChange = () => {
    const data = getValues();
    return v => fetchData({ ...data, offset: (v - 1) * defaultLimit }, false);
  };

  const handleCleanMessage = () => {
    dispatch(leadsAction.cleanMessage());
  };

  const fetchData = (data, isTotal = true) => {
    if (data.offset < 0) data.offset = 0;
    setValue('offset', data.offset);

    dispatch(leadsAction.getLeadsManage.request(data));
    localStorage.setItem(FilterKeys.LeadsManage, JSON.stringify(data));

    if (isTotal) {
      dispatch(leadsAction.getTotalLeadsManage.request(data));
    }
  };

  // Khóa nhận Lead
  const openLockLead = item => {
    setIsOpenLockLead(true);
    setUserIdForLock(item.user_id);
  };

  const handleCloseLockLead = () => {
    setIsOpenLockLead(false);
  };

  const handleLockLead = () => {
    dispatch(
      leadsAction.postLockLead.request({
        lock_user_id: userIdForLock,
        lock_days: numberOfDay
      })
    );
  };

  const handleChangeNumberOfDay = e => {
    setNumberOfDay(e.target.value);
  };
  // END

  // Chuyển Lead
  const openTransferLead = item => {
    dispatch(
      crmRoleAction.getCrmRolesByManageId.request({
        manage_group_id: watch('manage_group_id')
      })
    );
    setIsOpenTransferLead(true);
    setUserIdForTransfer(item.user_id);
  };

  const handleCloseTransferLead = () => {
    setIsOpenTransferLead(false);
    setIdOfStaff('');
    setQuantity(0);
    setSourceId(0);
  };

  const handleChangeStaff = e => {
    setIdOfStaff(e);
  };

  const handleChangeQuantity = e => {
    setQuantity(e.target.value);
  };

  const handleTransferLead = async () => {
    let leads_count = 0;

    setTransferLoading(true);

    if (idOfStaff == '') {
      setTransferLoading(false);
      return toast.error('Nhân viên nhận lead không được trống!!!');
    }

    for (let i = +quantity; i > 0; i -= limit) {
      const apiRes = await leadsService.postTransferLead({
        from_user_id: userIdForTransfer,
        to_user_id: idOfStaff,
        quantity: i > limit ? limit : i,
        source_id: sourceId
      });

      leads_count += apiRes.response.transfer_total;

      if (leads_count == 0) {
        toast.error(apiRes.response.message);
      }

      if (apiRes.response.is_continue === false) {
        break;
      }
    }
    setTransferLoading(false);

    if (leads_count > 0) {
      toast.success(`Đã chuyển thành công ${leads_count} nhân viên`);
    }

    setIdOfStaff('');
    setQuantity(0);
    setSourceId(0);
  };
  //END

  const fetchUserInfoCpanel = () => {
    dispatch(userCpanelAction.getCpanel.request({ user_id: self.id }));
  };

  const handleAdd = () => {
    router.push({
      pathname: '/leads-manage/add'
    });
  };

  const renderButtonFunctions = item => {
    return (
      <>
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="flex-end"
        >
          <>
            <ButtonMain
              content="Khóa nhận Lead"
              onClick={() => openLockLead(item)}
            />
            <ButtonSecondary
              content="Chuyển Lead"
              onClick={() => openTransferLead(item)}
              disabled={item.is_blocked}
            />
          </>
        </Stack>
      </>
    );
  };

  //Columns
  const columns = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    { id: 'group_name', label: 'Nhóm', minWidth: 150 },
    { id: 'full_name', label: 'Tên đầy đủ', minWidth: 100 },
    { id: 'user_name', label: 'Tên', minWidth: 100 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 70 },
    { id: 'crm_blocked_to_display', label: 'Khóa lead đến', minWidth: 120 },
    {
      id: 'functions',
      label: 'Thao tác',
      align: 'right',
      minWidth: 300,
      render: item => renderButtonFunctions(item)
    }
  ];

  return (
    <>
      <Head>
        <title>Quản lý Leads</title>
      </Head>

      <BackdropLoading loading={loading || transferLoading} />

      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Quản lý Leads' }]} />}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={isMobile && 'center'}
          >
            <ComboBox
              sx={isMobile ? defaultSx : defaultGroupSx}
              labelAttribute="name"
              valueAttribute="id"
              renderOption={(props, option) => (
                <BoxMUI component="li" {...props}>
                  {option['name_display']}
                </BoxMUI>
              )}
              options={crmRoles}
              label="Nhóm"
              onChange={v => setValue('manage_group_id', v)}
              value={watch('manage_group_id')}
              error={watch('manage_group_id') === null}
              helperText={
                watch('manage_group_id') === null && 'Vui lòng chọn Nhóm'
              }
              size={defaultSize}
            />

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  {...field}
                  label="Số điện thoại"
                  size={defaultSize}
                  sx={defaultSx}
                  error={!!errors.phone}
                  helperText={errors.phone ? errors.phone.message : ''}
                />
              )}
            />

            <CustomButton
              content="Tìm kiếm"
              type="submit"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />

            <CustomButton
              content="Thêm mới"
              onClick={handleAdd}
              theme={'buttonCreateSm'}
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>
      </Page>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
      >
        <SimpleTable
          rows={leadsManage}
          columns={columns}
          count={Math.ceil(totalLeadsManage / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          total={totalLeadsManage}
          onPageChange={handlePageChange()}
        />
      </Box>

      {/** Popup khóa nhận lead */}
      <Dialog open={isOpenLockLead} onClose={handleCloseLockLead}>
        <DialogTitle>Khóa nhận Lead</DialogTitle>

        <DialogContent>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={1}
            sx={{ mt: '2px' }}
          >
            <Typography variant="subtitle1">Bạn muốn khóa trong </Typography>
            <TextField
              sx={{ width: 75, background: 'white' }}
              size={defaultSize}
              onChange={e => handleChangeNumberOfDay(e)}
              onInput={e => {
                e.target.value = Math.max(0, parseInt(e.target.value))
                  .toString()
                  .slice(0, 2);
              }}
              type="number"
              inputProps={{ min: 0, max: 99 }}
            />
            <Typography variant="subtitle1">ngày</Typography>
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton content="Xác nhận" onClick={handleLockLead} />
          <Button
            variant="outlined"
            onClick={handleCloseLockLead}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>

      {/** Popup chuyển lead */}
      <Dialog
        sx={{ zIndex: 101 }}
        open={isOpenTransferLead}
        onClose={handleCloseTransferLead}
      >
        <DialogTitle>Chuyển Lead</DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <ComboBox
              labelAttribute="user_name"
              valueAttribute="id"
              label="Nhân viên chuyển lead"
              options={crmRolesByManageId}
              sx={defaultSx}
              size={defaultSize}
              value={userIdForTransfer}
              disabled
            />

            <ComboBox
              labelAttribute="user_name"
              valueAttribute="id"
              label="Nhân viên nhận lead"
              options={crmRolesByManageId}
              sx={defaultSx}
              size={defaultSize}
              value={idOfStaff}
              onChange={e => handleChangeStaff(e)}
            />

            <SelectFilter
              label="Nguồn"
              value={sourceId}
              onChange={v => setSourceId(v)}
              dataSource={newSourceLead}
              sx={defaultSx}
              size={defaultSize}
            />

            <TextField
              label="Số lượng"
              sx={defaultSx}
              size={defaultSize}
              onChange={e => handleChangeQuantity(e)}
              onInput={e => {
                e.target.value = Math.max(0, parseInt(e.target.value))
                  .toString()
                  .slice(0, 4);
              }}
              type="number"
              inputProps={{ min: 0, max: 9999 }}
              value={quantity}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton content="Xác nhận" onClick={handleTransferLead} />
          <Button
            variant="outlined"
            onClick={handleCloseTransferLead}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default LeadsManage;
