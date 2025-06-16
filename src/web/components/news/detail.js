import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  CategorySelection,
  CustomButton,
  SelectFilter
} from 'components/common';
import InfoChip from 'components/common/infochip';
import { BreadCrumb, Page } from 'components/layout/common';
import EditorWrapper from 'components/news/editor';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { newsAction } from 'redux/actions';
import { hardcodeReferType, ReferTypeConst } from 'services';
import { websites } from 'utils';
import { cdnUrlUpload } from 'utils/cnd-path';

const defaultSpacing = 2;
const defaultSx2 = { width: 150 };
const defaultSxColor = { backgroundColor: '#fff' };

const defaultValues = {
  category_id: 0,
  site_id: 1,
  refer_code: '',
  url: '',
  title: '',
  body: '',
  seo_keyword: '',
  seo_description: '',
  seo_canonical: '',
  seo_breadcrumb: '',
  seo_robots: '',
  publish: false,
  is_focus: false,
  is_approved: false,
  sort: 0
};

const refer_type_id = ReferTypeConst.NEWS;

function CategoryWrapper({ value, onChange, categoriesDataSource, sx }) {
  const api = useRef();
  useEffect(() => {
    if (value >= 0 && api.current && categoriesDataSource) {
      api.current.setCategoryId(value);
    }
  }, [categoriesDataSource, value]);

  return (
    <CategorySelection
      dataSource={categoriesDataSource}
      label="Chuyên mục"
      onChange={onChange}
      styles={sx}
      refApi={ref => (api.current = ref)}
    />
  );
}

