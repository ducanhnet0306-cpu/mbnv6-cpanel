import { Stack, Typography } from '@mui/material';
import { ComboBox, Confirmation, CustomButton, Modal } from 'components/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction, userAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const AddCrmRoleMember = () => {
  const dispatch = useDispatch();

  const {
    compactCpanels,
    updateUserCpanelCrmRole: { message }
  } = useSelector(s => s.user);
  const {
    modalState: { selectedCrmRole, openAddCrmRoleMember }
  } = useSelector(s => s.crmRole);

  const [selectedCpanel, setSelectedCpanel] = useState(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  useEffect(() => {
    return () => dispatch(userAction.cleanUpdateCpanelCrmRoleMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;

    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      getCompactCpanels();
      onCloseAddChild();
    }
  }, [message]);

  useEffect(() => {
    if (openAddCrmRoleMember && compactCpanels.length === 0) {
      getCompactCpanels();
    }

    if (openAddCrmRoleMember) {
      setSelectedCpanel(null);
    }
  }, [openAddCrmRoleMember]);

  const getCompactCpanels = () => {
    dispatch(userAction.compactCpanels.request());
  };

  const proccessAddChild = () => {
    if (!selectedCpanel) {
      toast.error('Chưa chọn Nhân viên');
      return;
    }

    if (selectedCpanel.crm_role_id === selectedCrmRole.id) {
      toast.warn(
        `Nhân viên này đã là thành viên nhóm ${selectedCrmRole?.name}`
      );
      return;
    }

    if (selectedCpanel.crm_role_id > 0) {
      setOpenConfirm(true);
    } else {
      updateUserCpanelCrmRole();
    }
  };

  const updateUserCpanelCrmRole = () => {
    dispatch(
      userAction.updateUserCpanelCrmRole.request({
        user_id: selectedCpanel.id,
        crm_role_id: selectedCrmRole.id
      })
    );
  };

  const onConfirmAddChild = () => {
    updateUserCpanelCrmRole();
    setOpenConfirm(false);
  };

  const onCloseAddChild = () => {
    dispatch(crmRoleAction.toggleModalAddChild({ open: false }));
  };

  return (
    <>
      <Modal
        isVisible={openAddCrmRoleMember}
        isShowButtonClose
        onClose={onCloseAddChild}
        renderHeader={() => (
          <Typography variant="h5">
            Thêm thành viên nhóm <i>{selectedCrmRole?.name}</i>
          </Typography>
        )}
        renderContent={() => (
          <Stack spacing={2}>
            <ComboBox
              labelAttribute="user_name"
              valueAttribute="id"
              options={compactCpanels}
              label="Nhân viên"
              value={selectedCpanel?.id || 0}
              onChange={v =>
                setSelectedCpanel(compactCpanels.filter(i => i.id === v)[0])
              }
              size={defaultSize}
              sx={defaultSx}
            />

            <CustomButton content="Xác nhận" onClick={proccessAddChild} />
          </Stack>
        )}
      />

      <Confirmation
        open={openConfirm}
        onConfirm={onConfirmAddChild}
        onCancel={() => setOpenConfirm(false)}
        content={`Xác nhận chuyển từ nhóm hiện tại sang nhóm mới (${selectedCrmRole?.name})`}
      />
    </>
  );
};

export default AddCrmRoleMember;
export { AddCrmRoleMember };
