import { TreeView } from '@mui/lab';
import { Checkbox, FormControlLabel, Stack } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction } from 'redux/actions';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { toast } from 'react-toastify';
import { crmRoleService } from 'services';
import { resources } from 'resources';
import {
  AddCrmRoleMember,
  AddCrmRole,
  CrmRoleItem,
  FAKE_CRM_ROLE_CODE,
  UpdateCrmRole
} from 'components/crm-roles';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const BC_data = [{ label: 'Quản lý' }, { label: 'Quản lý nhóm' }];

const crmRoleStatus = { all: 2, show: 1, hidden: 0 };

const crmRolesStatuses = [
  { label: 'Tất cả', value: crmRoleStatus.all },
  { label: 'Hiện', value: crmRoleStatus.show },
  { label: 'Ẩn', value: crmRoleStatus.hidden }
];

const isNode = {
  true: 1,
  false: 0
};

const defaultValues = {
  is_active: crmRoleStatus.all,
  parent_id: 0,
  is_node: isNode.false
};

const CRMRoles = () => {
  const dispatch = useDispatch();

  const {
    crmRoleConfig,
    modalState,
    updateCrmRole,
    addCrmRole,
    deleteCrmRole,
    changeStatusCrmRole
  } = useSelector(s => s.crmRole);

  const { getValues, handleSubmit, setValue, watch } = useForm({
    defaultValues
  });

  const [crmRoles, setCrmRoles] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [expandeds, setExpandeds] = useState([]);
  const [newExpanded, setNewExpanded] = useState(null);

  const [openAdd, setOpenAdd] = useState(false);

  // Clear state.
  useEffect(() => {
    return () => {
      dispatch(crmRoleAction.resetState());
    };
  }, []);

  // Load danh sách crm_roles cấp 1.
  useEffect(() => {
    if (crmRoleConfig['0']) {
      const crmRoles = crmRoleConfig['0'].items?.map(i => ({
        ...crmRoleConfig[i]
      }));
      setCrmRoles(crmRoles);
    }
  }, [crmRoleConfig]);

  useEffect(() => {
    const { type, content } = deleteCrmRole.message;
    if (content) {
      toast(content, { type });
    }
  }, [deleteCrmRole]);

  useEffect(() => {
    const { type, content } = changeStatusCrmRole.message;
    if (content) {
      toast(content, { type });
    }
  }, [changeStatusCrmRole]);

  useEffect(() => {
    const { type, content } = updateCrmRole.message;
    if (content) {
      toast(content, { type });
    }
  }, [updateCrmRole]);

  const resetTreeview = () => {
    setCrmRoles([]);
    setExpandeds([]);
    setNewExpanded(null);
    dispatch(crmRoleAction.resetState());
  };

  const onGetCrmRolesListing = async data => {
    setSearchLoading(true);
    resetTreeview();

    if (data.is_active === crmRoleStatus.all) {
      data.is_active = null;
    }

    const { response, success } = await crmRoleService.getCrmRolesListing(data);
    setSearchLoading(false);

    if (success) {
      const crmRoles = {
        0: { id: 0, parent_id: 0, name: '', items: response.map(i => i.id) }
      };
      response.forEach(i => {
        crmRoles[i.id] = { ...i };
      });
      dispatch(crmRoleAction.pushCrmRoleConfig(crmRoles));
    } else {
      toast.error(response?.message || resources.generalError);
    }
  };

  const onNodeToggle = (e, codes) => {
    const newExpanded = codes.filter(code => !expandeds.includes(code));
    setNewExpanded(newExpanded[0]);
    setExpandeds(codes.filter(i => i.code != FAKE_CRM_ROLE_CODE));
  };

  const onCloseConfirmDelete = () => {
    dispatch(crmRoleAction.toggleModalDelete({ open: false }));
  };

  const onConfirmDelete = () => {
    dispatch(
      crmRoleAction.deleteCrmRole.request({
        id: modalState.selectedCrmRole.id
      })
    );
    onCloseConfirmDelete();
  };

  const onRevemoveExpand = codes => {
    if (Array.isArray(codes)) {
      setExpandeds(expandeds.filter(i => !codes.includes(i)));
    } else {
      setExpandeds(expandeds.filter(i => i != codes));
    }
  };

  const loading =
    searchLoading ||
    addCrmRole.loading ||
    updateCrmRole.loading ||
    deleteCrmRole.loading ||
    changeStatusCrmRole.loading;

  const { is_active } = watch();

  return (
    <>
      <Head>
        <title>Quản lý | Quản lý nhóm</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ mb: '10px' }}
          onClick={() => setOpenAdd(true)}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onGetCrmRolesListing)}>
            <Stack direction="row" gap={2} flexWrap="wrap">
              <SelectFilter
                label="Trạng thái"
                value={watch('is_active')}
                onChange={v => setValue('is_active', v)}
                dataSource={crmRolesStatuses}
                sx={defaultSx}
                size={defaultSize}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={watch('is_node') === isNode.true}
                    onChange={e =>
                      setValue(
                        'is_node',
                        e.target.checked ? isNode.true : isNode.false
                      )
                    }
                  />
                }
                label="Cấp con nhỏ nhất"
              />

              <CustomButton
                type="submit"
                theme="buttonSearchSm"
                content="Tìm kiếm"
              />
            </Stack>
          </form>

          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, overflow: 'visible' }}
          >
            <div>expandeds:{JSON.stringify(expandeds)}</div>
            <br />

            <TreeView
              defaultCollapseIcon={<ExpandMoreIcon />}
              defaultExpandIcon={<ChevronRightIcon />}
              expanded={expandeds}
              onNodeToggle={onNodeToggle}
            >
              {crmRoles?.map(crmRole => (
                <CrmRoleItem
                  key={crmRole.id}
                  data={crmRole}
                  new_expanded_code={newExpanded}
                  expandedCodes={expandeds}
                  onRevemoveExpand={onRevemoveExpand}
                  filterParams={{
                    ...getValues(),
                    is_active:
                      is_active === crmRoleStatus.all ? null : is_active
                  }}
                />
              ))}
            </TreeView>
          </Box>
        </Box>

        <AddCrmRole open={openAdd} onClose={() => setOpenAdd(false)} />

        <AddCrmRoleMember />

        <UpdateCrmRole />

        <Confirmation
          open={modalState.openDelete}
          onCancel={onCloseConfirmDelete}
          onConfirm={onConfirmDelete}
          content={`Xác nhận xóa nhóm ${modalState.selectedCrmRole?.name}?`}
        />
      </Page>
    </>
  );
};

export default CRMRoles;
