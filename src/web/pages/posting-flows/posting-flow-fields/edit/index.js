import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { parse } from 'query-string';
import {
  Stack,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
  TextField,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { postingFlowFieldAction } from 'redux/actions';
import { InputTypeDataSouce } from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { Loading } from 'components/common';
import InfoChip from 'components/common/infochip';

// Schema
const numberSchema = yup
  .number()
  .transform((currentValue, originalValue) =>
    originalValue === '' ? null : currentValue
  )
  .nullable()
  .typeError('Phải là số');

const schema = yup
  .object()
  .shape({
    label: yup.string(),
    placeholder: yup.string(),
    tooltip: yup.string(),
    data_source: yup.string(),
    min_value: numberSchema,
    max_value: numberSchema,
    sort: numberSchema
  })
  .required();

// Define form value
const defaultValues = {
  flow_id: 0,
  field_id: 0,
  label: '',
  placeholder: '',
  tooltip: '',
  suggest: '',
  data_source: '',
  is_required: true,
  is_min_value: true,
  is_max_value: true,
  is_min_length: true,
  is_max_length: true,
  is_pattern: true,
  is_hidden: true,
  input_type: '',
  is_editable: true,
  sort: 0,
  created_by: 0,
  updated_by: 0,
  created: '',
  updated: ''
};

// Main
function PostingFlowFieldEdit() {
  // state
  const router = useRouter();

  const dispatch = useDispatch();

  const { getPostingFlowField, putPostingFlowField } = useSelector(
    x => x.postingFlowField
  );

  const { result: postingFlowField } = getPostingFlowField;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues
  });

  // effect

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });
    dispatch(postingFlowFieldAction.getPostingFlowField.request({ id }));
    return () => dispatch(postingFlowFieldAction.resetState);
  }, [router]);

  // Handle initial data successfully
  useEffect(() => {
    if (postingFlowField) {
      reset({ ...postingFlowField });
    }
  }, [postingFlowField]);

  // Handle error of getPostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getPostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getPostingFlowField.loading]);

  // Handle error of putPostingFlowField action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = putPostingFlowField;
    if (!loading && type) {
      toast.error(message);
    }
  }, [putPostingFlowField.loading]);

  // Handle success of putPostingFlowField action
  useEffect(() => {
    const { result } = putPostingFlowField;
    if (result) {
      const { message } = result;
      toast.success(message);
      dispatch(
        postingFlowFieldAction.getPostingFlowField.request({
          id: postingFlowField.id
        })
      );
    }
  }, [putPostingFlowField.result]);

  // function

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = { ...data };
    buildParams.id = postingFlowField.id;
    buildParams.field_id = postingFlowField.field_id;
    dispatch(postingFlowFieldAction.putPostingFlowField.request(buildParams));
  };

  // Nothing when flowfield is not exists
  if (!postingFlowField) {
    return '';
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
        <h1>{postingFlowField.label} - Chỉnh sửa luồng của trường dữ liệu</h1>
      </Stack>
      <br />

      {/* Readonly */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <TextField
          sx={{ minWidth: 224 }}
          label="Bảng"
          variant="outlined"
          value={postingFlowField.table_name}
          disabled
        />
        <TextField
          sx={{ minWidth: 224 }}
          label="Nhóm"
          variant="outlined"
          value={postingFlowField.group_name}
          disabled
        />
        <TextField
          sx={{ minWidth: 224 }}
          label="Cấp cha"
          variant="outlined"
          value={postingFlowField.parent_table_name}
          disabled
        />
        <TextField
          sx={{ minWidth: 224 }}
          label="Tên trường dữ liệu"
          variant="outlined"
          value={postingFlowField.name}
          disabled
        />
        <TextField
          sx={{ minWidth: 224 }}
          label="Kiểu dữ liệu"
          variant="outlined"
          value={postingFlowField.data_type}
          disabled
        />
      </Stack>

      {/* Editable */}
      <form id="edit-form" onSubmit={handleSubmit(onSubmit)}>
        <Loading loading={putPostingFlowField.loading} />
        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
          <Controller
            name="label"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Tên nhãn"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
              />
            )}
          />
          <Controller
            name="input_type"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <FormControl sx={{ minWidth: 224 }}>
                <InputLabel>Input type</InputLabel>
                <Select
                  label="Input type"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                >
                  {InputTypeDataSouce.map(x => (
                    <MenuItem key={x.value} value={x.value}>
                      {x.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
          <Controller
            name="sort"
            control={control}
            render={({ field: { onChange, onBlur, value, ref, name } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Sắp xếp"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
                error={!!errors[name]}
                helperText={errors[name]?.message}
              />
            )}
          />
          <Controller
            name="min_value"
            control={control}
            render={({ field: { onChange, onBlur, value, ref, name } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Min value"
                onChange={onChange}
                onBlur={onBlur}
                value={value || ''}
                inputRef={ref}
                error={!!errors[name]}
                helperText={errors[name]?.message}
              />
            )}
          />
          <Controller
            name="max_value"
            control={control}
            render={({ field: { onChange, onBlur, value, ref, name } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Max value"
                onChange={onChange}
                onBlur={onBlur}
                value={value || ''}
                inputRef={ref}
                error={!!errors[name]}
                helperText={errors[name]?.message}
              />
            )}
          />
        </Stack>
        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
          <Controller
            name="placeholder"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Placeholder"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
                multiline
              />
            )}
          />

          <Controller
            name="tooltip"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Tooltip"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
                multiline
              />
            )}
          />

          <Controller
            name="suggest"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Gợi ý"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
                multiline
              />
            )}
          />

          <Controller
            name="data_source"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                sx={{ minWidth: 224 }}
                label="Data source"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
                multiline
              />
            )}
          />
        </Stack>

        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
          <Controller
            name="is_required"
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
                label="Yêu cầu nhập"
              />
            )}
          />

          <Controller
            name="is_min_value"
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
                label="Yêu cầu kiểm tra giá trị nhỏ nhất"
              />
            )}
          />

          <Controller
            name="is_max_value"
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
                label="Yêu cầu kiểm tra giá trị lớn nhất"
              />
            )}
          />

          <Controller
            name="is_min_length"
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
                label="Yêu cầu kiểm tra độ dài tối thiểu"
              />
            )}
          />
          <Controller
            name="is_max_length"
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
                label="Yêu cầu kiểm tra độ dài tối đa"
              />
            )}
          />
          <Controller
            name="is_pattern"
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
                label="Yêu cầu kiểm tra pattern"
              />
            )}
          />
          <Controller
            name="is_hidden"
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
                label="Ẩn hiển thị"
              />
            )}
          />

          <Controller
            name="is_editable"
            control={control}
            render={({ field: { onChange, onBlur, value = false, ref } }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={onChange}
                    checked={value}
                    inputRef={ref}
                  />
                }
                label="Cho phép chỉnh sửa"
              />
            )}
          />
        </Stack>
      </form>

      {/* Info */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <InfoChip
          label="tạo"
          created_by={postingFlowField.created_by}
          createddate={postingFlowField.created}
        />

        <InfoChip
          label="cập nhật"
          created_by={postingFlowField.updated_by}
          createddate={postingFlowField.updated}
        />
      </Stack>

      {/* Action */}
      <Stack>
        <Button
          sx={{ maxWidth: 415 }}
          variant="contained"
          color="success"
          disabled={!isDirty || isSubmitting}
          form="edit-form"
          type="submit"
        >
          Áp dụng
        </Button>
      </Stack>
    </Stack>
  );
}

export default PostingFlowFieldEdit;
