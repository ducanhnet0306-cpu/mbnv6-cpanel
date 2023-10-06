import { DatePicker } from '@mui/lab';
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { BackdropLoading, CustomButton, SeoEditor } from 'components/common';
import InfoChip from 'components/common/infochip';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoTemplateAction } from 'redux/actions';
import { ReferTypeConst } from 'services';
import { InfoSeo } from './info-seo';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

const defaultDateFormat = 'dd/MM/yyyy';
const defaultSpacing = 2;
const defaultSx2 = { width: 150 };
const defaultSxColor = { backgroundColor: '#fff' };

const defaultValues = {
  page_id: 0,
  category_id: 0,
  city_id: 0,
  district_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  title: '',
  head_title: '',
  keyword: '',
  description: '',
  footer: '',
  data: '',
  publish: false,
  is_view_more: false,
  is_approved: false,
  is_deleted: false
};

const refer_type_id = ReferTypeConst.ARTICLES;

export function SeoTemplate({ mode }) {
  const router = useRouter();
  const isMobile = useIsMobile();

  const dispatch = useDispatch();
  const { addSeoTemplate, putSeoTemplate, getSeoTemplate } = useSelector(
    x => x.seoTemplate
  );
  const { result } = getSeoTemplate;
  const [siteId, setSiteId] = useState(1);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const isEdit = mode === 'edit';

  useEffect(() => {
    const {
      id,
      page_id = 0,
      category_id = 0,
      city_id = 0,
      district_id = 0,
      refer_type_id = 0,
      refer_id = 0,
      site_id
    } = parse(location.hash, { parseNumbers: true });
    if (!isEdit) {
      const nextParams = {
        ...defaultValues,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id
      };
      dispatch(seoTemplateAction.addSeoTemplate.request(nextParams));
    } else {
      dispatch(seoTemplateAction.getSeoTemplate.request({ id }));
      setSiteId(site_id);
    }
    return () => {
      dispatch(seoTemplateAction.resetState);
    };
  }, []);

  // Handle initial data successfully
  useEffect(() => {
    if (result) {
      reset({ ...result });
    }
  }, [reset, result]);

  // Handle error of getSeoTemplate action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getSeoTemplate;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getSeoTemplate.loading]);

  // Handle error of addSeoTemplate action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addSeoTemplate;
    if (!loading && type) {
      toast.error(message);
      setTimeout(() => {
        router.back();
      }, 10);
    }
  }, [addSeoTemplate.loading]);

  // Handle error of putSeoTemplate action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = putSeoTemplate;
    if (!loading && type) {
      toast.error(message);
    }
  }, [putSeoTemplate.loading]);

  // Handle success of addSeoTemplate action
  useEffect(() => {
    const { result } = addSeoTemplate;
    if (result) {
      const { message, id } = result;
      setTimeout(() => {
        router.replace('./edit#id=' + id);
      }, 10);
    }
  }, [addSeoTemplate.result]);

  // Handle success of putSeoTemplate action
  useEffect(() => {
    const { result } = putSeoTemplate;
    if (result) {
      const { id } = result;
      toast.success('Cập nhật thành công');
      dispatch(seoTemplateAction.getSeoTemplate.request({ id }));
    }
  }, [putSeoTemplate.result]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = {
      ...data,
      footer: tinymce.activeEditor.getContent()
    };

    if (isEdit) {
      dispatch(seoTemplateAction.putSeoTemplate.request(buildParams));
      return;
    }
    dispatch(seoTemplateAction.addSeoTemplate.request(buildParams));
  };

  if (isEdit) {
    if (getSeoTemplate.loading) {
      return <BackdropLoading loading={getSeoTemplate.loading} />;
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
        <BackdropLoading loading={putSeoTemplate.loading} />
        <Stack spacing={defaultSpacing}>
          {/* Info */}
          <Stack
            mb={2}
            gap={2}
            direction="row"
            flexWrap="wrap"
            justifyContent="center"
          >
            <InfoSeo mode={mode} site_id={siteId} />
          </Stack>

          {/* Editable */}
          <form id="form" onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing} direction="column">
              <Controller
                name="title"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="title"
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
                name="head_title"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="head_title"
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
                name="keyword"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="keyword"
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
                name="description"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    label="description"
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
              {/* EditorWrapper */}
              <SeoEditor
                refer_id={result?.id}
                refer_type_id={refer_type_id}
                footer={result?.footer || ''}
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
                    label="publish"
                    sx={defaultSx2}
                  />
                )}
              />
              <Controller
                name="is_view_more"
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
                    label="is_view_more"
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
                    label="is_approved"
                    sx={defaultSx2}
                  />
                )}
              />
              <Controller
                name="is_deleted"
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
                    label="is_deleted"
                    sx={defaultSx2}
                  />
                )}
              />

              {result?.is_approved && (
                <Controller
                  name="approved_at"
                  control={control}
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <DatePicker
                      disabled
                      label="approved_at"
                      inputFormat={defaultDateFormat}
                      value={value}
                      onChange={onChange}
                      renderInput={p => <TextField {...p} />}
                    />
                  )}
                />
              )}
            </Stack>

            {/* Info */}
            <Stack
              gap={2}
              direction={{ xs: 'column', md: 'row' }}
              flexWrap="wrap"
            >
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

            {/* Action */}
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
          </form>
        </Stack>
      </Page>
    </>
  );
}
