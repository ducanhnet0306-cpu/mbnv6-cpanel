import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import { useIsMobile } from 'hooks';
import { useDispatch, useSelector } from 'react-redux';
import { menuAction, menuRoleAction, roleAction } from 'redux/actions';
import { BackdropLoading, CustomTreeItem } from 'components/common';
import { LoadingButton, TreeView } from '@mui/lab';
import AddIcon from '@mui/icons-material/Add';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import styled from 'styled-components';

const defaultSize = 'small';
const defaultSx = { width: 250 };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

const ButtonWrapper = styled(LoadingButton)`
  font-size: 14px;
  color: white;
  padding: 5px 7px;
  border-radius: 8px;
  cursor: pointer;
  text-transform: capitalize;
  box-shadow: 5px 5px 20px rgb(0 0 0 / 10%);
  background-color: #1976d2;
  &:hover {
    background-color: #0a5999;
  }
`;

const MenuRole = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const roleState = useSelector(state => state.role);
  const { getMenu: listMenus } = useSelector(state => state.menu);
  const {
    statusUsingMenu,
    loading,
    updateStatus: { loading: isUpdate, message: messageUpdate }
  } = useSelector(state => state.menuRole);

  const {
    results: { items }
  } = roleState;

  const [typeRole, setTypeRole] = useState('');
  const [expanded, setExpanded] = useState([]);
  const [selected, setSelected] = useState([]);
  const [hasStatusMenus, setHasStatusMenus] = useState([]);
  const [isCheckAll, setIsCheckAll] = useState(false);
  const [updateIds, setUpdateIds] = useState([]);
  const [isDisable, setIsDisable] = useState(true);
  const [currentRoleId, setCurrentRoleId] = useState();

  useEffect(() => {
    return () => dispatch(menuRoleAction.cleanMessage());
  }, []);

  useEffect(() => {
    dispatch(menuAction.getMenu.request());
  }, []);

  useEffect(() => {
    dispatch(
      roleAction.getRoles.request({
        keyword: '',
        offset: 0,
        limit: 1000,
        noPaging: true
      })
    );
  }, []);

  useEffect(() => {
    if (items) {
      setTypeRole(items[0]?.id);
      setCurrentRoleId(items[0]?.id);
    }
  }, [items]);

  useEffect(() => {
    if (items[0]?.id) {
      getStatusIdsByTypeRole(items[0]?.id);
    }
  }, [items[0]?.id]);

  useEffect(() => {
    setHasStatusMenus(statusMenusFormApi(listMenus, statusUsingMenu));
  }, [listMenus, statusUsingMenu]);

  const statusMenusFormApi = (array, arrayStatus) => {
    const newArray = array?.map(menu => {
      const hadChecked = arrayStatus?.includes(menu.id);

      if (menu?.subMenu) {
        const subNewMenu = statusMenusFormApi(menu?.subMenu, arrayStatus);

        return {
          ...menu,
          subMenu: subNewMenu,
          is_checked: subNewMenu?.every(i => (i?.is_checked ? true : false))
        };
      }

      return {
        ...menu,
        is_checked: hadChecked ? true : false
      };
    });

    return newArray;
  };

  useEffect(() => {
    setUpdateIds(getHasCheckIds(hasStatusMenus, []));
  }, [hasStatusMenus]);

  useEffect(() => {
    if (messageUpdate?.content) {
      const { type, content } = messageUpdate;
      const onClose = () => dispatch(menuRoleAction.cleanMessageUpdate());
      toast(content, { type, onClose });
      if (messageUpdate.type === MSG_TYPES.SUCCESS) {
        getStatusIdsByTypeRole(currentRoleId);
        revertDefaultHandel();
      }
    }
  }, [messageUpdate]);

  const getHasCheckIds = (array, ids) => {
    array.map(menu => {
      const checkedMenu = menu?.is_checked;
      const menuId = ids.includes(menu?.id);
      const parentId = ids.includes(menu?.parent_id);
      if (menu?.subMenu) {
        return getHasCheckIds(menu?.subMenu, ids);
      }
      if (checkedMenu) {
        if (!menuId) {
          ids.push(menu?.id);
        }
        if (menu?.parent_id && !parentId) {
          ids.push(menu?.parent_id);
        }
      }
    });
    return ids;
  };

  const handleChangeTypeRole = (e, value) => {
    setTypeRole(e.target.value);
    setCurrentRoleId(e.target.value);
    getStatusIdsByTypeRole(e.target.value);
    revertDefaultHandel();
  };

  const getStatusIdsByTypeRole = id => {
    const params = {
      id
    };
    dispatch(menuRoleAction.getStatusUsingMenuByRole.request(params));
  };

  const handleToggle = (event, nodeIds) => {
    setExpanded(nodeIds);
  };

  const handleSelect = (event, nodeIds) => {
    setSelected(nodeIds);
  };

  const handleHasCheck = (e, value) => {
    const idChecked = e.target.name;
    setIsDisable(false);
    const menus = getHasCheckMenus(hasStatusMenus, +idChecked, value);
    setHasStatusMenus(menus);
  };

  const getHasCheckSubMenus = (array, value) => {
    const result = array?.map(sub => {
      if (sub?.subMenu) {
        const resultMenu = getHasCheckSubMenus(sub?.subMenu, value);
        return {
          ...sub,
          subMenu: resultMenu,
          is_checked: resultMenu?.every(item => item?.is_checked)
        };
      }
      return {
        ...sub,
        is_checked: value
      };
    });

    return result;
  };

  const getHasCheckMenus = (array, id, value) => {
    const newArray = array?.map(menu => {
      if (menu?.id === id) {
        if (menu?.subMenu) {
          return {
            ...menu,
            subMenu: getHasCheckSubMenus(menu?.subMenu, value),
            is_checked: value
          };
        }
        return {
          ...menu,
          is_checked: value
        };
      } else {
        if (menu?.subMenu) {
          const newSub = getHasCheckMenus(menu?.subMenu, id, value);
          return {
            ...menu,
            subMenu: newSub,
            is_checked: newSub.every(i => i?.is_checked)
          };
        }
        return {
          ...menu,
          is_checked: menu?.is_checked
        };
      }
    });

    return newArray;
  };

  const handleChangeCheckAll = (e, value) => {
    setIsDisable(false);
    setIsCheckAll(value);
    {
      !value
        ? setHasStatusMenus(statusMenusFormApi(listMenus, statusUsingMenu))
        : actionCheckedAll();
    }
  };

  const actionCheckedAll = () => {
    const menus = setAllStatusHasCheck(listMenus);
    setHasStatusMenus(menus);
  };

  const setAllStatusHasCheck = array => {
    const newArray = array?.map(menu => {
      if (menu?.subMenu) {
        const subNewMenu = setAllStatusHasCheck(menu?.subMenu);

        return {
          ...menu,
          subMenu: subNewMenu,
          is_checked: subNewMenu.every(i => (i?.is_checked ? true : false))
        };
      }

      return {
        ...menu,
        is_checked: true
      };
    });

    return newArray;
  };

  const handelUpdateStatus = () => {
    const params = {
      menu_ids: updateIds,
      role_id: currentRoleId
    };
    dispatch(menuRoleAction.updateStatusUsingMenuByRole.request(params));
  };

  const revertDefaultHandel = () => {
    setIsCheckAll(false);
    setIsDisable(true);
  };
  const renderFilterItem = useMemo(() => {
    return (
      <>
        <Box fullWidth style={{ marginTop: 12, overflow: 'visible' }}>
          <Stack
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction={!isMobile ? 'row' : 'column'}
            alignItems={'center'}
            jus
          >
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <InputLabel id="type_role">Vai trò</InputLabel>
              <Select
                displayEmpty
                value={typeRole}
                labelId="type_role"
                label="Vai trò"
                onChange={handleChangeTypeRole}
                size={defaultSize}
              >
                {items.map(item => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <ButtonWrapper
              loading={isUpdate}
              disabled={isDisable}
              onClick={handelUpdateStatus}
            >
              Áp dụng
            </ButtonWrapper>
          </Stack>
        </Box>
      </>
    );
  }, [
    typeRole,
    isMobile,
    items,
    updateIds,
    isDisable,
    isUpdate,
    currentRoleId
  ]);

  const ItemMenuOfTree = ({ item, index }) => {
    const labelItem = item?.name ? `${item?.name} ` : '';
    const urlItem = item?.url ? `${item?.url}` : '';
    return (
      <>
        <CustomTreeItem
          key={index}
          nodeId={`${item?.id}`}
          label={
            <Stack
              direction="row"
              pacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems={'center'}
            >
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={handleHasCheck}
                      name={`${item?.id}`}
                      checked={item?.is_checked}
                    />
                  }
                  label=""
                />
              </FormGroup>
              <Typography variant="subtitle1">{labelItem}</Typography>
              {!item?.subMenu && (
                <Typography
                  variant="subtitle1"
                  paddingLeft={1}
                  paddingRight={1}
                >
                  -
                </Typography>
              )}
              <Typography variant="subtitle1">{urlItem}</Typography>
            </Stack>
          }
        >
          {item?.subMenu && (
            <>
              {item?.subMenu.map((i, index) => (
                <ItemMenuOfTree item={i} key={index} />
              ))}
            </>
          )}
        </CustomTreeItem>
      </>
    );
  };

  const renderListTreeViewOfMenu = useMemo(() => {
    return (
      <Box fullWidth>
        <Stack>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isCheckAll}
                  onChange={handleChangeCheckAll}
                />
              }
              label="Chọn tất cả"
            />
          </FormGroup>
        </Stack>
        <TreeView
          defaultCollapseIcon={<HorizontalRuleIcon />}
          defaultExpandIcon={<AddIcon />}
          expanded={expanded}
          selected={selected}
          onNodeToggle={handleToggle}
          onNodeSelect={handleSelect}
          multiSelect
        >
          {hasStatusMenus.map((item, index) => (
            <ItemMenuOfTree item={item} key={index} />
          ))}
        </TreeView>
      </Box>
    );
  }, [hasStatusMenus, expanded, selected, statusUsingMenu, isCheckAll]);

  return (
    <>
      <Head>
        <title>Mục lục theo vai trò</title>
      </Head>
      <>
        <Page
          BreadcrumbRender={
            <BreadCrumb options={[{ label: 'Mục lục theo vai trò' }]} />
          }
        >
          <BackdropLoading loading={loading} />
          {renderFilterItem}
          {renderListTreeViewOfMenu}
        </Page>
      </>
    </>
  );
};

export default MenuRole;
