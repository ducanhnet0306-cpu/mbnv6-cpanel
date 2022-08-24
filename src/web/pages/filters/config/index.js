import {
  Select,
  TextField,
  FormControl,
  InputLabel,
  Stack,
  MenuItem,
  useMediaQuery,
  Dialog
} from '@mui/material';
import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { filterCategoryAction, categoryAction } from 'redux/actions';
import { DeviceWidth, MSG_TYPES } from 'utils';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import { useRouter } from 'next/router';
import {
  BackdropLoading,
  Confirmation,
  SimpleTable,
  CustomButton
} from 'components/common';
import { parse, stringify } from 'query-string';
import { UpdateModal } from 'components/filters/config/update-modal';
import Head from 'next/head';
import { Close } from '@mui/icons-material';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 250 };
const BC_data = [{ label: 'Thiết lập bộ lọc' }];

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 7.5 + ITEM_PADDING_TOP,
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
    is_web: false,
    is_app: false,
    sort: 0
  });
  const [isResetCategories_1, setIsResetCategories_1] = useState(null);
  const [isResetCategories_2, setIsResetCategories_2] = useState(null);
  const [categories_1, setCategories_1] = useState([]);
  const [categories_2, setCategories_2] = useState([]);
  const [categories_3, setCategories_3] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);
  const [openFilterModal, setOpenFilterModal] = useState(false);

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);
  // Khi màn hình xoay ngang có height < DeviceWidth.Mobile thì isMobileHorizontal là true
  const isMobileHorizontal = useMediaQuery(
    `(max-height:${DeviceWidth.Mobile}px)`
  );

  const { control, handleSubmit, reset, getValues, setValue } = useForm({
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

  const onCreate = (current_filter_id, category_id) => {
    dispatch(
      filterCategoryAction.createFilterCategory.request({
        filter_id: current_filter_id,
        category_id
      })
    );
  };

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
    setIsResetCategories_1(getValues('categories_1'));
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
    setIsResetCategories_2(e.target.value);
  };

  useEffect(() => {
    if (getCategoryConfig && getCategoryConfig[0]) {
      let data = {};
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
      getCategoryConfig['0'].childs.forEach(item => {
        const categoryLevel1 = getCategoryConfig[item];
        if (categoryLevel1) {
          categoriesItems_1.push(categoryLevel1);
        }
      });

      setCategories_1(categoriesItems_1);
      let defaultCategoryLevel1 = categoriesItems_1[0]?.id || '';
      if (data.categories_1) {
        defaultCategoryLevel1 = data.categories_1;
      }
      setValue('categories_1', defaultCategoryLevel1);

      // Lấy danh sách chuyên mục cấp 2.
      if (getCategoryConfig[defaultCategoryLevel1]?.childs.length > 0) {
        const categoryItems_2 = [];
        const categories_2 = getCategoryConfig[defaultCategoryLevel1].childs;

        categories_2.forEach(category => {
          categoryItems_2.push(getCategoryConfig[category]);
        });

        // Mặc định không chọn lv2 nếu k có hash.
        let defaultCategory_2 = '';
        if (data.categories_2) {
          defaultCategory_2 = data.categories_2;
        }

        setCategories_2(categoryItems_2);
        setValue('categories_2', defaultCategory_2);

        // Lấy danh sách chuyên mục cấp 3.
        if (getCategoryConfig[defaultCategory_2]?.childs.length > 0) {
          const categoryItems_3 = [];
          const categories_3 = getCategoryConfig[defaultCategory_2].childs;
          categories_3.forEach(category => {
            categoryItems_3.push(getCategoryConfig[category]);
          });

          let defaultCategories_3 = '';
          if (data.categories_3) {
            defaultCategories_3 = data.categories_3;
          }

          setCategories_3(categoryItems_3);
          setValue('categories_3', defaultCategories_3);
        }
      }

      // Status.
      setValue('status', data.status || 1);
    }
  }, [getCategoryConfig]);

  const renderFunction = item => {
    const { id, is_web, is_app, name, field_name, sort, current_filter_id } =
      item;
    const data = { id, is_web, is_app, name, field_name, sort };
    return (
      <Stack spacing={defaultSpacing} direction="row" justifyContent="flex-end">
        {/* Đã sử dụng mới được sửa. */}
        {id > 0 && (
          <CustomButton content="Sửa" onClick={() => onUpdate(data)} />
        )}

        {/* Chưa sử dụng không hiển thị button Sử dụng */}
        {id === 0 && (
          <CustomButton
            content="Sử dụng"
            onClick={() => onCreate(current_filter_id, category_id)}
          />
        )}

        <CustomButton
          content="Xóa"
          onClick={() => onDelete(id)}
          disabled={id ? false : true}
        />
      </Stack>
    );
  };

  const columns = [
    { label: 'STT', id: 'index', minWidth: 70, align: 'center' },
    { label: 'Tên bộ lọc', id: 'name', minWidth: 150 },
    { label: 'Web', id: 'is_web', minWidth: 70, type: 'checkbox' },
    { label: 'App', id: 'is_app', minWidth: 70, type: 'checkbox' },
    { label: 'Sắp xếp', id: 'sort', minWidth: 100 },
    { label: 'Người sửa', id: 'updated_by', minWidth: 100 },
    { label: 'Ngày cập nhật', id: 'updated', type: 'datetime' },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => renderFunction(item)
    }
  ];

  const renderContent = () => {
    return (
      <>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={defaultSpacing}
          alignItems="center"
        >
          <FormControl size={defaultSize} sx={defaultSx}>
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
          <FormControl size={defaultSize} sx={defaultSx}>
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
          <FormControl size={defaultSize} sx={defaultSx}>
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
                  disabled={isDisabled}
                  MenuProps={MenuProps}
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
                label="Trạng thái sử dụng"
                size={defaultSize}
                sx={defaultSx}
              >
                <MenuItem value="1">Sử dụng</MenuItem>
                <MenuItem value="2">Chưa sử dụng</MenuItem>
              </TextField>
            )}
          />
        </Stack>
        <Stack
          direction="row"
          spacing={1}
          justifyContent="center"
          margin={isMobile ? 3 : 1.5}
        >
          <CustomButton
            content="Xóa bộ lọc"
            hidden={!isMobile}
            onClick={() => handleFilterModal(true)}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            hidden={!isMobile}
            onClick={() => {
              handleFilterModal(false);
            }}
          />
        </Stack>
      </>
    );
  };
  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();
    // set default for filters
    if (useDefault) {
      params = {
        ...formDefaultValues,
        categories_1: categories_1[0]?.id || ''
      };
      reset(params);
    }

    if (!useDefault) {
      onSubmit(params);
      setOpenFilterModal(false);
    }
  };

  return (
    <>
      <Head>
        <title>Thiết lập bộ lọc</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile ? (
              <Dialog open={openFilterModal} onClose={handleCloseModal}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  margin={3}
                >
                  <h2>Bộ lọc</h2>
                  <Close onClick={handleCloseModal} />
                </Stack>
                <br />
                {renderContent()}
              </Dialog>
            ) : (
              <>{renderContent()}</>
            )}
            <Stack direction="row" spacing={defaultSpacing}>
              {isMobile ? (
                <FormControl size={defaultSize} sx={defaultSx}>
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
              ) : null}
              <CustomButton
                content="Tìm kiếm"
                type="submit"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                hidden={!isMobile}
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </form>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ overflow: isMobileHorizontal ? 'visible' : 'hidden' }}
        >
          <SimpleTable columns={columns} rows={filterCategories} />

          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa chứ?"
            open={openConfirmDelete}
            data={id}
            onConfirm={onConfirmDelete}
            onCancel={onCancel}
          />

          <UpdateModal
            title="Chỉnh sửa"
            open={openConfirmUpdate}
            data={items}
            onConfirm={onConfirmUpdate}
            onCancel={onCancel}
          />
        </Box>
      </Page>
    </>
  );
};

export default FilterConfig;
