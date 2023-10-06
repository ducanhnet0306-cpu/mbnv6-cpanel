import { v4 as uuid } from 'uuid';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker } from '@mui/lab';
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { CustomButton, BackdropLoading, SeoEditor } from 'components/common';
import InfoChip from 'components/common/infochip';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoAction } from 'redux/actions';
import { resources } from 'resources';
import { ReferTypeConst } from 'services';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';
import { InfoSeo } from '../info-seo';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

const defaultSpacing = 2;
const defaultSx2 = { width: 150 };
const defaultSxColor = { backgroundColor: '#fff' };

const defaultDateFormat = 'dd/MM/yyyy';

const defaultValues = {
  page_id: 0,
  category_id: 0,
  city_id: 0,
  district_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  name: '',
  url: '',
  anchor_text: '',
  title: '',
  head_title: '',
  keyword: '',
  description: '',
  footer: '',
  data: '',
  publish: false,
  is_approved: false,
  weight: 0,
  popular: false,
  sort: 0,
  is_auto: false,
  is_inherited: false,
  canonical: '',
  og_image: '',
  is_view_more: false
};
const schema = yup
  .object({
    sort: yup.number().typeError(resources.common.sortIsInvalid),
    weight: yup.number().typeError(resources.common.weightIsInvalid)
  })
  .required();

const refer_type_id = ReferTypeConst.ARTICLES;

export function SeoTitleDescripton({ mode }) {
  const router = useRouter();
  const [siteId, setSiteId] = useState(0);

  const handleChange = (event, field) => {
    const { id } = result;
    const is_approved = event.target.checked;
    dispatch(seoAction.putSeoApprove.request({ id, is_approved }));

    field.onChange(event);
  };

  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const {
    addSeo,
    putSeo,
    getSeo,
    putSeoApprove: seoApproveMessage
  } = useSelector(x => x.seo);
  const { result } = getSeo;

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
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
      const buildParams = {
        ...defaultValues,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id,
        url: 'chinh-sua-lai-' + uuid()
      };
      dispatch(seoAction.addSeo.request(buildParams));
    } else {
      dispatch(seoAction.getSeo.request({ id }));
      setSiteId(site_id);
    }

    //setId(id);
    return () => {
      dispatch(seoAction.resetState);
    };
  }, []);

  useEffect(() => {
    if (seoApproveMessage.content) {
      const { content, type } = seoApproveMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const { id } = result;
        dispatch(seoAction.getSeo.request({ id }));
      }
    }
  }, [seoApproveMessage]);

  // Handle initial data successfully
  useEffect(() => {
    if (result) {
      reset({ ...result });
    }
  }, [result]);

  // Handle error of getSeo action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getSeo;
    if (!loading && type) {
      toast(message, { type });
    }
  }, [getSeo.loading]);

  // Handle error of addSeo action
  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = addSeo;
    if (!loading && type) {
      toast(content, { type });
      setTimeout(() => {
        router.back();
      }, 10);
    }
  }, [addSeo.loading]);

  // Handle error of putSeo action
  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = putSeo;
    if (!loading && type) {
      toast(content, { type });
    }
  }, [putSeo.loading]);

  // Handle success of addSeo action
  useEffect(() => {
    const { result } = addSeo;
    if (result) {
      const { message, id } = result;
      setTimeout(() => {
        router.replace('./edit#id=' + id);
      }, 10);
    }
  }, [addSeo.result]);

  // Handle success of putSeo action
  useEffect(() => {
    const { result } = putSeo;
    if (result) {
      const { id } = result;
      dispatch(seoAction.getSeo.request({ id }));
    }
  }, [putSeo.result]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = {
      ...data,
      footer:
        tinymce.activeEditor != null ? tinymce.activeEditor.getContent() : ''
    };

    if (isEdit) {
      dispatch(seoAction.putSeo.request(buildParams));
    }
  };

  if (isEdit) {
    if (getSeo.loading) {
      return <BackdropLoading loading={getSeo.loading} />;
    }
    if (!result) {
      return '';
    }
  } else {
    return <BackdropLoading loading />;
  }

  const is_inherited = getValues('is_inherited');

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
                name="canonical"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="canonical"
                    inputRef={field.ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />

              <Controller
                name="og_image"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="og_image"
                    inputRef={field.ref}
                    sx={defaultSxColor}
                    multiline
                    minRows={3}
                  />
                )}
              />

              <Controller
                name="is_inherited"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                        sx={defaultSxColor}
                      />
                    }
                    label="Kế thừa"
                  />
                )}
              />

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
                    disabled={is_inherited}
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
                    disabled={is_inherited}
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
                    disabled={is_inherited}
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
                    disabled={is_inherited}
                  />
                )}
              />

              <SeoEditor
                refer_id={result?.id}
                refer_type_id={refer_type_id}
                footer={result?.footer || ''}
                disabled={is_inherited}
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
                    disabled={is_inherited}
                  />
                )}
              />

              <Controller
                name="is_view_more"
                control={control}
                render={({ field: { onChange, value, ref } }) => (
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
                    disabled={is_inherited}
                  />
                )}
              />

              {isEdit && (
                <>
                  <Controller
                    name="is_approved"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            onChange={e => handleChange(e, field)}
                            checked={field.value}
                            inputRef={field.ref}
                          />
                        }
                        label="is_approved"
                        sx={defaultSx2}
                        disabled={is_inherited}
                      />
                    )}
                  />
                </>
              )}

              {result?.is_approved && (
                <>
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
                </>
              )}
            </Stack>

            {isEdit && (
              <>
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
              </>
            )}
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
