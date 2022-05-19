import {
  Select,
  Button,
  FormControl,
  InputLabel,
  Stack,
  MenuItem
} from '@mui/material';
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { categoryAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { Title } from 'components/common';

const defaultSx = { width: 250 };
const defaultSpacing = 3;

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

const AddCategoryBrand = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);

  const { message: modifyCategoryBrandMessage } = useSelector(
    state => state.category.modifyCategoryBrand
  );

  const [isResetCategories_1, setIsResetCategories_1] = useState(null);
  const [isResetCategories_2, setIsResetCategories_2] = useState(null);
  const [categories_1, setCategories_1] = useState([]);
  const [categories_2, setCategories_2] = useState([]);
  const [categories_3, setCategories_3] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);
  const [category_id, setCategory_id] = useState();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: {
      categories_1: '',
      categories_2: '',
      categories_3: ''
    },
    mode: 'onBlur'
  });

  const onBackToList = () => {
    router.back();
  };

  useEffect(() => {
    return () => dispatch(categoryAction.clearAllModifyCategoryBrand());
  }, []);

  useEffect(() => {
    if (modifyCategoryBrandMessage.content) {
      const { type, content } = modifyCategoryBrandMessage;
      toast(content, { type });

      if (modifyCategoryBrandMessage.type === MSG_TYPES.SUCCESS) {
        router.back();
      }
    }
  }, [modifyCategoryBrandMessage]);

  useEffect(() => {
    dispatch(categoryAction.getCategoryConfig.request());
  }, []);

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
      setCategory_id(categories);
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
      setCategory_id(categories);
    }

    field.onChange(e);

    setValue('categories_2', e.target.value);
    setIsResetCategories_2(e.target.value);
  };

  const onChangeHandler_Category_3 = (e, field) => {
    const { value: categories } = e.target;
    if (categories > 0) {
      setCategory_id(categories);
    }

    field.onChange(e);
  };

  useEffect(() => {
    if (getCategoryConfig && getCategoryConfig[0]) {
      let data = {};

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

      setCategory_id(defaultCategoryLevel1);

      setValue('categories_1', defaultCategoryLevel1);

      // Lấy danh sách chuyên mục cấp 2.
      if (getCategoryConfig[defaultCategoryLevel1]?.childs.length > 0) {
        const categoryItems_2 = [];
        const categories_2 = getCategoryConfig[defaultCategoryLevel1].childs;

        categories_2.forEach(category => {
          categoryItems_2.push(getCategoryConfig[category]);
        });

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
    }
  }, [getCategoryConfig]);

  const onSubmit = () => {
    dispatch(
      categoryAction.addCategoryBrand.request({ category_id: category_id })
    );
  };

  return (
    <MainContent>
      <Title name="Thêm mới chuyên mục sử dụng brands" />
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={defaultSpacing}>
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
                  value={field.value || ''}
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
                  value={field.value || ''}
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
              render={({ field }) => (
                <Select
                  value={field.value || ''}
                  inputRef={field.ref}
                  onChange={e => onChangeHandler_Category_3(e, field)}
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
        </Stack>
        <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
          <Button type="submit" variant="outlined">
            Thêm mới
          </Button>

          <Button variant="outlined" onClick={onBackToList}>
            Quay lại
          </Button>
        </Stack>
      </form>
    </MainContent>
  );
};

export default AddCategoryBrand;
