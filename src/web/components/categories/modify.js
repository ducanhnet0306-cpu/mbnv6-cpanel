import * as yup from 'yup';
import { useEffect, useState } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { categoryAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { CustomButton } from 'components/common';
import { categoryServices } from 'services';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';

const schema = yup
  .object()
  .shape({
    code: yup.string().required(resources.category.codeIsRequired),
    name: yup.string().required(resources.category.nameIsRequired),
    code_url: yup.string().required(resources.category.codeUrlIsRequired),
    sort: yup.number().min(0, resources.category.sortIsInvalid),
    icon_pos: yup
      .string()
      .required('Vị trí không được trống')
      .matches(/\d+:\d+/, resources.category.iconPosIsInvalid)
  })
  .required();

const defaultValues = {
  code: '',
  name: '',
  code_url: '',
  icon_url: '',
  flow_id: 0,
  sort: 0,
  icon_pos: ''
};

const ModifyCategory = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    addCategory,
    editCategory,
    getCategory: { result },
    getCategoryConfig: { getCategoryConfig }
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

  const [parentCate, setParentCate] = useState(null);

  const { id, parent_id } = parse(location.hash, {
    parseNumbers: true
  });

  // Check the action is adding or editing.
  let isAdding = true;

  if (id !== undefined || addCategory.id !== undefined) isAdding = false;

  let anchor = 0;

  if (getCategoryConfig && result?.id !== undefined)
    anchor = getCategoryConfig[result.id]?.parent;

  // Effects.

  // useEffect(() => {
  //   dispatch(categoryAction.getCategoryConfig.request());
  // }, []);

  useEffect(() => {
    if (isAdding && parent_id) {
      categoryServices.getCategory({ id: parent_id }).then(resp => {
        setParentCate(resp.response);
      });
    }
  }, [isAdding]);

  useEffect(() => {
    // Access edit page from category list page.
    if (!isAdding) {
      if (result?.id !== id && addCategory.id === undefined)
        getCategory({ id });

      let iconPosJSON = null;
      if (result?.icon_pos) {
        iconPosJSON = JSON.parse(result.icon_pos);
      }
      const icon_pos = iconPosJSON ? iconPosJSON.x + ':' + iconPosJSON.y : '';
      reset({ ...result, icon_pos });
    }
  }, [result]);

  useEffect(() => {
    const { content, type } = addCategory.message;
    if (type && id === undefined) {
      toast(content, { type });
      cleanMessage();
    }
  }, [addCategory.message.type]);

  useEffect(() => {
    const { type, content } = editCategory.message;
    if (type) {
      toast(content, { type });
      cleanMessage();
    }
  }, [editCategory.message.type]);

  // Functions.
  const cleanMessage = () => dispatch(categoryAction.cleanMessage());

  const getCategory = ({ id }) => {
    dispatch(categoryAction.getCategory.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const iconPos = data.icon_pos.split(':');
    const coordinates = { x: iconPos[0], y: iconPos[1] };
    if (isAdding) {
      let params = parent_id
        ? {
            ...data,
            parent_id,
            code: (parentCate?.code || '') + data.code,
            icon_pos: JSON.stringify(coordinates)
          }
        : { ...data, icon_pos: JSON.stringify(coordinates) };

      dispatch(categoryAction.addCategory.request(params));
      reset(defaultValues);
    } else {
      dispatch(
        categoryAction.editCategory.request({
          id: result.id,
          ...data,
          icon_pos: JSON.stringify(coordinates)
        })
      );
    }
  };

  // Render.
  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Chuyên mục' },
              isAdding
                ? parentCate?.code
                  ? { label: 'Thêm chuyên mục con' }
                  : { label: 'Thêm chuyên mục' }
                : { label: 'Chỉnh sửa chuyên mục' }
            ]}
          />
        }
      >
        <>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              spacing={2}
              divider={<Divider flexItem />}
              sx={{ mt: 2, maxWidth: 500 }}
            >
              <>
                {parent_id && (
                  <Stack spacing={2}>
                    <TextField
                      disabled
                      defaultValue={parent_id}
                      label="ID chuyên mục cấp cha"
                      sx={defaultSx}
                      size={defaultSize}
                    />

                    <TextField
                      disabled
                      label="Mã chuyên mục cấp cha"
                      value={parentCate?.code || ''}
                      onChange={() => void 0}
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  </Stack>
                )}

                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Mã chuyên mục"
                      value={field.value || ''}
                      inputProps={{ maxLength: 10 }}
                      error={!!errors.code}
                      helperText={errors.code ? errors.code?.message : ''}
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Tên chuyên mục"
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="code_url"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Mã URL"
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors.code_url}
                      helperText={
                        errors.code_url ? errors.code_url?.message : ''
                      }
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="icon_url"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Icon URL"
                      value={field.value || ''}
                      inputProps={{ maxLength: 255 }}
                      error={!!errors.icon_url}
                      helperText={
                        errors.icon_url ? errors.icon_url?.message : ''
                      }
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="flow_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      id={field.name}
                      label="Flow ID"
                      value={field.value || ''}
                      error={!!errors.flow_id}
                      helperText={errors.flow_id ? errors.flow_id?.message : ''}
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                    />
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
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />

                <Controller
                  name="icon_pos"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Vị trí"
                      value={field.value || ''}
                      error={!!errors.icon_pos}
                      helperText={
                        errors.icon_pos ? errors.icon_pos?.message : ''
                      }
                      inputRef={field.ref}
                      sx={defaultSx}
                      size={defaultSize}
                      placeholder="Ví dụ: 12:12"
                    />
                  )}
                />
              </>

              <Stack
                direction={'row'}
                justifyContent="space-between"
                spacing={1}
              >
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => {
                    router.back();
                  }}
                />

                <CustomButton
                  content={isAdding ? <>Thêm mới</> : <>Chỉnh sửa</>}
                  type="submit"
                  theme={isAdding ? 'buttonCreateSm' : 'buttonUpdateSm'}
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </>
      </Page>
    </>
  );
};

export default ModifyCategory;
