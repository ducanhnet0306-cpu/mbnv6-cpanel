import * as yup from 'yup';
import { useEffect, useState } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { CustomButton } from 'components/common';
import { MainContent, BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { seoTagAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import Head from 'next/head';

const SeoTagSchema = yup
  .object()
  .shape({
    category_id: yup
      .string()
      .required(resources.seoTag.seoTagCategoryIdIsRequired),
    keyword: yup.string().required(resources.seoTag.keywordIsRequired)
  })
  .required();

const SeoTag = ({ isAdd }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, message } = useSelector(state => state.seoTag);

  const pageTitle = isAdd
    ? resources.seoTag.addPageTitle
    : resources.seoTag.updatePageTitle;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(SeoTagSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      category_id: '',
      keyword: ''
    }
  });

  const [isUpdate, setIsUpdate] = useState(false);

  // Effects.
  useEffect(() => {
    if (!isAdd) {
      const { id } = parse(location.hash, { parseNumbers: true });
      result.id !== id ? getSeoTag({ id }) : reset({ ...result });
    }
  }, [result]);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Functions.
  const getSeoTag = ({ id }) => {
    dispatch(seoTagAction.getSeoTag.request({ id }));
  };

  const handleClean = () => {
    dispatch(seoTagAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isAdd) {
      dispatch(seoTagAction.addSeoTag.request({ ...data }));
    } else {
      // delete data.category_id;
      const { id } = parse(location.hash, { parseNumbers: true });
      // console.log(id);
      dispatch(seoTagAction.putSeoTag.request({ ...data }));
    }
    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  // Render.
  return (
    <MainContent>
      <Head>
        <title>{`SEO | ${pageTitle} Blog`}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Blogs' }, { label: `${pageTitle}` }]}
          />
        }
      >
        <Container maxWidth="sm">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2} divider={<Divider flexItem />}>
              <>
                <Controller
                  name="category_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="category_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      disabled={!isAdd}
                      helperText={
                        errors.category_id ? errors.category_id?.message : ''
                      }
                    />
                  )}
                />
                <Controller
                  name="keyword"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="keyword"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      disabled={!isAdd}
                      helperText={errors.keyword ? errors.keyword?.message : ''}
                    />
                  )}
                />
                <Controller
                  name="name"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="name"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />
              </>

              <Stack
                direction={'row'}
                spacing={2}
                justifyContent="space-between"
              >
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => router.back()}
                />

                <CustomButton
                  content={`${pageTitle}`}
                  type="submit"
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>
    </MainContent>
  );
};

export default SeoTag;
