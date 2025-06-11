import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack
} from '@mui/material';
import {
  BackdropLoading,
  Button,
  ComboBox,
  CustomButton
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userServices } from 'services';
import Head from 'next/head';

const BC_data = [{ label: 'Chuyển chăm sóc hàng loạt' }];
const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };

const ManageTransfer = () => {
  const { compactCpanels } = useSelector(state => state.user);
  const { changeManageMulti } = useSelector(x => x.user);

  const [formUserId, setFormUserId] = useState(null);
  const [toUserId, setToUserId] = useState(null);
  const [isConfirmPopup, setIsConfirmPopup] = useState(false);

  const isMobile = useIsMobile();

  //--------------------------Functions--------------------------
  const handleChangeUserId = (value, callback) => {
    callback(value);
  };
  const handleManageTransfer = async () => {
    const resp = await userServices.changeManageMulti({
      from_manage_by: getUserNameById(formUserId),
      to_manage_by: getUserNameById(toUserId)
    });
    if (resp.success) {
      toast.success('Đã chuyển NVCS thành công');
      onResetUsersId();
      setIsConfirmPopup(false);
    } else {
      toast.error(resp.response?.message);
      setIsConfirmPopup(false);
    }
  };
  const onResetUsersId = () => {
    setFormUserId(null);
    setToUserId(null);
  };

  const getUserNameById = id => {
    const user = compactCpanels.find(x => x.id === id);
    return user ? user.user_name : '';
  };

  return (
    <>
      <Head>
        <title>Chuyển chăm sóc hàng loạt</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={changeManageMulti.loading} />
        <Stack
          direction={'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <ComboBox
            labelAttribute="user_name"
            valueAttribute="id"
            label="Từ nhân viên"
            options={compactCpanels}
            sx={defaultSx}
            size={defaultSize}
            value={formUserId}
            onChange={v => handleChangeUserId(v, setFormUserId)}
            getOptionDisabled={option => {
              // Disable option nếu đã được chọn ở autocomplete kia
              return toUserId && option.id === toUserId;
            }}
          />

          <ComboBox
            labelAttribute="user_name"
            valueAttribute="id"
            label="Đến nhân viên"
            options={compactCpanels}
            sx={defaultSx}
            size={defaultSize}
            value={toUserId}
            onChange={v => handleChangeUserId(v, setToUserId)}
            getOptionDisabled={option => {
              // Disable option nếu đã được chọn ở autocomplete kia
              return formUserId && option.id === formUserId;
            }}
          />

          <CustomButton
            content="Xác nhận"
            onClick={() => setIsConfirmPopup(true)}
            disabled={!formUserId || !toUserId}
          />
        </Stack>
      </Page>

      <Dialog
        open={isConfirmPopup}
        onClose={() => setIsConfirmPopup(false)}
        fullWidth={isMobile ? false : true}
      >
        <DialogTitle sx={{ padding: '8px 16px', textAlign: 'center' }}>
          Xác nhận chuyển NVCS
        </DialogTitle>

        <DialogContent sx={{ textAlign: 'center' }}>
          Bạn có chắc chắn Chuyển chăm sóc hàng loạt từ{' '}
          {getUserNameById(formUserId)} đến {getUserNameById(toUserId)} không?
        </DialogContent>

        <DialogActions>
          <CustomButton
            content="Chuyển toàn bộ"
            onClick={handleManageTransfer}
          />
          <Button
            variant="outlined"
            onClick={() => setIsConfirmPopup(false)}
            sx={{ fontSize: '14px', textTransform: 'none', height: '34px' }}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ManageTransfer;
