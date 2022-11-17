import { yupResolver } from '@hookform/resolvers/yup';
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import {
  CustomButton,
  BackdropLoading,
  CollapseList,
  CollapseListItem,
  MultiInput
} from 'components/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoAction } from 'redux/actions';
import * as yup from 'yup';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useIsMobile } from 'hooks';
import { MSG_TYPES } from 'utils';

const defaultSpacing = 2;
const defaultSize = 'small';
const defaultSx = { backgroundColor: '#fff', width: '100%' };

const defaultValues = {
  id: 0,
  page_id: 0,
  category_id: 0,
  city_id: 0,
  district_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  seo_template_id: 0,
  seo_type_id: 0,
  category_ids: [],
  url: '',
  hash_url: '',
  name: '',
  anchor_text: '',
  suggests: [],
  breadcrumb: '',
  title: '',
  head_title: '',
  keyword: '',
  description: '',
  footer: '',
  og_image: '',
  canonical: '',
  seo_template_data: '',
  filter: '',
  redirects: '',
  weight: 0,
  publish: false,
  is_inherited: false,
  is_auto: false,
  popular: false,
  is_changed: false,
  is_indexed: false,
  created_by: 0,
  updated_by: 0,
  generated_at: '',
  created: '',
  updated: '',
  sitemap_index: false,
  sitemap_changefreq: '',
  sitemap_priority: '',
  sitemap_sort: ''
};

const schema = yup.object({}).required();

export function Seo({ isAdd }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const pageTitle = isAdd ? 'Thêm mới SEO' : 'Cập nhật SEO';

  const { getSeo, addSeo, putSeo } = useSelector(state => state.seo);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { isSubmitting }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  // Clear state when unmount.
  useEffect(() => {
    return () => dispatch(seoAction.resetAddUpdatePage());
  }, []);

  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        fetchSeo(id);
      }
    }
  }, []);

  useEffect(() => {
    const { type, content } = getSeo.message;
    if (content) {
      toast(content, { type });
    }

    if (getSeo.result) {
      reset({ ...defaultValues, ...getSeo.result });
    }
  }, [getSeo]);

  useEffect(() => {
    const { type, content } = addSeo.message;
    if (content) {
      toast(content, { type });
    }
  }, [addSeo]);

  useEffect(() => {
    const { type, content } = putSeo.message;
    if (content) {
      toast(content, { type });

      if (type === MSG_TYPES.SUCCESS) {
        fetchSeo(getValues('id'));
      }
    }
  }, [putSeo]);

  const onSubmit = values => {
    if (isAdd) {
      dispatch(seoAction.addSeo.request(values));
    } else {
      dispatch(seoAction.putSeo.request(values));
    }
  };

  const fetchSeo = id => {
    dispatch(seoAction.getSeo.request({ id }));
  };

  const getLoading = () => getSeo.loading;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <BackdropLoading loading={getLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <Stack spacing={defaultSpacing}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing} direction="column">
              <CollapseList title="Gợi ý">
                <CollapseListItem>
                  <Controller
                    name="anchor_text"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="anchor_text"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="suggests"
                    control={control}
                    render={({ field }) => (
                      <MultiInput
                        {...field}
                        label="suggests"
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="weight"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="weight"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="popular"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        label="popular"
                        control={
                          <Checkbox
                            {...field}
                            inputRef={field.ref}
                            sx={defaultSx}
                            size={defaultSize}
                            checked={field.value}
                          />
                        }
                      />
                    )}
                  />
                </CollapseListItem>
              </CollapseList>

              <CollapseList title="Sitemap">
                <CollapseListItem>
                  <Controller
                    name="sitemap_index"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        label="sitemap_index"
                        control={
                          <Checkbox
                            {...field}
                            inputRef={field.ref}
                            sx={defaultSx}
                            size={defaultSize}
                            checked={field.value}
                          />
                        }
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="sitemap_changefreq"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="sitemap_changefreq"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                        inputProps={{ maxLength: 10 }}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="sitemap_priority"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="sitemap_priority"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                        inputProps={{ maxLength: 10 }}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="sitemap_sort"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="number"
                        label="sitemap_sort"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>

                <CollapseListItem>
                  <Controller
                    name="redirects"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="redirects"
                        inputRef={field.ref}
                        sx={defaultSx}
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>
              </CollapseList>

              <CollapseListItem>
                <Controller
                  name="publish"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      label="Publish"
                      control={
                        <Checkbox
                          {...field}
                          inputRef={field.ref}
                          sx={defaultSx}
                          size={defaultSize}
                          checked={field.value}
                        />
                      }
                    />
                  )}
                />
              </CollapseListItem>
            </Stack>

            <Stack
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
                content="Lưu"
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
                disabled={isSubmitting}
                type="submit"
              />
            </Stack>
          </form>
        </Stack>
      </Page>
    </>
  );
}
