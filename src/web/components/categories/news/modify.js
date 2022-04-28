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
import { websites } from 'utils';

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
    if (modifyCategoryCms.message.type)
      toast(modifyCategoryCms.message.content);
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
    <MainContent>
      <Container maxWidth="sm">
        {type === 'add' ? (
          <h1>Thêm chuyên mục</h1>
        ) : (
          <h1>Chỉnh sửa chuyên mục</h1>
        )}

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
                      error={!!errors.site_id}
                      helperText={errors.site_id ? errors.site_id?.message : ''}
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
                    value={field?.value || ''}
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
              {type === 'add' ? <>Thêm mới</> : <>Chỉnh sửa</>}
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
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
