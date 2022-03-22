import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { DatePicker } from '@mui/lab';
import {
  Backdrop,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import EditorWrapper from 'components/common/editor';
import InfoChip from 'components/common/infochip';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoTemplateAction } from 'redux/actions';
import { ReferTypesDataSource } from 'utils';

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

const defaultDateFormat = 'dd/MM/yyyy';
const minWidth = 224;

export function SeoTemplate({ mode }) {
  const router = useRouter();

  const dispatch = useDispatch();
  const { addSeoTemplate, putSeoTemplate, getSeoTemplate } = useSelector(
    x => x.seoTemplate
  );
  const { result } = getSeoTemplate;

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
      refer_id = 0
    } = parse(location.hash, { parseNumbers: true });
    if (!isEdit) {
      reset({
        ...defaultValues,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id
      });
    } else {
      dispatch(seoTemplateAction.getSeoTemplate.request({ id }));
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
  }, [result]);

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
      toast.success(message);
      setTimeout(() => {
        router.push('./edit#id=' + id);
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
  }

  return (
    <Stack sx={{ mt: 2 }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => router.back()}
        >
          Quay lại
        </Button>
        <h1>{isEdit ? 'Cập nhật' : 'Thêm mới'} SEO template</h1>
      </Stack>
      <br />

      {/* Readonly */}
      <Stack
        sx={{ mb: 2 }}
        gap={2}
        direction="row"
        flexWrap="wrap"
        justifyContent="space-between"
      >
        <TextField
          sx={{ minWidth }}
          label="Trang"
          variant="outlined"
          value={getValues('page_id')}
          disabled
        />
        <TextField
          sx={{ minWidth }}
          label="Chuyên mục"
          variant="outlined"
          value={getValues('category_id')}
          disabled
        />
        <TextField
          sx={{ minWidth }}
          label="Tỉnh / Thành phố"
          variant="outlined"
          value={getValues('city_id')}
          disabled
        />
        <TextField
          sx={{ minWidth }}
          label="Quận / Huyện"
          variant="outlined"
          value={getValues('district_id')}
          disabled
        />
        <FormControl disabled sx={{ minWidth }}>
          <InputLabel>Loại lọc</InputLabel>
          <Select label="Loại lọc" value={getValues('refer_type_id')}>
            {ReferTypesDataSource.map(x => (
              <MenuItem key={x.value} value={x.value}>
                {x.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          sx={{ minWidth }}
          label="Giá trị"
          variant="outlined"
          value={getValues('refer_id')}
          disabled
        />
      </Stack>

      {/* Editable */}
      <form id="form" onSubmit={handleSubmit(onSubmit)}>
        {/* <Loading loading={putPostingFlowField.loading} /> */}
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

        <Stack sx={{ mb: 2, gap: 2 }}>
          <EditorWrapper footer={result?.footer || ''} />
        </Stack>

        <Stack sx={{ mb: 2 }}>
          <Controller
            name="data"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                label="data"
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
            name="macros"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                label="macros"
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

        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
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
              />
            )}
          />

          <Controller
            name="approved_at"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <DatePicker
                label="approved_at"
                inputFormat={defaultDateFormat}
                value={value}
                onChange={onChange}
                renderInput={p => <TextField {...p} />}
              />
            )}
          />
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
      <Stack>
        <Button
          sx={{ maxWidth: 415 }}
          variant="contained"
          color="success"
          disabled={isSubmitting}
          form="form"
          type="submit"
        >
          {isEdit ? 'Áp dụng' : 'Thêm mới'}
        </Button>
      </Stack>
    </Stack>
  );
}