export function NewsInformation({ mode }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    getNews,
    updateNews,
    addNews,
    getCategoriesConfig: { result: _categoriesDataSource }
  } = useSelector(x => x.news);

  const { result } = getNews;

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const [medias, setMedias] = useState([]);

  const isEdit = mode === 'edit';

  useEffect(() => {
    dispatch(newsAction.getCategoriesConfig.request());

    const { id } = parse(location.hash, { parseNumbers: true });
    if (!isEdit) {
      dispatch(newsAction.addNews.request(defaultValues));
    } else {
      dispatch(newsAction.getNews.request({ id }));
    }
    return () => {
      dispatch(newsAction.resetState);
    };
  }, []);

  const categoriesDataSource = useMemo(() => {
    if (_categoriesDataSource) {
      const ds = { ..._categoriesDataSource };
      delete ds[Object.keys(ds)[0]];
      return ds;
    }
  }, [_categoriesDataSource]);

  useEffect(() => {
    if (categoriesDataSource && getValues('category_id') == 0) {
      setValue('category_id', Object.values(categoriesDataSource)[0].id);
    }
  }, [categoriesDataSource]);

  // Handle initial data successfully
  useEffect(() => {
    if (result) {
      reset({ ...result });
    }
  }, [result]);

  // Handle error of getNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getNews.loading]);

  // Handle error of updateNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = updateNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [updateNews.loading]);

  // Handle error of addNews action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addNews;
    if (!loading && type) {
      toast.error(message);
    }
  }, [addNews.loading]);

  // Handle success of updateNews action
  useEffect(() => {
    if (updateNews.result) {
      const { message } = updateNews.result;
      toast.success(message);
      dispatch(newsAction.getNews.request({ id: result.id }));
    }
  }, [updateNews.result]);

  // Handle success of addNews action
  useEffect(() => {
    if (addNews.result) {
      const { id } = addNews.result;
      setTimeout(() => {
        router.replace('./edit#id=' + id);
      }, 10);
    }
  }, [addNews.result]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    let images = null;
    if (medias.length > 0) {
      const db = hardcodeReferType[refer_type_id];
      images = medias.map(x => ({
        id: x.id,
        url: `${cdnUrlUpload(db.uri)}/${db.uri}/${x.url}`,
        thumb_url: `${cdnUrlUpload(db.uri)}/${db.uri}/${db.thumb}${x.url}`
      }));
    }
    const buildParams = {
      ...data,
      images,
      body: tinymce.activeEditor.getContent()
    };

    if (isEdit) {
      dispatch(newsAction.updateNews.request(buildParams));
      return;
    }
    dispatch(newsAction.addNews.request(buildParams));
  };

  if (isEdit) {
    if (getNews.loading) {
      return <BackdropLoading loading={getNews.loading} />;
    }
    if (!result) {
      return '';
    }
  } else {
    return <BackdropLoading loading />;
  }

  return (
    <>
      <Head>{isEdit ? <title>Cập nhật</title> : <title>Thêm mới</title>}</Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[isEdit ? { label: 'Cập nhật' } : { label: 'Thêm mới' }]}
          />
        }
      >
        <BackdropLoading loading={updateNews.loading} />
        <Stack mt={2} spacing={defaultSpacing}>
          {/* Editable */}
          <form id="form" onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing} direction="column">
              <Stack
                direction={!isMobile ? 'row' : 'column'}
                spacing={defaultSpacing}
              >
                <Controller
                  name="site_id"
                  control={control}
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <SelectFilter
                      dataSource={websites}
                      label="Site"
                      onChange={onChange}
                      value={value}
                      sx={defaultSxColor}
                    />
                  )}
                />
                <Controller
                  name="category_id"
                  control={control}
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <CategoryWrapper
                      onChange={onChange}
                      categoriesDataSource={categoriesDataSource}
                      value={value}
                      sx={defaultSxColor}
                    />
                  )}
                />
              </Stack>
              <Controller
                name="refer_code"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Mã"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    sx={defaultSxColor}
                    inputRef={ref}
                  />
                )}
              />
              <Controller
                name="url"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Url"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    sx={defaultSxColor}
                    inputRef={ref}
                  />
                )}
              />
              <Controller
                name="title"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Title"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    sx={defaultSxColor}
                    inputRef={ref}
                  />
                )}
              />
              {/* EditorWrapper */}
              <EditorWrapper
                refer_id={result?.id}
                refer_type_id={refer_type_id}
                footer={result?.body || ''}
                onUpdateMedia={setMedias}
              />
              <Controller
                name="seo_keyword"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Seo Keyword"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />
              <Controller
                name="seo_description"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Seo Description"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />
              <Controller
                name="seo_canonical"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Seo Canonical"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />
              <Controller
                name="seo_breadcrumb"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Seo Breadcrumb"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />
              <Controller
                name="seo_robots"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Seo Robots"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />
            </Stack>

            <Stack mt={2} gap={2} direction="row" flexWrap="wrap">
              <Controller
                name="publish"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                      />
                    }
                    label="Publish"
                    sx={defaultSx2}
                  />
                )}
              />

              <Controller
                name="is_focus"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                      />
                    }
                    label="Focus"
                    sx={defaultSx2}
                  />
                )}
              />

              <Controller
                name="is_approved"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                      />
                    }
                    label="Approved"
                    sx={defaultSx2}
                  />
                )}
              />

              <Controller
                name="sort"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="Sort"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    sx={defaultSxColor}
                  />
                )}
              />
              {/* */}
            </Stack>
          </form>

          {/* Info */}
          <Stack gap={2} direction="row" flexWrap="wrap">
            <InfoChip
              label="tạo"
              created_by={result.created_by}
              createddate={result.created}
            />

            <InfoChip
              label="cập nhật"
              created_by={result.updated_by}
              createddate={result.updated}
            />
          </Stack>

          <Stack
            mt={2}
            direction="row"
            spacing={defaultSpacing}
            justifyContent={isMobile ? 'space-between' : 'flex-start'}
          >
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={() => router.back()}
            />
            <CustomButton
              content={isEdit ? 'Cập nhật' : 'Thêm mới'}
              theme={isEdit ? 'buttonUpdateSm' : 'buttonCreateSm'}
              disabled={isSubmitting}
              form="form"
              type="submit"
            />
          </Stack>
        </Stack>
      </Page>
    </>
  );
}
