import {
  Select,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Stack,
  MenuItem
} from '@mui/material';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { filterCategoryAction, categoryAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import DataTable, {
  RenderDate,
  RenderIsActive
} from 'components/common/data-table';
import { Confirmation, UpdateConfirmation } from 'components/common';
import { parse, stringify } from 'query-string';

const defaultSx = { width: 250 };

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const formDefaultValues = {
  categories_1: '',
  categories_2: '',
  categories_3: '',
  status: 1
};

const FilterConfig = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getFilterCategories: {
      filterCategories,
      loading,
      message: getFilterCategoriesMessage
    },
    deleteFilterCategory: { message: deleteFilterCategoryMessage },
    updateFilterCategory: { message: updateFilterCategoryMessage },
    createFilterCategory: { message: createFilterCategoryMessage }
  } = useSelector(state => state.filterCategory);

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openConfirmUpdate, setOpenConfirmUpdate] = useState(false);
  const [id, setId] = useState(null);
  const [categoryId, setCategoryId] = useState(null);
  const [status, setStatus] = useState(1);
  const [items, setItems] = useState({
    id: 0,
    name: '',
    field_name: '',
    is_web: '',
    is_app: '',
    sort: 0
  });
  const [isResetCategories_1, setIsResetCategories_1] = useState(null);
  const [isResetCategories_2, setIsResetCategories_2] = useState(null);
  const [categories_1, setCategories_1] = useState([]);
  const [categories_2, setCategories_2] = useState([]);
  const [categories_3, setCategories_3] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);

  const { control, handleSubmit, getValues, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    dispatch(categoryAction.getCategoryConfig.request());
  }, []);

  // Delete message.
  useEffect(() => {
    if (deleteFilterCategoryMessage.content) {
      const { content, type } = deleteFilterCategoryMessage;
      const onClose = () =>
        dispatch(filterCategoryAction.clearDeleteFilterCategoryMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        dispatch(
          filterCategoryAction.getFilterCategories.request({
            category_id: categoryId,
            status
          })
        );
      }
    }
  }, [deleteFilterCategoryMessage]);

  // Get Filter Categories message.
  useEffect(() => {
    if (getFilterCategoriesMessage.content) {
      const { content, type } = getFilterCategoriesMessage;
      const onClose = () =>
        dispatch(filterCategoryAction.clearGetFilterCategoriesMessage());
      toast(content, { type, onClose });
    }
  }, [getFilterCategoriesMessage]);

  // Updated message.
  useEffect(() => {
    if (updateFilterCategoryMessage.content) {
      const { content, type } = updateFilterCategoryMessage;
      const onClose = () =>
        dispatch(filterCategoryAction.clearUpdateFilterCategoryMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        dispatch(
          filterCategoryAction.getFilterCategories.request({
            category_id: categoryId,
            status
          })
        );
      }
    }
  }, [updateFilterCategoryMessage]);

  // Create message.
  useEffect(() => {
    if (createFilterCategoryMessage.content) {
      const { content, type } = createFilterCategoryMessage;
      const onClose = () =>
        dispatch(filterCategoryAction.clearCreateFilterCategoryMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        dispatch(
          filterCategoryAction.getFilterCategories.request({
            category_id: categoryId,
            status
          })
        );
      }
    }
  }, [createFilterCategoryMessage]);

  const onDelete = useCallback(id => {
    setOpenConfirmDelete(true);
    setId(id);
  });

  const onUpdate = useCallback(data => {
    setOpenConfirmUpdate(true);
    setItems(data);
  });

  const onCreate = useCallback(current_filter_id => {
    dispatch(
      filterCategoryAction.createFilterCategory.request({
        filter_id: current_filter_id,
        category_id: categoryId
      })
    );
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(filterCategoryAction.deleteFilterCategory.request({ id }));
  };
  const onConfirmUpdate = data => {
    setOpenConfirmUpdate(false);
    dispatch(filterCategoryAction.updateFilterCategory.request(data));
  };

  const onCancel = () => {
    setOpenConfirmDelete(false);
    setOpenConfirmUpdate(false);
    setId(null);
  };

  const onSubmit = data => {
    let category_id = 0;
    if (data.categories_3) {
      category_id = data.categories_3;
    } else if (data.categories_2) {
      category_id = data.categories_2;
    } else {
      category_id = data.categories_1;
    }
    //   setData(data)
    router.push({ pathname: '/filters/config', hash: stringify(data) });
    setCategoryId(category_id);
    setStatus(data.status);
    dispatch(
      filterCategoryAction.getFilterCategories.request({
        status: data.status,
        category_id
      })
    );
  };

  useEffect(() => {
    if (isResetCategories_1) {
      setIsDisabled(true);
    }
    setValue('categories_2', '');
    setValue('categories_3', '');
  }, [isResetCategories_1]);

  useEffect(() => {
    if (isResetCategories_2) {
      setIsDisabled(false);
    }
    setValue('categories_3', '');
  }, [isResetCategories_2]);

  let value;
  const onChangeHandler_Category_1 = (e, field) => {
    const { value: categories } = e.target;
    if (categories > 0) {
      const categories_2 = getCategoryConfig[categories].childs || [];
      let categoriesItems_2 = [];
      categories_2.forEach(category => {
        categoriesItems_2.push(getCategoryConfig[category]);
      });
      setCategories_2(categoriesItems_2);
    }

    field.onChange(e);

    setValue('categories_1', e.target.value);
    value = getValues('categories_1');
    setIsResetCategories_1(value);
  };

  const onChangeHandler_Category_2 = (e, field) => {
    const { value: categories } = e.target;
    if (categories > 0) {
      const categories_3 = getCategoryConfig[categories].childs || [];
      let categoriesItems_3 = [];
      categories_3.forEach(category => {
        categoriesItems_3.push(getCategoryConfig[category]);
      });
      setCategories_3(categoriesItems_3);
    }

    field.onChange(e);

    setValue('categories_2', e.target.value);
    value = getValues('categories_2');
    setIsResetCategories_2(e.target.value);
  };

  useEffect(() => {
    if (getCategoryConfig) {
      if (getCategoryConfig[0]) {
        let data = [];
        if (location.hash) {
          data = parse(location.hash, { parseNumbers: true });
          let category_id = 0;
          if (data.categories_3) {
            category_id = data.categories_3;
          } else if (data.categories_2) {
            category_id = data.categories_2;
          } else {
            category_id = data.categories_1;
          }
          dispatch(
            filterCategoryAction.getFilterCategories.request({
              category_id,
              status: data.status
            })
          );
          setCategoryId(category_id);
          setStatus(data.status);
        }
        // Lấy danh sách chuyên mục cấp 1.
        const categoriesItems_1 = [];
        getCategoryConfig[0].childs.forEach(item => {
          categoriesItems_1.push(getCategoryConfig[item]);
        });

        let categoriesItems = categoriesItems_1.filter(
          item => item != undefined
        );

        setCategories_1(categoriesItems);
        const defaultCategories = getCategoryConfig[0].childs[0];
        setValue(
          'categories_1',
          location.hash ? data.categories_1 : defaultCategories
        );

        // Lấy danh sách chuyên mục cấp 2.
        const categoryItems_2 = [];
        let defaultCategory_2 = '';
        const categories_2 =
          getCategoryConfig[
            location.hash ? data.categories_1 : defaultCategories
          ]?.childs || [];

        categories_2.forEach(category => {
          categoryItems_2.push(getCategoryConfig[category]);
        });

        defaultCategory_2 = categories_2[0];
        setCategories_2(categoryItems_2);
        setValue(
          'categories_2',
          location.hash ? data.categories_2 : defaultCategory_2
        );

        // Lấy danh sách chuyên mục cấp 3.
        const categoryItems_3 = [];
        let defaultCategories_3 = '';
        const categories_3 =
          getCategoryConfig[
            location.hash ? data.categories_2 : defaultCategory_2
          ]?.childs || [];
        categories_3.forEach(category => {
          categoryItems_3.push(getCategoryConfig[category]);
        });

        defaultCategories_3 = categories_3[0];
        setCategories_3(categoryItems_3);
        setValue(
          'categories_3',
          location.hash ? data.categories_3 : defaultCategories_3
        );

        // Status.
        setValue('status', location.hash ? data.status : 1);
      }
    }
  }, [getCategoryConfig]);

  const columns = useMemo(
    () => (router, onDelete, onUpdate, onCreate) =>
      [
        { Header: '#', accessor: 'index', width: 70 },
        { accessor: 'name', Header: 'Tên bộ lọc', width: 200 },
        { Header: 'Web', accessor: 'is_web', width: 150, Cell: RenderIsActive },
        { Header: 'App', accessor: 'is_app', width: 150, Cell: RenderIsActive },
        { Header: 'Sắp xếp', accessor: 'sort', width: 100 },
        { Header: 'Người sửa', accessor: 'updated_by', width: 100 },
        {
          Header: 'Ngày cập nhật',
          accessor: 'updated',
          Cell: RenderDate,
          width: 200
        },
        {
          id: 'commands',
          Header: '',
          Cell: cell => {
            const {
              id,
              is_web,
              is_app,
              name,
              field_name,
              sort,
              current_filter_id
            } = cell.row.original;
            const data = { id, is_web, is_app, name, field_name, sort };
            return (
              <Stack spacing={2} direction="row">
                <Button
                  color="warning"
                  variant="outlined"
                  onClick={() => onUpdate(data)}
                >
                  Sửa
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => onCreate(current_filter_id)}
                  disabled={id ? true : false}
                >
                  Sử dụng
                </Button>
                <Button
                  color="error"
                  variant="outlined"
                  onClick={() => onDelete(id)}
                  disabled={id ? false : true}
                >
                  Xoá
                </Button>
              </Stack>
            );
          }
        }
      ],
    []
  );

  return (
    <>
      <MainContent>
        <h1>Thiết lập bộ lọc</h1>
        <br />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="row" spacing={2}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="categories_1">Chuyên mục cấp 1</InputLabel>
              <Controller
                name="categories_1"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={e => onChangeHandler_Category_1(e, field)}
                    labelId="categories_1"
                    label="Chuyên mục cấp 1"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                  >
                    {categories_1.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="categories_2">Chuyên mục cấp 2</InputLabel>
              <Controller
                name="categories_2"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={e => onChangeHandler_Category_2(e, field)}
                    labelId="categories_2"
                    label="Chuyên mục cấp 2"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                  >
                    {categories_2.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="categories_3">Chuyên mục cấp 3</InputLabel>
              <Controller
                name="categories_3"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    value={value}
                    id={name}
                    inputRef={ref}
                    onBlur={onBlur}
                    onChange={onChange}
                    labelId="categories_3"
                    label="Chuyên mục cấp 3"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                    disabled={isDisabled}
                  >
                    {categories_3.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  {...field}
                  defaultValue={true}
                  sx={defaultSx}
                  label="Trạng thái sử dụng"
                >
                  <MenuItem value="1">Sử dụng</MenuItem>
                  <MenuItem value="2">Chưa sử dụng</MenuItem>
                </TextField>
              )}
            />
            <Button
              sx={defaultSx}
              type="submit"
              color="warning"
              variant="contained"
            >
              Hiển thị
            </Button>
          </Stack>
        </form>

        <DataTable
          stickyHeader
          columns={columns(router, onDelete, onUpdate, onCreate)}
          items={filterCategories}
          loading={loading}
          mode="none"
        />

        <br />

        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmDelete}
          data={id}
          onConfirm={onConfirmDelete}
          onCancel={onCancel}
        />

        <UpdateConfirmation
          title="Chỉnh sửa"
          open={openConfirmUpdate}
          data={items}
          onConfirm={onConfirmUpdate}
          onCancel={onCancel}
        />
      </MainContent>
    </>
  );
};

export default FilterConfig;
