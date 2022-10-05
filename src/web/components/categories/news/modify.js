import * as yup from 'yup';
import { useEffect } from 'react';
import { Container, Divider, MenuItem, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { BreadCrumb, MainContent, Page } from 'components/layout/common';
import { resources } from 'resources';
import { categoryAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { websites } from 'utils';
import Head from 'next/head';
import { CustomButton } from 'components/common';

const defaultSize = 'small';
const defaultSxColor = { backgroundColor: '#fff' };

const defaultValues = {
  code: '',
  site_id: 1,
  name: '',
  url: '',
  description: '',
  publish: true,
  sort: 0
};

const schema = yup
  .object()
  .shape({
    code: yup.string().required(resources.category.codeIsRequired),
    name: yup.string().required(resources.category.nameIsRequired),
    url: yup.string().required(resources.category.codeUrlIsRequired),
    publish: yup.string().required(resources.category.publishIsRequired),
    sort: yup.number().min(0, resources.category.sortIsInvalid)
  })
  .required();

const ModifyCategory = ({ type }) => {
  const isEdit = type === 'edit';
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    modifyCategoryCms,
    getCategoryCms: { result },
    getCategoriesCmsByParentId,
    getCategoriesCmsByParentId: { site_id, status, offset }
  } = useSelector(state => state.category);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const { id, parent_id } = parse(location.hash, { parseNumbers: true });

  // Effects.
  useEffect(() => {
    dispatch(categoryAction.getCategoryCmsConfig.request());

    if (type === 'edit') {
      getCategory({ id });
    }
  }, []);

  useEffect(() => {
    if (type === 'edit') reset({ ...result });
  }, [result]);

  useEffect(() => {
    const { content, type } = modifyCategoryCms.message;
    if (type) toast(content, { type });
    if (!isEdit && type === 'success') {
      reset(defaultValues);
    }
  }, [modifyCategoryCms.message.type]);

  // Functions.
  const getCategory = ({ id }) => {
    router.push({
      pathname: '/categories/news/edit',
      hash: stringify({ id })
    });

    dispatch(categoryAction.getCategoryCms.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (type === 'add') {
      dispatch(
        categoryAction.addCategoryCms.request({ parent_id: parent_id, ...data })
      );
    } else {
      dispatch(
        categoryAction.editCategoryCms.request({ id: result.id, ...data })
      );
    }
  };

  // Render.
  return (
    <>
      <Head>
        {isEdit ? (
          <title>Cập nhật chuyên mục</title>
        ) : (
          <title>Thêm chuyên mục</title>
        )}
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              isEdit
                ? { label: 'Cập nhật chuyên mục' }
                : { label: 'Thêm chuyên mục' }
            ]}
          />
        }
      >
        <Container maxWidth="sm">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2} mt={2} divider={<Divider flexItem />}>
              <>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Mã chuyên mục"
                      value={field.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      inputProps={{ maxLength: 50 }}
                      error={!!errors.code}
                      helperText={errors.code ? errors.code?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                {type === 'add' && (
                  <Controller
                    name="site_id"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        select
                        id={field.name}
                        label="Site"
                        defaultValue={1}
                        size={defaultSize}
                        sx={defaultSxColor}
                        error={!!errors.site_id}
                        helperText={
                          errors.site_id ? errors.site_id?.message : ''
                        }
                        inputRef={field.ref}
                      >
                        {websites.map(x => (
                          <MenuItem key={x.value} value={x.value}>
                            {x.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                )}

                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Tên chuyên mục"
                      value={field.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      inputProps={{ maxLength: 150 }}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="url"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Mã URL"
                      value={field.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      inputProps={{ maxLength: 70 }}
                      error={!!errors.url}
                      helperText={errors.url ? errors.url?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Mô tả"
                      value={field.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      inputProps={{ maxLength: 255 }}
                      error={!!errors.description}
                      helperText={
                        errors.description ? errors.description?.message : ''
                      }
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="publish"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Hiển thị"
                      value={field?.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      error={!!errors.publish}
                      helperText={errors.publish ? errors.publish?.message : ''}
                      inputRef={field.ref}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  name="sort"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      id={field.name}
                      label="Sort"
                      value={field.value || ''}
                      size={defaultSize}
                      sx={defaultSxColor}
                      error={!!errors.sort}
                      helperText={errors.sort ? errors.sort?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />
              </>
              <Stack direction="row" justifyContent="space-between" spacing={2}>
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => {
                    router.push(
                      `/categories/news/by-parent#id=${
                        getCategoriesCmsByParentId.parent_id || 0
                      }`
                    );
                    dispatch(
                      categoryAction.getCategoriesCmsByParentId.request({
                        id: getCategoriesCmsByParentId.parent_id,
                        site_id: site_id,
                        status: status,
                        offset: offset
                      })
                    );
                  }}
                />

                <CustomButton
                  type="submit"
                  content={type === 'add' ? 'Thêm mới' : 'Cập nhật'}
                  theme={type === 'add' ? 'buttonCreateSm' : 'buttonUpdateSm'}
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>
    </>
  );
};

export default ModifyCategory;
