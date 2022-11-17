import * as yup from 'yup';
import { useEffect, useState } from 'react';
import { Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { categoryAction, seoTagAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };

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
  keyword: '',
  name: '',
  filter: ''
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

  const pageTitle = isAdd
    ? resources.seoTag.addPageTitle
    : resources.seoTag.updatePageTitle;

  const [categories, setCategories] = useState([]);
  const [openConfirm, setOpenConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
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
      const lv1Cate = categoriesConfigs['0']?.childs || [];
      const categories = [];
      lv1Cate.forEach(cat_id => {
        if (categoriesConfigs[cat_id]) {
          categories.push({
            ...categoriesConfigs[cat_id]
          });
        }
      });
      setCategories(categories);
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
    if (isAdd) {
      dispatch(seoTagAction.addSeoTag.request({ ...data }));
    } else {
      dispatch(seoTagAction.putSeoTag.request({ ...data }));
    }
  };

  const onConfirmAdd = () => {
    reset({ ...defaultValues });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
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
              value={watch('category_id')}
              onChange={v => setValue('category_id', v)}
              dataSource={categories}
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
              error={!!errors.category_id}
              errorMessage={errors.category_id?.message}
              disabled={!isAdd}
            />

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
