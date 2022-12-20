import * as yup from 'yup';
import { useEffect, useState } from 'react';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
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
const labelCate = 'Là cấp con của chuyên mục';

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
  const [isDisableCate1, setIsDisableCate1] = useState(false);
  const [isDisableCate2, setIsDisableCate2] = useState(false);
  const [isDisableCate3, setIsDisableCate3] = useState(false);
  const [isDisableCate4, setIsDisableCate4] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [checkTags, setCheckTags] = useState(false);
  const [isDisableCheckCate1, setIsDisableCheckCate1] = useState(false);
  const [isDisableCheckCate2, setIsDisableCheckCate2] = useState(false);
  const [isDisableCheckCate3, setIsDisableCheckCate3] = useState(false);
  const [isDisableCheckCate4, setIsDisableCheckCate4] = useState(false);
  const [checkCate1, setCheckCate1] = useState(false);
  const [checkCate2, setCheckCate2] = useState(false);
  const [checkCate3, setCheckCate3] = useState(false);
  const [checkCate4, setCheckCate4] = useState(false);
  const [params, setParams] = useState({});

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
    dispatch(seoAction.getCategoryConfig.request());
  }, []);

  useEffect(() => {
    if (!isAdd) {
      const { id } = parse(location.hash, { parseNumbers: true });
      getSeoTag(id);
    }
  }, []);

  useEffect(() => {
    dispatch(
      seoAction.getSeoTags.request({ category_id: watch('category_id') })
    );
  }, [watch('category_id')]);

  useEffect(() => {
    if (!isAdd && seoTag) {
      reset({ ...defaultValues, ...seoTag });
    }

    // Lấy chuyên mục cấp 2 khi Chỉnh sửa
    if (seoTag && categoriesConfigs) {
      const lv2Cate = categoriesConfigs[seoTag.category_id]?.childs || [];
      const categoriesLv2 = [];
      lv2Cate.forEach(category => {
        categoriesLv2.push(categoriesConfigs[category]);
      });
      setCategories_2(categoriesLv2);
    }

    if (seoTag?.parent_id) {
      setCheckTags(true);
    }
  }, [seoTag, categoriesConfigs]);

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

  useEffect(() => {
    if (checkCate1 === true) {
      setIsDisableCheckCate2(true);
      setIsDisableCheckCate3(true);
      setIsDisableCheckCate4(true);
      setIsDisableCate2(true);
      setIsDisableCate3(true);
      setIsDisableCate4(true);
    } else {
      setIsDisableCheckCate2(false);
      setIsDisableCheckCate3(false);
      setIsDisableCheckCate4(false);
      setIsDisableCate2(false);
      setIsDisableCate3(false);
      setIsDisableCate4(false);
    }
  }, [checkCate1]);

  useEffect(() => {
    if (checkCate2 === true) {
      setIsDisableCheckCate1(true);
      setIsDisableCheckCate3(true);
      setIsDisableCheckCate4(true);
      setIsDisableCate3(true);
      setIsDisableCate4(true);
    } else {
      setIsDisableCheckCate1(false);
      setIsDisableCheckCate3(false);
      setIsDisableCheckCate4(false);
      setIsDisableCate3(false);
      setIsDisableCate4(false);
    }
  }, [checkCate2]);

  useEffect(() => {
    if (checkCate3 === true) {
      setIsDisableCheckCate1(true);
      setIsDisableCheckCate2(true);
      setIsDisableCheckCate4(true);
      setIsDisableCate4(true);
    } else {
      setIsDisableCheckCate1(false);
      setIsDisableCheckCate2(false);
      setIsDisableCheckCate4(false);
      setIsDisableCate4(false);
    }
  }, [checkCate3]);

  useEffect(() => {
    if (checkCate4 === true) {
      setIsDisableCheckCate1(true);
      setIsDisableCheckCate2(true);
      setIsDisableCheckCate3(true);
    } else {
      setIsDisableCheckCate1(false);
      setIsDisableCheckCate2(false);
      setIsDisableCheckCate3(false);
    }
  }, [checkCate4]);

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
    let subcategory_id = '';
    if (checkCate4) {
      subcategory_id = data.subcategory_4;
    } else if (checkCate3) {
      subcategory_id = data.subcategory_3;
    } else if (checkCate2) {
      subcategory_id = data.subcategory_2;
    } else if (checkCate1) {
      subcategory_id = data.subcategory_1;
    }
    if (isAdd) {
      setOpenConfirm(true);
      setParams({ ...data, subcategory_id: subcategory_id });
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
    dispatch(seoTagAction.addSeoTag.request({ ...params }));
    reset({ ...defaultValues });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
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
    setCategories_3([]);
    setCategories_4([]);
    setIsResetCategories_1(getValues('category_id'));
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

  const onChangeCheckCate1 = e => {
    setCheckCate1(e.target.checked);
  };

  const onChangeCheckCate2 = e => {
    setCheckCate2(e.target.checked);
  };

  const onChangeCheckCate3 = e => {
    setCheckCate3(e.target.checked);
  };

  const onChangeCheckCate4 = e => {
    setCheckCate4(e.target.checked);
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
            <Stack direction="row" spacing={2}>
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
                      onChange={onChangeCheckCate1}
                      disabled={isDisableCheckCate1}
                    />
                  }
                  label={labelCate}
                />
              </FormGroup>
            </Stack>

            <Stack direction="row" spacing={2}>
              <SelectFilter
                label="Cấp 2"
                value={watch('subcategory_2')}
                onChange={v => onChangeCategories2(v)}
                dataSource={categories_2}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                disabled={isDisableCate2}
              />

              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={onChangeCheckCate2}
                      disabled={isDisableCheckCate2}
                    />
                  }
                  label={labelCate}
                />
              </FormGroup>
            </Stack>

            <Stack direction="row" spacing={2}>
              <SelectFilter
                label="Cấp 3"
                value={watch('subcategory_3')}
                onChange={v => onChangeCategories3(v)}
                dataSource={categories_3}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                disabled={isDisableCate3}
              />

              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={onChangeCheckCate3}
                      disabled={isDisableCheckCate3}
                    />
                  }
                  label={labelCate}
                />
              </FormGroup>
            </Stack>

            <Stack direction="row" spacing={2}>
              <SelectFilter
                label="Cấp 4"
                value={watch('subcategory_4')}
                onChange={v => setValue('subcategory_4', v)}
                dataSource={categories_4}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
                disabled={isDisableCate4}
              />

              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={onChangeCheckCate4}
                      disabled={isDisableCheckCate4}
                    />
                  }
                  label={labelCate}
                />
              </FormGroup>
            </Stack>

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
