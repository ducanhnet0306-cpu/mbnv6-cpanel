import * as yup from 'yup';
import { useEffect, useState } from 'react';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Radio,
  RadioGroup,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import {
  BackdropLoading,
  ComboBox,
  Confirmation,
  CustomButton,
  SelectFilter
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { categoryAction, seoAction, seoTagAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSx = { width: '100%', background: 'white' };

const SeoTagSchema = yup
  .object()
  .shape({
    category_id: yup
      .number()
      .typeError(resources.seoTag.seoTagCategoryIdIsRequired),
    keyword: yup.string().required(resources.seoTag.keywordIsRequired),
    name: yup.string().required(resources.seoTag.nameIsRequired)
  })
  .required();

const defaultValues = {
  category_id: '',
  subcategory_2: '',
  subcategory_3: '',
  subcategory_4: '',
  subcategory_id: '',
  keyword: '',
  name: '',
  filter: '',
  parent_id: ''
};

const SeoTag = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    getCategoryConfig: { getCategoryConfig: categoriesConfigs }
  } = useSelector(state => state.category);

  const { seoTag, modified, message, loading } = useSelector(
    state => state.seoTag
  );

  const {
    getSeoTags: { seoTags }
  } = useSelector(state => state.seo);

  const pageTitle = isAdd
    ? resources.seoTag.addPageTitle
    : resources.seoTag.updatePageTitle;

  const [isResetCategories_1, setIsResetCategories_1] = useState(null);
  const [isResetCategories_2, setIsResetCategories_2] = useState(null);
  const [isResetCategories_3, setIsResetCategories_3] = useState(null);
  const [categories_1, setCategories_1] = useState([]);
  const [categories_2, setCategories_2] = useState([]);
  const [categories_3, setCategories_3] = useState([]);
  const [categories_4, setCategories_4] = useState([]);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [checkTags, setCheckTags] = useState(false);
  const [checkCategories, setCheckCategories] = useState(false);
  const [level, setLevel] = useState(1);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(SeoTagSchema),
    mode: 'onBlur',
    defaultValues
  });

  useEffect(() => {
    if (!categoriesConfigs) {
      dispatch(categoryAction.getCategoryConfig.request());
    }
  }, []);

  useEffect(() => {
    if (!isAdd) {
      const { id } = parse(location.hash, { parseNumbers: true });
      getSeoTag(id);
    }
  }, []);

  useEffect(() => {
    if (watch('category_id')) {
      dispatch(
        seoAction.getSeoTags.request({ category_id: watch('category_id') })
      );
    }
  }, [watch('category_id')]);

  useEffect(() => {
    const data = getValues();
    if (!isAdd && seoTag) {
      reset({ ...defaultValues, ...seoTag });

      // Lấy chuyên mục cấp 2 khi Chỉnh sửa
      if (seoTag) {
        const lv2Cate = categoriesConfigs[seoTag.category_id]?.childs || [];
        const categoriesLv2 = [];
        lv2Cate.forEach(category => {
          categoriesLv2.push(categoriesConfigs[category]);
        });
        setCategories_2(categoriesLv2);
      }

      if (seoTag?.parent_id) {
        setCheckTags(true);
      } else {
        setCheckTags(false);
      }

      if (seoTag?.subcategory_id) {
        setCheckCategories(true);
      } else {
        setCheckTags(false);
      }
    }

    console.log('data: ', data);
  }, [seoTag]);

  useEffect(() => {
    if (!isAdd) {
      if (seoTag) {
        let i = seoTag.subcategory_id;
        const value = [];
        while (categoriesConfigs[i]) {
          const parent = categoriesConfigs[i]?.parent;
          i = parent;
          if (i === 0) break;
          value.push(i);
        }

        if (value.length == 4) {
        } else if (value.length == 3) {
          setValue('subcategory_2', value[1]);
          setValue('subcategory_3', value[0]);
          setValue('subcategory_4', seoTag.subcategory_id);
          getCategoriesLv3(watch('subcategory_2'));
          getCategoriesLv4(watch('subcategory_3'));

          setLevel(4);
        } else if (value.length == 2) {
          setValue('subcategory_2', value[0]);
          setValue('subcategory_3', seoTag.subcategory_id);
          getCategoriesLv3(watch('subcategory_2'));

          setLevel(3);
        } else if (value.length == 1) {
          setValue('subcategory_2', seoTag.subcategory_id);

          setLevel(2);
        } else if (value.length == 0) {
          setLevel(1);
        }
      }
    }
  }, [seoTag]);

  useEffect(() => {
    if (modified) {
      if (isAdd) {
        setOpenConfirm(true);
      } else if (seoTag) {
        getSeoTag(seoTag.id);
      }
    }
  }, [modified]);

  useEffect(() => {
    if (categoriesConfigs) {
      // Lấy danh sách chuyên mục cấp 1.
      const lv1Cate = categoriesConfigs['0']?.childs || [];
      const categoriesLv1 = [];
      lv1Cate.forEach(cat1_id => {
        if (categoriesConfigs[cat1_id]) {
          categoriesLv1.push({
            ...categoriesConfigs[cat1_id]
          });
        }
      });
      setCategories_1(categoriesLv1);
    }
  }, [categoriesConfigs]);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Reset subcategory
  useEffect(() => {
    setValue('subcategory_2', '');
    setValue('subcategory_3', '');
    setValue('subcategory_4', '');
  }, [isResetCategories_1]);

  useEffect(() => {
    setValue('subcategory_3', '');
    setValue('subcategory_4', '');
  }, [isResetCategories_2]);

  useEffect(() => {
    setValue('subcategory_4', '');
  }, [isResetCategories_3]);

  // Functions.
  const getSeoTag = id => {
    dispatch(seoTagAction.getSeoTag.request({ id }));
  };

  const handleClean = () => {
    dispatch(seoTagAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    // Lấy subcategory theo thứ tự từ dưới lên
    let subcategory_id = 0;
    if (data.subcategory_4 > 0) {
      subcategory_id = data.subcategory_4;
    } else if (data.subcategory_3 > 0) {
      subcategory_id = data.subcategory_3;
    } else if (data.subcategory_2 > 0) {
      subcategory_id = data.subcategory_2;
    } else if (data.category_id > 0) {
      subcategory_id = data.category_id;
    }
    if (isAdd) {
      dispatch(
        seoTagAction.addSeoTag.request({
          ...data,
          subcategory_id: subcategory_id
        })
      );
      setCheckCategories(false);
      setCheckTags(false);
    } else {
      dispatch(
        seoTagAction.putSeoTag.request({
          ...data,
          subcategory_id: subcategory_id
        })
      );
    }
  };

  const onConfirmAdd = () => {
    reset({ ...defaultValues });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
  };

  const handleChangeLevel = e => {
    setLevel(e.target.value);
  };

  const onChangeCategories1 = v => {
    if (v > 0) {
      const categories_2 = categoriesConfigs[v].childs || [];
      let categoryItems_2 = [];
      categories_2.forEach(category => {
        categoryItems_2.push(categoriesConfigs[category]);
      });
      setCategories_2(categoryItems_2);
    }
    setValue('category_id', v);
    setIsResetCategories_1(getValues('category_id'));
    setCategories_3([]);
    setCategories_4([]);
  };

  const onChangeCategories2 = v => {
    if (v > 0) {
      const categories_3 = categoriesConfigs[v].childs || [];
      let categoryItems_3 = [];
      categories_3.forEach(category => {
        categoryItems_3.push(categoriesConfigs[category]);
      });
      setCategories_3(categoryItems_3);
    }
    setValue('subcategory_2', v);
    setIsResetCategories_2(getValues('subcategory_2'));
  };

  const onChangeCategories3 = v => {
    if (v > 0) {
      const categories_4 = categoriesConfigs[v].childs || [];
      let categoryItems_4 = [];
      categories_4.forEach(category => {
        categoryItems_4.push(categoriesConfigs[category]);
      });
      setCategories_4(categoryItems_4);
    }
    setValue('subcategory_3', v);
    setIsResetCategories_3(getValues('subcategory_3'));
  };

  const getCategoriesLv3 = id => {
    const lv3Cate = categoriesConfigs[id]?.childs || [];
    let categories3 = [];
    lv3Cate.forEach(category => {
      categories3.push(categoriesConfigs[category]);
    });
    setCategories_3(categories3);
  };

  const getCategoriesLv4 = id => {
    const lv4Cate = categoriesConfigs[id]?.childs || [];
    let categories4 = [];
    lv4Cate.forEach(category => {
      categories4.push(categoriesConfigs[category]);
    });
    setCategories_4(categories4);
  };

  return (
    <>
      <Head>
        <title>{`Seo tags | ${pageTitle} seo tag`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Seo tags' }, { label: `${pageTitle}` }]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} maxWidth={500}>
            <SelectFilter
              label="Danh mục"
              value={watch('category_id')}
              onChange={v => onChangeCategories1(v)}
              dataSource={categories_1}
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
              error={!!errors.category_id}
              errorMessage={errors.category_id?.message}
              disabled={!isAdd}
            />
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={e => setCheckTags(e.target.checked)}
                    checked={checkTags}
                  />
                }
                label="Là cấp con của Tags"
              />
              {checkTags && (
                <ComboBox
                  labelAttribute="name"
                  valueAttribute="id"
                  options={seoTags}
                  label="Tags"
                  onChange={v => setValue('parent_id', v)}
                  value={watch('parent_id')}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={e => setCheckCategories(e.target.checked)}
                    checked={checkCategories}
                  />
                }
                label="Là cấp con của Chuyên mục"
              />

              {checkCategories && (
                <Stack spacing={2}>
                  <RadioGroup
                    aria-labelledby="demo-radio-buttons-group-label"
                    name="radio-buttons-group"
                    value={level}
                    onChange={e => handleChangeLevel(e)}
                  >
                    <Stack direction="row" justifyContent="space-between">
                      <FormControlLabel
                        value={1}
                        control={<Radio />}
                        label="Cấp 1"
                      />
                      <FormControlLabel
                        value={2}
                        control={<Radio />}
                        label="Cấp 2"
                      />
                      <FormControlLabel
                        value={3}
                        control={<Radio />}
                        label="Cấp 3"
                      />
                      <FormControlLabel
                        value={4}
                        control={<Radio />}
                        label="Cấp 4"
                      />
                    </Stack>
                  </RadioGroup>

                  {level >= 1 && (
                    <SelectFilter
                      label="Cấp 1"
                      value={watch('category_id')}
                      onChange={v => onChangeCategories1(v)}
                      dataSource={categories_1}
                      sx={defaultSx}
                      size={defaultSize}
                      attribute={{ label: 'name', value: 'id' }}
                      disabled={!isAdd}
                    />
                  )}

                  {level >= 2 && (
                    <SelectFilter
                      label="Cấp 2"
                      value={watch('subcategory_2')}
                      onChange={v => onChangeCategories2(v)}
                      dataSource={categories_2}
                      sx={defaultSx}
                      size={defaultSize}
                      attribute={{ label: 'name', value: 'id' }}
                    />
                  )}

                  {level >= 3 && (
                    <SelectFilter
                      label="Cấp 3"
                      value={watch('subcategory_3')}
                      onChange={v => onChangeCategories3(v)}
                      dataSource={categories_3}
                      sx={defaultSx}
                      size={defaultSize}
                      attribute={{ label: 'name', value: 'id' }}
                    />
                  )}

                  {level >= 4 && (
                    <SelectFilter
                      label="Cấp 4"
                      value={watch('subcategory_4')}
                      onChange={v => setValue('subcategory_4', v)}
                      dataSource={categories_4}
                      sx={defaultSx}
                      size={defaultSize}
                      attribute={{ label: 'name', value: 'id' }}
                    />
                  )}
                </Stack>
              )}
            </FormGroup>

            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Từ khóa"
                  inputProps={{ maxLength: 150 }}
                  error={!!errors.keyword}
                  helperText={errors.keyword?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên"
                  inputProps={{ maxLength: 150 }}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  size={defaultSize}
                  sx={defaultSx}
                  disabled={!isAdd}
                />
              )}
            />
            <Controller
              name="filter"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Filter"
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <Stack direction="row" spacing={2} justifyContent="space-between">
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />

              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
                type="submit"
              />
            </Stack>
          </Stack>
        </form>
      </Page>

      <Confirmation
        title="Xác nhận tiếp tục thêm mới"
        content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
        onConfirm={onConfirmAdd}
        onCancel={onBackToList}
        open={openConfirm}
      />
    </>
  );
};

export default SeoTag;
