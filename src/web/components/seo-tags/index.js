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
const defaultSx = { width: 300, background: 'white' };

const SeoTagSchema = yup
  .object()
  .shape(
    {
      category_id1: yup
        .number()
        .typeError(resources.seoTag.seoTagCategoryIdIsRequired),
      keyword: yup.string().required(resources.seoTag.keywordIsRequired),
      name: yup.string().required(resources.seoTag.nameIsRequired)
    },
    {
      category_id2: yup
        .number()
        .typeError(resources.seoTag.seoTagCategoryIdIsRequired),
      keyword: yup.string().required(resources.seoTag.keywordIsRequired),
      name: yup.string().required(resources.seoTag.nameIsRequired)
    },
    {
      category_id3: yup
        .number()
        .typeError(resources.seoTag.seoTagCategoryIdIsRequired),
      keyword: yup.string().required(resources.seoTag.keywordIsRequired),
      name: yup.string().required(resources.seoTag.nameIsRequired)
    },
    {
      category_id4: yup
        .number()
        .typeError(resources.seoTag.seoTagCategoryIdIsRequired),
      keyword: yup.string().required(resources.seoTag.keywordIsRequired),
      name: yup.string().required(resources.seoTag.nameIsRequired)
    }
  )
  .required();

const defaultValues = {
  category_id1: '',
  category_id2: '',
  category_id3: '',
  category_id4: '',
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
    dispatch(seoAction.getSeoTags.request({ category_id: 0 }));
    dispatch(seoAction.getCategoryConfig.request());
  }, []);

  useEffect(() => {
    if (!isAdd && seoTag) {
      reset({ ...defaultValues, ...seoTag });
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

  // Functions.
  const getSeoTag = id => {
    dispatch(seoTagAction.getSeoTag.request({ id }));
  };

  const handleClean = () => {
    dispatch(seoTagAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    let category_id = 0;
    if (data.category_id4 > 0) {
      category_id = data.category_id4;
    } else if (data.category_id3 > 0) {
      category_id = data.category_id3;
    } else if (data.category_id2 > 0) {
      category_id = data.category_id2;
    } else if (data.category_id1 > 0) {
      category_id = data.category_id1;
    }
    if (isAdd) {
      dispatch(
        seoTagAction.addSeoTag.request({ ...data, subcategory_id: category_id })
      );
    } else {
      dispatch(
        seoTagAction.putSeoTag.request({ ...data, subcategory_id: category_id })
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
    setValue('category_id1', v);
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
    setValue('category_id2', v);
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
    setValue('category_id3', v);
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
          <Stack spacing={2}>
            <SelectFilter
              label="Danh mục"
              value={watch('category_id1')}
              onChange={v => setValue('category_id1', v)}
              dataSource={categories_1}
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
              error={!!errors.category_id1}
              errorMessage={errors.category_id1?.message}
              disabled={!isAdd}
            />
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={e => setCheckTags(e.target.checked)}
                    value={checkTags}
                  />
                }
                label="Là cấp con của Tags"
              />
              {checkTags && (
                <ComboBox
                  labelAttribute="keyword"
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
                    value={checkCategories}
                  />
                }
                label="Là cấp con của Chuyên mục"
              />

              {checkCategories && (
                <RadioGroup
                  aria-labelledby="demo-radio-buttons-group-label"
                  name="radio-buttons-group"
                  value={level}
                  onChange={e => handleChangeLevel(e)}
                >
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
                </RadioGroup>
              )}
            </FormGroup>
            {checkCategories && level >= 1 && (
              <SelectFilter
                label="Cấp 1"
                value={watch('category_id1')}
                onChange={v => onChangeCategories1(v)}
                dataSource={categories_1}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                error={!!errors.category_id1}
                errorMessage={errors.category_id1?.message}
              />
            )}
            {level >= 2 && (
              <SelectFilter
                label="Cấp 2"
                value={watch('category_id2')}
                onChange={v => onChangeCategories2(v)}
                dataSource={categories_2}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                error={!!errors.category_id}
                errorMessage={errors.category_id?.message}
              />
            )}
            {level >= 3 && (
              <SelectFilter
                label="Cấp 3"
                value={watch('category_id3')}
                onChange={v => onChangeCategories3(v)}
                dataSource={categories_3}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                error={!!errors.category_id}
                errorMessage={errors.category_id?.message}
              />
            )}
            {level >= 4 && (
              <SelectFilter
                label="Cấp 4"
                value={watch('category_id4')}
                onChange={v => setValue('category_id4', v)}
                dataSource={categories_4}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                error={!!errors.category_id}
                errorMessage={errors.category_id?.message}
              />
            )}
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
            <Stack direction="row" spacing={2}>
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />

              <CustomButton
                content="Lưu"
                type="submit"
                disabled={!isDirty || isSubmitting}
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
