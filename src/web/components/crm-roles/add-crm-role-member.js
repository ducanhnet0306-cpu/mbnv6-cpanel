import { Divider, Stack, Typography } from '@mui/material';
import {
  ComboBox,
  Confirmation,
  CustomButton,
  Modal,
  SimpleTable
} from 'components/common';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction, userAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import { userServices } from 'services';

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
  const [usersInCrmRole, setUsersInCrmRole] = useState([]);
  const [usersHasNoCrmRole, setUsersHasNoCrmRole] = useState([]);
  const [userToLeaveCrmRole, setUserToLeaveCrmRole] = useState(null);
  const [confirmAdd, setConfirmAdd] = useState(false);

  useEffect(() => {
    return () => dispatch(userAction.cleanUpdateCpanelCrmRoleMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
    }
    if (type === MSG_TYPES.SUCCESS) {
      getUsersInCrmRole(selectedCrmRole?.id);
      getUsersHasNoCrmRole();
      setSelectedCpanel(null);
    }
  }, [message]);

  useEffect(() => {
    if (openAddCrmRoleMember) {
      setSelectedCpanel(null);
    }
  }, [openAddCrmRoleMember]);

  useEffect(() => {
    if (selectedCrmRole && openAddCrmRoleMember) {
      getUsersInCrmRole(selectedCrmRole.id);
      getUsersHasNoCrmRole(selectedCrmRole.id);
    }
  }, [selectedCrmRole, openAddCrmRoleMember]);

  const getUsersInCrmRole = async crm_role_id => {
    const { response, success } = await userServices.getUserCpanelsInCrmRole({
      crm_role_id
    });
    if (success) {
      setUsersInCrmRole(response);
    }
  };

  const getUsersHasNoCrmRole = async crm_role_id => {
    const { response, success } =
      await userServices.getUserCpanelsExceptCrmRole({
        crm_role_id
      });
    if (success) {
      setUsersHasNoCrmRole(response);
    }
  };

  const proccessAddChild = () => {
    if (!selectedCpanel) {
      toast.error('Chưa chọn Nhân viên');
      return;
    }
    setConfirmAdd(true);
  };

  const updateUserCpanelCrmRole = (user_id, crm_role_id) => {
    dispatch(
      userAction.updateUserCpanelCrmRole.request({ user_id, crm_role_id })
    );
  };

  const onConfirmLeaveCrmRole = () => {
    updateUserCpanelCrmRole(userToLeaveCrmRole.id, 0);
    setUserToLeaveCrmRole(null);
    setOpenConfirm(false);
  };

  const onCloseAddChild = () => {
    dispatch(crmRoleAction.toggleModalAddChild({ open: false }));
  };

  const onConfirmAdd = () => {
    setConfirmAdd(false);
    updateUserCpanelCrmRole(selectedCpanel.id, selectedCrmRole.id);
  };

  const renderTableUsers = useMemo(() => {
    return (
      <>
        <SimpleTable
          columns={[
            { id: 'index', type: 'index', label: 'STT' },
            { id: 'user_name', label: 'Tên nhân viên' },
            { id: 'phone', label: 'Số điện thoại' },
            {
              id: 'func',
              render: data => (
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                  justifyContent="center"
                >
                  <CustomButton
                    content="Xóa"
                    onClick={() => {
                      setUserToLeaveCrmRole(data);
                      setOpenConfirm(true);
                    }}
                  />
                </Stack>
              )
            }
          ]}
          rows={usersInCrmRole}
          caption={`Danh sách nhân viên thuộc nhóm ${selectedCrmRole?.name}`}
        />
      </>
    );
  }, [usersInCrmRole, userToLeaveCrmRole, openConfirm, selectedCrmRole]);

  const dropDownSelectUser = useMemo(() => {
    return (
      <ComboBox
        labelAttribute="user_name"
        valueAttribute="id"
        options={usersHasNoCrmRole}
        label="Nhân viên"
        value={selectedCpanel?.id || 0}
        onChange={v =>
          setSelectedCpanel(compactCpanels.filter(i => i.id === v)[0])
        }
        size={defaultSize}
        sx={defaultSx}
      />
    );
  }, [selectedCpanel, compactCpanels, usersHasNoCrmRole]);

  const confirmAddModal = useMemo(() => {
    return (
      <Typography variant="subtitle1">
        {selectedCpanel?.crm_role_id === 0 ? (
          <div>
            Bạn muốn thêm <i>{selectedCpanel?.user_name}</i> vào nhóm
            <i> {selectedCrmRole?.name}</i>
          </div>
        ) : (
          <div>
            Bạn muốn chuyển <i>{selectedCpanel?.user_name}</i> từ nhóm
            <i>{selectedCpanel?.crm_role_name}</i> vào nhóm
            <i> {selectedCrmRole?.name}</i>
          </div>
        )}
      </Typography>
    );
  }, [selectedCpanel, selectedCrmRole]);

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
          <Stack spacing={1}>
            <Stack direction="row" spacing={2}>
              {dropDownSelectUser}

              <CustomButton
                content="Thêm mới"
                onClick={proccessAddChild}
                disabled={!selectedCpanel}
              />
            </Stack>

            <Divider />

            {/* Danh sách nhân viên trong nhóm */}
            {renderTableUsers}
          </Stack>
        )}
      />

      <Confirmation
        open={openConfirm}
        onConfirm={onConfirmLeaveCrmRole}
        onCancel={() => setOpenConfirm(false)}
        content={`Xác nhận xóa nhân viên khỏi nhóm (${selectedCrmRole?.name})`}
      />

      {confirmAdd && (
        <Confirmation
          open={confirmAdd}
          onConfirm={onConfirmAdd}
          onCancel={() => setConfirmAdd(false)}
          content={confirmAddModal}
        />
      )}
    </>
  );
};

export default AddCrmRoleMember;
export { AddCrmRoleMember };
