import { LoadingButton } from '@mui/lab';
import {
  Breadcrumbs,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import {
  Confirmation,
  RenderMuiIcon,
  SimpleTable,
  CustomButton,
  BackdropLoading
} from 'components/common';
import { Box, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { menuAction, userAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES } from 'utils';
import HomeIcon from '@mui/icons-material/Home';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultLimit = 20;
const defaultPage = 1;

const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Ẩn', value: 1 },
  { label: 'Hiện', value: 2 }
];

const rootItem = { id: 0, name: 'Mục lục' };

const formDefaultValues = {
  status: statuses[2].value,
  parent_id: 0
};

const Menus = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    menuConfig,
    getMenusByParent: {
      pageCount,
      menus,
      loading,
      total,
      message: getMenusByParentMessage
    },
    deleteMenu: deleteMenuMessage,
    changeStatus: changeStatusMessage,
    clearCache: clearCacheMessage
  } = useSelector(state => state.menu);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [currentParents, setCurrentParents] = useState([rootItem]);

  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const isMobile = useIsMobile();

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });

      if (data.parent_id > 0) {
        buildBreadcrumbsData(data.parent_id);
      }

      reset(data);
      setCurPage(data.offset / data.limit + 1);
      filterData(data);
    }
  }, []);

  // Clean reducer when unmount.
  useEffect(() => {
    return () => dispatch(menuAction.clearAllGetMenu());
  }, []);

  // Get data message.
  useEffect(() => {
    if (getMenusByParentMessage.content) {
      const { content, type } = getMenusByParentMessage;
      toast(content, { type });
    }
  }, [getMenusByParentMessage]);

  // Delete message.
  useEffect(() => {
    if (deleteMenuMessage.content) {
      const { content, type } = deleteMenuMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && menus.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetData(data, page);
      }
    }
  }, [deleteMenuMessage]);

  // Change status message.
  useEffect(() => {
    if (changeStatusMessage.content) {
      const { content, type } = changeStatusMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetData(data, curPage);
      }
    }
  }, [changeStatusMessage]);

  // Clear cache message.
  useEffect(() => {
    const { content, type } = clearCacheMessage;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      dispatch(userAction.logout.request());
    }
  }, [clearCacheMessage]);

  const buildBreadcrumbsData = id => {
    const menus = [];
    let menu = menuConfig[id];

    while (menu) {
      menus.unshift({ id: menu.id, name: menu.name });
      if (menu.parent_id > 0) {
        menu = menuConfig[menu.parent_id];
      } else {
        break;
      }
    }

    menus.unshift(rootItem);

    setCurrentParents(menus);
  };

  const filterData = data => {
    dispatch(
      menuAction.getMenusByParent.request({ ...data, id: data.parent_id })
    );
  };

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetData(data, defaultPage);
  };

  /** router.push có hash, sau đó dispatch lấy data. */
  const pushRouteAndGetData = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ hash: stringify(data) }, undefined, { shallow: true });
    filterData(data);
  };

  const onAdd = () => {
    const parent_id = currentParents[currentParents.length - 1]?.id || 0;
    router.push({
      pathname: router.pathname + '/add',
      hash: stringify({ parent_id })
    });
  };

  const onDelete = id => {
    setOpenConfirmDelete(true);
    setIdToDelete(id);
  };

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    setIdToDelete(null);
    dispatch(menuAction.deleteMenu.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmDelete(false);
    setIdToDelete(null);
  };

  const onChangeStatus = (id, publish) => {
    dispatch(menuAction.changeStatus.request({ id, publish }));
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetData(data, page);
  };

  const onGetChildren = id => {
    const data = { ...getValues(), parent_id: id };
    pushRouteAndGetData(data, 1);
  };

  const onApply = () => {
    dispatch(menuAction.clearCache.request());
  };

  const columns = useMemo(
    () => [
      { label: 'STT', id: 'index', minWidth: 50 },
      { label: 'Tên', id: 'name', minWidth: 50 },
      {
        label: 'Icon',
        id: 'icon_url',
        minWidth: 50,
        render: item => {
          return <RenderMuiIcon item={item.icon_url} />;
        }
      },
      { label: 'Url', id: 'url', minWidth: 70 },
      { label: 'Sắp xếp', id: 'sort', minWidth: 50 },
      {
        label: 'Hiển thị',
        id: 'publish',
        type: 'checkbox',
        minWidth: 70,
        align: 'center'
      },
      { label: 'Ngày tạo', id: 'created', type: 'datetime', minWidth: 150 },
      {
        id: 'commands',
        align: 'right',
        label: 'Thao tác',
        render: item => {
          const { id, name, publish } = item;
          return (
            <Stack spacing={1} direction="row" justifyContent="flex-end">
              <CustomButton
                content="Cấp con"
                onClick={() => {
                  setValue('parent_id', id);
                  setCurrentParents(prev => [...prev, { id, name }]);
                  onGetChildren(id);
                }}
              />

              <CustomButton
                content={publish ? 'Ẩn' : 'Hiển thị'}
                onClick={() => onChangeStatus(id, !publish)}
              />

              <CustomButton
                content="Sửa"
                onClick={() =>
                  router.push({
                    pathname: router.pathname + '/edit',
                    hash: stringify({ id })
                  })
                }
              />

              <CustomButton
                content="Xóa"
                color="error"
                variant="outlined"
                onClick={() => onDelete(id)}
              />
            </Stack>
          );
        }
      }
    ],
    []
  );

  const onSelectBreadCrumbItem = index => {
    const newParents = currentParents.slice(0, index + 1);
    setCurrentParents(newParents);

    const selectedParent = newParents[index];
    setValue('parent_id', selectedParent.id);

    // Filter data.
    pushRouteAndGetData({ ...getValues(), parent_id: selectedParent.id }, 1);
  };

  return (
    <>
      <Head>
        <title>{`${resources.menu.pageTitle} | ${resources.menu.listPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <>
        <Breadcrumbs separator="›" aria-label="breadcrumb">
          <Typography>
            <HomeIcon sx={{ mr: 0.5 }} fontSize="medium" />
          </Typography>
          {currentParents.map((parent, index) => (
            <Chip
              key={parent.id}
              label={parent.name}
              onClick={() => onSelectBreadCrumbItem(index)}
            />
          ))}
        </Breadcrumbs>

        <Page>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            size="small"
            sx={{ mb: '10px', mt: '10px' }}
            onClick={onAdd}
          />

          <Box fullWidth>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                spacing={defaultSpacing}
                alignItems="center"
              >
                <FormControl sx={defaultSx} size={defaultSize}>
                  <InputLabel id="status_label">Trạng thái</InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="status_label"
                        label="Trạng thái"
                      >
                        {statuses.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Stack spacing={defaultSpacing} direction="row">
                  <CustomButton
                    content="Tìm kiếm"
                    theme="buttonSearchSm"
                    type="submit"
                  />

                  <CustomButton content="Áp dụng" onClick={onApply} />
                </Stack>
              </Stack>
            </form>
          </Box>
        </Page>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={menus}
            page={curPage}
            count={pageCount}
            onPageChange={pageChangeHandler}
            total={total}
          />
        </Box>

        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa mục lục chứ?"
          open={openConfirmDelete}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </>
    </>
  );
};

export default Menus;
