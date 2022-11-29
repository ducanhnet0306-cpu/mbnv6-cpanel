import * as yup from 'yup';
import { useEffect } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { cacheAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import Head from 'next/head';

const defaultValues = {
  code: '',
  name: '',
  cache_type: '',
  cache_param: '',
  description: '',
  roles: '',
  used_by: '',
  used_command: '',
  created_by: '',
  updated_by: ''
};

const CacheSchema = yup
  .object()
  .shape({
    code: yup.string().required(resources.cache.cacheCodeIsRequired),
    cache_param: yup.object().typeError(resources.cache.cacheParamIsJson)
  })
  .required();

const defaultSx = { width: '100%', background: 'white' };
const defaultSpacing = 2;

const Cache = ({ isAdd }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, message, addedSuccess } = useSelector(state => state.cache);

  const pageTitle = isAdd
    ? resources.cache.addPageTitle
    : resources.cache.updatePageTitle;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(CacheSchema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      if (!isAdd) {
        const { id } = parse(location.hash, { parseNumbers: true });
        getCache(id);
      }
    }
  }, []);

  useEffect(() => {
    if (result) {
      reset({ ...result });
    }
    if (isAdd) {
      reset({ ...defaultValues, ...null });
    }
  }, [result]);

  useEffect(() => {
    if (addedSuccess) {
      reset({ ...defaultValues, ...null });
    }
  }, [addedSuccess]);
  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Functions.
  const getCache = id => {
    dispatch(cacheAction.getCache.request({ id }));
  };

  const handleClean = () => {
    dispatch(cacheAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    const cache_param = JSON.stringify(data.cache_param);
    if (isAdd) {
      dispatch(cacheAction.addCache.request({ ...data, cache_param }));
    } else {
      dispatch(cacheAction.editCache.request({ ...data, cache_param }));
    }
  };

  // Render.
  return (
    <>
      <Head>
        <title>{`Cache | ${pageTitle} Cache`}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Cache' }, { label: `${pageTitle}` }]}
          />
        }
      >
        <Container maxWidth="sm">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing} divider={<Divider flexItem />}>
              <>
                <Controller
                  name="code"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="code"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.code}
                      helperText={errors.code?.message}
                      inputRef={ref}
                      sx={defaultSx}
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
                      inputProps={{ maxLength: 256 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="cache_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="cache_type"
                      value={value}
                      inputProps={{ maxLength: 10 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="cache_param"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="cache_param"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      error={!!errors.cache_param}
                      helperText={errors.cache_param?.message}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="description"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="description"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="roles"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="roles"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="used_by"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="used_by"
                      value={value}
                      inputProps={{ maxLength: 36 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="used_command"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="used_command"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
              </>

              <Stack
                direction={'row'}
                spacing={defaultSpacing}
                justifyContent="space-between"
              >
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => router.back()}
                />

                <CustomButton
                  content={pageTitle}
                  type="submit"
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

export default Cache;
