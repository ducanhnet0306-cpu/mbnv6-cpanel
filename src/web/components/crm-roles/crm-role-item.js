import { CircularProgress, Stack } from '@mui/material';
import { CustomTreeItem } from 'components/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { crmRoleService } from 'services';
import { resources } from 'resources';
import { MSG_TYPES } from 'utils';
import TreeItemAction from './tree-item-action';

/** Treeview hiển thị icon expand dựa vào children, data crm_roles là kiểu lazyload
 * nên cần fake child để hiển thị icon expand.
 */
const FAKE_CRM_ROLE_CODE = '-1';
const not_found = 'Không tìm thấy dữ liệu';

const CrmRoleItem = ({
  expandedCodes,
  new_expanded_code,
  data,
  onRevemoveExpand,
  filterParams
}) => {
  const dispatch = useDispatch();

  const {
    crmRoleConfig,
    deleteCrmRole,
    changeStatusCrmRole,
    updateCrmRole,
    addCrmRole
  } = useSelector(s => s.crmRole);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (
      !data.is_node &&
      new_expanded_code === data.code &&
      crmRoleConfig[data.id]?.items === undefined
    ) {
      getCrmRoles(data.id, crmRoleConfig);
    }
  }, [new_expanded_code]);

  useEffect(() => {
    if (!data.is_node) {
      if (crmRoleConfig[data.id]?.items?.length > 0) {
        const items = crmRoleConfig[data.id]?.items?.map(i => ({
          ...crmRoleConfig[i]
        }));
        setItems(items);
      } else {
        setItems([{ code: FAKE_CRM_ROLE_CODE, name: '' }]);
      }
    }
  }, [crmRoleConfig, data]);

  // Sau khi xóa crmRole, cần fetch lại data parent. Logic hiện tại chỉ cho phép xóa node,
  // do đó k có trường hợp xóa cha thì con/cháu bị xóa theo. Nên chỉ cần reload lại parent của node bị xóa.
  useEffect(() => {
    if (
      deleteCrmRole.id === data.id &&
      deleteCrmRole.message.type === MSG_TYPES.SUCCESS
    ) {
      getCrmRoles(data.parent_id, crmRoleConfig);
    }
  }, [deleteCrmRole]);

  useEffect(() => {
    if (
      changeStatusCrmRole.id === data.id &&
      changeStatusCrmRole.message.type === MSG_TYPES.SUCCESS
    ) {
      getCrmRoleById(data.id);
      getCrmRoles(data.parent_id, crmRoleConfig);
    }
  }, [changeStatusCrmRole]);

  // Sau khi cập nhật crmRole, cần fetch lại data của crm hiện tại.
  useEffect(() => {
    if (
      updateCrmRole.id === data.id &&
      updateCrmRole.message.type === MSG_TYPES.SUCCESS
    ) {
      dispatch(crmRoleAction.toggleModalUpdate({ open: false }));
      getCrmRoleById(data.id);
      getCrmRoles(data.parent_id, crmRoleConfig);
    }
  }, [updateCrmRole]);

  // Sau khi thêm nhóm thành công, fetch lại theo parent_id
  useEffect(() => {
    if (
      data.id === addCrmRole.id &&
      addCrmRole.message?.type === MSG_TYPES.SUCCESS &&
      crmRoleConfig[data.id]?.items === undefined
    ) {
      getCrmRoles(data.parent_id, crmRoleConfig);
    }
    if (
      addCrmRole.id === data.id &&
      addCrmRole.message.type === MSG_TYPES.SUCCESS
    ) {
      getCrmRoles(data.id, crmRoleConfig);
    }
  }, [addCrmRole]);

  // Sau khi thay đổi trạng thái crmRole tại node X, load lại parent của X và xóa hết node con của X.
  // Người dùng phải tự expand treeItem.
  const afterChangeCrmRoleStatus = async () => {
    const newCrmRoleConfig = await getCrmRoles(
      data.parent_id,
      crmRoleConfig,
      false
    );

    // Load danh sách code con của X đang expanded.
    // const expandedChildren = Object.entries(newCrmRoleConfig)
    //   .filter(([id, crmRole]) => {
    //     return (
    //       crmRole.code?.startsWith(data.code) &&
    //       expandedCodes.includes(crmRole.code)
    //     );
    //   })
    //   .map(([id, crmRole]) => crmRole);

    // onRevemoveExpand(expandedChildren.map(e => e.code));

    // Xóa crmRole khỏi config sau khi xóa khỏi expandeds ngoại trừ item hiện tại.
    // expandedChildren.forEach(crmRole => {
    //   if (crmRole.id !== data.id) {
    //     delete newCrmRoleConfig[crmRole.id];
    //   }
    // });
    // delete newCrmRoleConfig[data.id].items;
    pushCrmRoleConfigToStore(newCrmRoleConfig);
  };

  // Lấy crm_role = id xong cập nhật store.
  const getCrmRoleById = async id => {
    console.log('getCrmRoleById >>>', id);
    const { response, success } = await crmRoleService.getCrmRoleById({ id });
    if (success) {
      const newCrmRoleConfig = {
        ...crmRoleConfig,
        [id]: { ...crmRoleConfig[id], ...response }
      };
      pushCrmRoleConfigToStore(newCrmRoleConfig);
    } else {
      toast.error(response?.message || resources.generalError);
    }
  };

  const pushCrmRoleConfigToStore = config => {
    dispatch(crmRoleAction.pushCrmRoleConfig(config));
  };

  /** Load danh sách crm_roles theo parent_id, nếu `pushToStore` = true thì
   * push config mới lên store.
   * @returns CrmRoleConfig mới hoặc `currentConfig` nếu gọi api lỗi.
   */
  const getCrmRoles = async (parent_id, currentConfig, pushToStore = true) => {
    setLoading(true);
    setItems([]);

    const { response, success } = await crmRoleService.getCrmRolesListing({
      ...filterParams,
      parent_id
    });

    setLoading(false);

    if (success) {
      const childrenIds = response.map(crmRole => crmRole.id);

      const newCrmRoleConfig = {
        ...currentConfig,
        [parent_id]: { ...currentConfig[parent_id], items: childrenIds }
      };
      response.forEach(crmRole => {
        newCrmRoleConfig[crmRole.id] = {
          ...newCrmRoleConfig[crmRole.id], // Lưu lại giá trị cũ, chỉ ghi đè giá trị mới.
          ...crmRole
        };
      });

      if (pushToStore) {
        pushCrmRoleConfigToStore(newCrmRoleConfig);
      }

      // Api trả về empty tức là không có children -> đóng treeItem bằng cách xóa
      // code khỏi danh sách `expandedCodes`.
      if (response.length === 0) {
        onRevemoveExpand(data.code);
      }

      return newCrmRoleConfig;
    } else {
      if (response?.message === not_found) {
        const newCrmRoleConfig = {
          ...currentConfig,
          [parent_id]: { ...currentConfig[parent_id], items: [] }
        };

        if (pushToStore) {
          pushCrmRoleConfigToStore(newCrmRoleConfig);
        }
        onRevemoveExpand(data.code);
      } else {
        onRevemoveExpand(data.code);
        toast.error(response?.message || resources.generalError);
        return currentConfig;
      }
    }
  };

  const onChangeStatus = () => {
    dispatch(
      crmRoleAction.changeStatusCrmRole.request({
        id: data.id,
        is_active: !data.is_active
      })
    );
  };

  const onClickAddChild = () => {
    dispatch(crmRoleAction.toggleModalAddChild({ open: true, data }));
  };

  const onClickUpdate = () => {
    dispatch(crmRoleAction.toggleModalUpdate({ open: true, data }));
  };

  const onClickDelete = () => {
    dispatch(crmRoleAction.toggleModalDelete({ open: true, data }));
  };

  const onClickAddGroup = () => {
    dispatch(crmRoleAction.toggleModalAddGroup({ open: true, data }));
  };

  return (
    <>
      {data?.code !== FAKE_CRM_ROLE_CODE && (
        <CustomTreeItem
          nodeId={data.code}
          disabled={loading}
          label={
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <div>
                {data.code} - {data.name}
              </div>

              <TreeItemAction
                actions={[
                  {
                    name: 'Thêm nhóm',
                    onClick: onClickAddGroup
                  },
                  {
                    name: 'Thêm thành viên',
                    onClick: onClickAddChild
                  },
                  {
                    name: data.is_active ? 'Ẩn' : 'Hiện',
                    onClick: onChangeStatus
                  },
                  {
                    name: 'Sửa',
                    onClick: onClickUpdate
                  },
                  {
                    name: 'Xóa',
                    onClick: onClickDelete
                  }
                ]}
              />

              {loading && <CircularProgress size={15} />}
            </Stack>
          }
        >
          {items?.map(i => (
            <CrmRoleItem
              key={i.code}
              data={i}
              new_expanded_code={new_expanded_code}
              onRevemoveExpand={onRevemoveExpand}
              expandedCodes={expandedCodes}
              filterParams={filterParams}
            />
          ))}
        </CustomTreeItem>
      )}
    </>
  );
};

export default CrmRoleItem;

export { CrmRoleItem, FAKE_CRM_ROLE_CODE };
