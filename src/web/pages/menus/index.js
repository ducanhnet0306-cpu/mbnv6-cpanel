import { LoadingButton } from '@mui/lab';
import {
  Breadcrumbs,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import {
  Confirmation,
  DataTable,
  RenderDate,
  Title,
  RenderMuiIcon,
  RenderIsActive
} from 'components/common';
import { MainContent } from 'components/layout/common';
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

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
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
    router.push(
      { pathname: router.pathname + '/add', hash: stringify({ parent_id }) },
      undefined,
      { shallow: true }
    );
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

  const pageChangeHandler = (e, page) => {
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
      { Header: 'STT', accessor: 'index', width: 50 },
      { accessor: 'id', Header: 'ID' },
      { Header: 'Tên', accessor: 'name' },
      { Header: 'Icon', accessor: 'icon_url', Cell: RenderMuiIcon },
      { Header: 'Url', accessor: 'url' },
      { Header: 'Sắp xếp', accessor: 'sort', width: 50 },
      {
        Header: 'Hiển thị',
        accessor: 'publish',
        Cell: RenderIsActive,
        width: 70
      },
      { Header: 'Ngày tạo', accessor: 'created', Cell: RenderDate },
      {
        id: 'commands',
        Header: '',
        Cell: cell => {
          const { id, name, publish } = cell.row.original;
          return (
            <Stack spacing={1} direction="row">
              <Button
                color="success"
                variant="outlined"
                onClick={() => {
                  setCurrentParents(prev => [...prev, { id, name }]);
                  onGetChildren(id);
                }}
              >
                Cấp con
              </Button>

              <Button
                color="warning"
                variant="outlined"
                onClick={() => onChangeStatus(id, !publish)}
              >
                {publish ? 'Ẩn' : 'Hiển thị'}
              </Button>

              <Button
                color="info"
                variant="outlined"
                onClick={() =>
                  router.push(
                    {
                      pathname: router.pathname + '/edit',
                      hash: stringify({ id })
                    },
                    null,
                    { shallow: true }
                  )
                }
              >
                Sửa
              </Button>

              <Button
                color="error"
                variant="outlined"
                onClick={() => onDelete(id)}
              >
                Xóa
              </Button>
            </Stack>
          );
        }
      }
    ],
    []
  );

  const onSelectBreadCrumbItem = id => {
    // Duyệt từ đầu danh sách parent, thêm parent vào danh sách,
    // nếu gặp đúng item được chọn thì break.
    const newParents = [];
    for (const parent of currentParents) {
      newParents.push(parent);
      if (parent.id === id) {
        break;
      }
    }
    setCurrentParents(newParents);

    // Filter data.
    pushRouteAndGetData({ ...getValues(), parent_id: id }, 1);
  };

  return (
    <>
      <Head>
        <title>{`${resources.menu.pageTitle} | ${resources.menu.listPageTitle}`}</title>
      </Head>

      <MainContent>
        <Title name={resources.menu.listPageTitle} />

        <Breadcrumbs separator="›" aria-label="breadcrumb">
          {currentParents.map(parent => (
            <Chip
              key={parent.id}
              label={parent.name}
              onClick={() => onSelectBreadCrumbItem(parent.id)}
            />
          ))}
        </Breadcrumbs>

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="status_label">Trạng thái</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select {...field} labelId="status_label" label="Trạng thái">
                    {statuses.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" mt={3}>
            <LoadingButton type="submit" variant="outlined" loading={loading}>
              Hiển thị
            </LoadingButton>

            <Button variant="outlined" onClick={onAdd}>
              Thêm mới
            </Button>

            <Button variant="outlined" onClick={onApply}>
              Áp dụng
            </Button>
          </Stack>
        </form>

        <DataTable
          stickyHeader
          columns={columns}
          items={menus}
          limit={defaultLimit}
          loading={loading}
          mode="normal"
          page={curPage}
          pageCount={pageCount}
          onChange={pageChangeHandler}
        />

        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa mục lục chứ?"
          open={openConfirmDelete}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </MainContent>
    </>
  );
};

export default Menus;
