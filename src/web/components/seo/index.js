import { v4 as uuid } from 'uuid';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePicker } from '@mui/lab';
import {
  Backdrop,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';
import { Loading, CustomButton } from 'components/common';
import InfoChip from 'components/common/infochip';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoAction } from 'redux/actions';
import { resources } from 'resources';
import { ReferTypeConst } from 'services';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';
import EditorWrapper from './editor';
import { InfoSeo } from './info-seo';
import { BreadCrumb, Page } from 'components/layout/common';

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
  is_inherited: false
};
const schema = yup
  .object({
    sort: yup.number().typeError(resources.common.sortIsInvalid),
    weight: yup.number().typeError(resources.common.weightIsInvalid)
  })
  .required();
const defaultDateFormat = 'dd/MM/yyyy';
const minWidth = 224;

const refer_type_id = ReferTypeConst.POSTS;

export function Seo({ mode }) {
  const router = useRouter();

  const handleChange = (event, field) => {
    const { id } = result;
    const is_approved = event.target.checked;
    dispatch(seoAction.putSeoApprove.request({ id, is_approved }));

    field.onChange(event);
  };

  const dispatch = useDispatch();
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
      refer_id = 0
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
      toast.error(message);
    }
  }, [getSeo.loading]);

  // Handle error of addSeo action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addSeo;
    if (!loading && type) {
      toast.error(message);
      setTimeout(() => {
        router.back();
      }, 10);
    }
  }, [addSeo.loading]);

  // Handle error of putSeo action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = putSeo;
    if (!loading && type) {
      toast.error(message);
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
      toast.success('Cập nhật thành công');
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
      return;
    }
  };

  if (isEdit) {
    if (getSeo.loading) {
      return (
        <Backdrop
          sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
          open
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      );
    }
    if (!result) {
      return '';
    }
  } else {
    return <Loading loading />;
  }

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[isEdit ? { label: 'Cập nhật' } : { label: 'Thêm mới' }]}
        />
      }
    >
      <Stack sx={{ mt: 2 }}>
        <br />

        {/* Info */}
        <Stack
          sx={{ mb: 2 }}
          gap={2}
          direction="row"
          flexWrap="wrap"
          justifyContent="center"
        >
          <InfoSeo mode={mode} />
        </Stack>

        {/* Editable */}
        <form id="form" onSubmit={handleSubmit(onSubmit)}>
          {/* <Loading loading={putPostingFlowField.loading} /> */}
          <Stack sx={{ mb: 2 }}>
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
                    />
                  }
                  label="Kế thừa"
                />
              )}
            />
          </Stack>
          {!getValues('is_inherited') && (
            <>
              <Stack sx={{ mb: 2 }}>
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
                      multiline
                      minRows={3}
                    />
                  )}
                />
              </Stack>
              <Stack sx={{ mb: 2 }}>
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
                      multiline
                      minRows={3}
                    />
                  )}
                />
              </Stack>
            </>
          )}
          <Stack sx={{ mb: 2 }}>
            <Controller
              name="name"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="name"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  multiline
                  minRows={3}
                />
              )}
            />
          </Stack>
          <Stack sx={{ mb: 2 }}>
            <Controller
              name="url"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="url"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  multiline
                  minRows={3}
                />
              )}
            />
          </Stack>
          <Stack sx={{ mb: 2 }}>
            <Controller
              name="anchor_text"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="anchor_text"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  multiline
                  minRows={3}
                />
              )}
            />
          </Stack>

          {!getValues('is_inherited') && (
            <>
              <Stack sx={{ mb: 2 }}>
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
                      multiline
                      minRows={3}
                    />
                  )}
                />
              </Stack>
              <Stack sx={{ mb: 2 }}>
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
                      multiline
                      minRows={3}
                    />
                  )}
                />
              </Stack>
            </>
          )}

          <Stack spacing={2} sx={{ mb: 2 }} direction="row">
            <Controller
              name="sort"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  inputProps={{
                    min: 0
                  }}
                  type="number"
                  id={name}
                  label="Sort"
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  error={!!errors.sort}
                  helperText={errors.sort ? errors.sort?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="weight"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  inputProps={{
                    min: 0
                  }}
                  type="number"
                  id={name}
                  label="Weight"
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  error={!!errors.weight}
                  helperText={errors.weight ? errors.weight?.message : ''}
                  inputRef={ref}
                />
              )}
            />
          </Stack>
          {!getValues('is_inherited') && (
            <Stack sx={{ mb: 2, gap: 2 }}>
              <EditorWrapper
                refer_id={result?.id}
                refer_type_id={refer_type_id}
                footer={result?.footer || ''}
              />
            </Stack>
          )}

          <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
            <Controller
              name="popular"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <FormControlLabel
                  control={<Checkbox onChange={onChange} checked={value} />}
                  label="popular"
                />
              )}
            />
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
        </form>

        {isEdit && (
          <>
            {/* Info */}
            <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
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

        {/* Action */}
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={() => router.back()}
          />

          <CustomButton
            content="Áp dụng"
            disabled={isSubmitting}
            form="form"
            type="submit"
          />
        </Stack>
      </Stack>
    </Page>
  );
}
