import {
  Button,
  Box,
  Checkbox,
  FormControl,
  InputLabel,
  Stack,
  TextField,
  Select,
  MenuItem,
  FormControlLabel,
  Breadcrumbs,
  Chip,
  CircularProgress,
  Backdrop
} from '@mui/material';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { filterAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { resources } from 'resources';
import { parse } from 'query-string';
import { MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';
const createInvalidLengthMessage = (length, limit) => {
  return (
    resources.filter.stringLengthIs +
    length +
    resources.filter.maxLengthInvalid +
    limit
  );
};
const schema = yup
  .object({
    id: yup.number(),
    parent_id: yup.number(),
    code: yup
      .string()
      .required(resources.filter.codeIsRequired)
      .max(150, object => {
        return createInvalidLengthMessage(object.value.length, 150);
      }),
    name: yup
      .string()
      .required(resources.filter.nameIsRequired)
      .max(150, object => {
        return createInvalidLengthMessage(object.value.length, 150);
      }),
    label: yup
      .string()
      .required(resources.filter.labelIsRequired)
      .max(100, object => {
        return createInvalidLengthMessage(object.value.length, 100);
      }),
    suffix: yup.string().max(100, object => {
      return createInvalidLengthMessage(object.value.length, 100);
    }),
    field_name: yup.string().max(100, object => {
      return createInvalidLengthMessage(object.value.length, 100);
    }),
    data_source: yup.string(),
    input_type: yup.string(),
    publish: yup.bool(),
    inline: yup.bool(),
    hidden: yup.bool(),
    text_filter: yup.bool(),
    step_necessary: yup
      .number()
      .min(0, 'Bước nhảy không được nhỏ hơn 0')
      .transform((currentValue, originalValue) => {
        return originalValue === '' ? 0 : currentValue;
      })
  })
  .required();

const inputTypes = [
  {
    name: 'tree'
  },
  {
    name: 'slider'
  },
  {
    name: 'list'
  },
  {
    name: 'checkbox'
  }
];
const UpdateFilter = () => {
  const dispatch = useDispatch();
  const { filters, filter, message, loading } = useSelector(
    state => state.filter
  );
  const [filterId, setFilterId] = useState(0);
  const router = useRouter();
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      id: filter.id,
      parent_id: filter.parent_id,
      code: filter.code,
      name: filter.name,
      label: filter.label,
      suffix: filter.suffix,
      field_name: filter.field_name,
      data_source: filter.data_source,
      input_type: filter.input_type,
      publish: filter.publish,
      inline: filter.inline,
      hidden: filter.hidden,
      text_filter: filter.text_filter,
      step_necessary: filter.step_necessary
    }
  });

  const onSubmit = e => {
    e.preventDefault();

    if (filterId > 0) {
      handleSubmit(updateFilterHandler)();
    } else {
      handleSubmit(addFilterHandler)();
    }
  };

  const addFilterHandler = params => {
    dispatch(
      filterAction.addFilter.request({
        ...params,
        data_source:
          params.data_source !== undefined &&
          params.data_source !== null &&
          params.data_source.trim() !== ''
            ? params.data_source
            : null
      })
    );
  };

  const updateFilterHandler = params => {
    dispatch(
      filterAction.updateFilter.request({
        ...params,
        data_source:
          params.data_source !== undefined &&
          params.data_source !== null &&
          params.data_source.trim() !== ''
            ? params.data_source
            : null
      })
    );
  };

  useEffect(() => {
    dispatch(filterAction.cleanData());
    dispatch(filterAction.getFilters.request({ keyword: '' }));
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      setValue('id', id);
      setFilterId(id);
      dispatch(filterAction.getFilter.request({ id: id }));
    }
  }, []);

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
    ) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(filterAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    reset({ ...filter });
  }, [filter]);

  return (
    <Box m={4} style={{ textAlign: 'center' }}>
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="< Quay lại" onClick={() => router.back()} />
      </Breadcrumbs>
      {filterId === 0 && <h2>Thêm mới bộ lọc</h2>}
      {filterId > 0 && <h2>Chỉnh sửa bộ lọc</h2>}
      <br />
      <form onSubmit={onSubmit}>
        <Stack spacing={3} style={{ margin: 'auto', width: 500 }}>
          {filterId > 0 && (
            <FormControl>
              <Controller
                name="id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    id={name}
                    label="ID"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    disabled
                    inputRef={ref}
                  />
                )}
              />
            </FormControl>
          )}
          <FormControl>
            <Controller
              name="parent_id"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  select
                  id={name}
                  label="Cấp cha"
                  value={filters.length > 0 ? value : ''}
                  onBlur={onBlur}
                  onChange={onChange}
                  error={!!errors.parent_id}
                  helperText={errors.parent_id?.message}
                  inputRef={ref}
                >
                  <MenuItem key={0} value={0}>
                    ...
                  </MenuItem>
                  {filters.map(
                    filter =>
                      filterId !== filter.id && (
                        <MenuItem key={filter.id} value={filter.id}>
                          {filter.name}
                        </MenuItem>
                      )
                  )}
                </TextField>
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã"
                  variant="outlined"
                  size="small"
                  error={!!errors.code}
                  helperText={errors.code ? errors.code?.message : ''}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên"
                  variant="outlined"
                  size="small"
                  error={!!errors.name}
                  helperText={errors.name ? errors.name?.message : ''}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="label"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Nhãn"
                  variant="outlined"
                  size="small"
                  error={!!errors.label}
                  helperText={errors.label ? errors.label?.message : ''}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="suffix"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Hậu tố"
                  variant="outlined"
                  size="small"
                  error={!!errors.suffix}
                  helperText={errors.suffix ? errors.suffix?.message : ''}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="field_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Trường dữ liệu"
                  variant="outlined"
                  size="small"
                  error={!!errors.field_name}
                  helperText={
                    errors.field_name ? errors.field_name?.message : ''
                  }
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="step_necessary"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Bước nhảy"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.step_necessary}
                  helperText={errors.step_necessary?.message}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="data_source"
              control={control}
              render={({ field: { value, name, ref, onBlur, onChange } }) => (
                <TextField
                  id={name}
                  value={value === undefined || value === null ? '' : value}
                  inputRef={ref}
                  onBlur={onBlur}
                  onChange={onChange}
                  multiline
                  rows={5}
                  label="Data Source"
                  style={{ height: 170, width: 500 }}
                />
              )}
            />
          </FormControl>
          <FormControl>
            <InputLabel id="input_type_label">Loại</InputLabel>
            <Controller
              name="input_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="input_type_label"
                  label="Loại"
                  variant="outlined"
                  size="small"
                >
                  {inputTypes.map(type => (
                    <MenuItem key={type.name} value={type.name}>
                      {type.name}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="publish"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      id={name}
                      checked={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                    />
                  }
                  label="Hiệu lực"
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="inline"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      id={name}
                      checked={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                    />
                  }
                  label="Hiển thị trang"
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="hidden"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      id={name}
                      checked={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                    />
                  }
                  label="Ẩn hiển thị"
                />
              )}
            />
          </FormControl>
          <FormControl>
            <Controller
              name="text_filter"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      id={name}
                      checked={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                    />
                  }
                  label="Cho lọc nhanh"
                />
              )}
            />
          </FormControl>
        </Stack>
        <br />
        <Stack
          spacing="60%"
          direction="row"
          style={{ margin: 'auto', width: 500 }}
        >
          <Button
            style={{ width: 100 }}
            variant="contained"
            size="small"
            onClick={() => router.back()}
          >
            Bỏ qua
          </Button>
          <Button
            style={{ width: 100 }}
            variant="contained"
            size="small"
            type="Submit"
          >
            Cập nhật
          </Button>
        </Stack>
      </form>
    </Box>
  );
};

export default UpdateFilter;
