import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Button,
  Container,
  Divider,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { categoryAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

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

const ModifyCategory = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    addCategoryCms,
    editCategoryCms,
    getCategoryCms: { result },
    getCategoryCmsConfig: { getCategoryCmsConfig }
  } = useSelector(state => state.category);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      site_id: 1,
      name: '',
      url: '',
      description: '',
      publish: true,
      sort: 0
    }
  });

  const { id, parent_id } = parse(location.hash, {
    parseNumbers: true
  });

  // Check the action is adding or editing.
  let isAdding = true;

  if (id !== undefined || addCategoryCms.id !== undefined) isAdding = false;

  let anchor = 0;

  if (getCategoryCmsConfig && result?.id !== undefined)
    anchor = getCategoryCmsConfig[result.id]?.parent;

  // Effects.
  useEffect(() => {
    dispatch(categoryAction.getCategoryCmsConfig.request());
  }, []);

  useEffect(() => {
    // Access edit page from category list page.
    if (!isAdding) {
      if (result?.id !== id && addCategoryCms.id === undefined)
        getCategory({ id });

      reset({ ...result });
    }
  }, [result]);

  useEffect(() => {
    if (addCategoryCms.message.type && id === undefined)
      toast(addCategoryCms.message.content);
  }, [addCategoryCms.message.type]);

  useEffect(() => {
    if (editCategoryCms.message.type) toast(editCategoryCms.message.content);
  }, [editCategoryCms.message.type]);

  useEffect(() => {
    // Redirect to the edit page after successfully adding a new category.
    if (addCategoryCms.id !== undefined && id === undefined) {
      getCategory({ id: addCategoryCms.id });
    }
  }, [addCategoryCms.id]);

  // Functions.
  const getCategory = ({ id }) => {
    router.push(
      {
        pathname: '/categories/news/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );

    dispatch(categoryAction.getCategoryCms.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (isAdding) {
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
    <MainContent>
      <Container maxWidth="sm">
        {isAdding ? <h1>Thêm chuyên mục</h1> : <h1>Chỉnh sửa chuyên mục</h1>}

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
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
                    inputProps={{ maxLength: 50 }}
                    error={!!errors.code}
                    helperText={errors.code ? errors.code?.message : ''}
                    inputRef={field.ref}
                  />
                )}
              />

              {isAdding && (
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
                      error={!!errors.site_id}
                      helperText={errors.site_id ? errors.site_id?.message : ''}
                      inputRef={field.ref}
                    >
                      <MenuItem value="1">Mogi</MenuItem>
                      <MenuItem value="2">Mua Bán</MenuItem>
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
                    value={(field.value ? 'true' : 'false') || ''}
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
                    error={!!errors.sort}
                    helperText={errors.sort ? errors.sort?.message : ''}
                    inputRef={field.ref}
                  />
                )}
              />
            </>

            <Button
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              {isAdding ? <>Thêm mới</> : <>Chỉnh sửa</>}
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={() => {
                router.push(`/categories/news/by-parent#id=${anchor || 0}`);
                dispatch(
                  categoryAction.getCategoriesCmsByParentId.request({
                    id: anchor || 0,
                    site_id: 0,
                    status: 1,
                    offset: 0
                  })
                );
              }}
            >
              Quay Lại
            </Button>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default ModifyCategory;
