import * as yup from 'yup';
import {
  Button,
  InputLabel,
  MenuItem,
  Stack,
  TextField,
  Checkbox,
  FormControlLabel,
  Container,
  FormControl,
  Select
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { Loading } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { postingfieldAction, postingAction } from 'redux/actions';
import { memo, useEffect, useState } from 'react';
import { resources } from 'resources';
import { stringify, parse } from 'query-string';
import styles from 'pages/functions/function.module.scss';
import { yupResolver } from '@hookform/resolvers/yup';
import { TextareaAutosize } from '@mui/base';
import { formatDateTime } from 'utils';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

const defaultSx = { width: 300 };
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const dataTables = [
  {
    value: 'classifieds',
    label: 'Rao vặt'
  },
  {
    value: 'properties',
    label: 'Bất động sản'
  },
  {
    value: 'vehicles',
    label: 'Xe cộ'
  },
  {
    value: 'jobs',
    label: 'Việc làm'
  }
];

const dataTypes = [
  { value: 'int' },
  { value: 'string' },
  { value: 'bool' },
  { value: 'decimal' }
];

const inputTypes = [
  { value: 'checkbox' },
  { value: 'text' },
  { value: 'map' },
  { value: 'currency' },
  { value: 'number' },
  { value: 'upload' },
  { value: 'textarea' },
  { value: 'list' },
  { value: 'tree' }
];

const UIPostingfieldSchema = yup
  .object()
  .shape({
    table_name: yup
      .string()
      .required(resources.postingfield.tableNameIsRequired),
    group_id: yup.string().required(resources.postingfield.groupIdIsRequired),
    parent_id: yup
      .number()
      .nullable()
      .typeError(resources.postingfield.parentIdInvalid),
    disabled_by: yup.number(),
    name: yup.string().required(resources.postingfield.nameIsRequired),
    label: yup.string().required(resources.postingfield.labelIsRequired),
    placeholder: yup.string(),
    tooltip: yup.string(),
    data_type: yup.string().required(resources.postingfield.dataTypeIsRequired),
    input_type: yup
      .string()
      .required(resources.postingfield.inputTypeIsRequired),
    min_value: yup
      .number()
      .nullable()
      .typeError(resources.postingfield.minValueInvalid)
      .max(
        yup.ref('max_value'),
        resources.postingfield.minValueMustLessThanMaxValue
      ),
    max_value: yup
      .number()
      .nullable()
      .typeError(resources.postingfield.maxValueInvalid)
      .min(
        yup.ref('min_value'),
        resources.postingfield.maxValueMustLessThanMinValue
      ),
    min_length: yup
      .number()
      .nullable()
      .typeError(resources.postingfield.minLengthInvalid)
      .max(
        yup.ref('max_length'),
        resources.postingfield.minLengthMustLessThanMaxLength
      ),
    max_length: yup
      .number()
      .nullable()
      .typeError(resources.postingfield.maxLengthInvalid)
      .min(
        yup.ref('min_length'),
        resources.postingfield.maxLengthMustLessThanMinLength
      ),
    pattern: yup.string(),
    data_source: yup.string(),
    suffix: yup.string(),
    sort: yup.number(),
    text_filter: yup.boolean(),
    is_editable: yup.boolean()
  })
  .required();

const UIPostingfield = () => {
  // Init
  const router = useRouter();
  const dispatch = useDispatch();

  const { message, postingfields, loading, postingfield } = useSelector(
    state => state.postingfield
  );
  const [id, setId] = useState(null);

  const { postingGroups } = useSelector(state => state.posting);

  const [isEditPostingfield, setIsEditPostingfield] = useState(false);

  let postingGroupItems = postingGroups.response || [];
  let postingfieldItems = postingfields.items || [];

  // Lấy danh sách Postingfields và danh sách Postings groups
  useEffect(() => {
    dispatch(postingAction.getPostingGroups.request());
    dispatch(postingfieldAction.getPostingfields.request());
  }, []);

  let parentIds = postingfieldItems;
  if (isEditPostingfield) {
    parentIds = postingfieldItems.filter(item => item.id != postingfield._id);
  }

  let disabledBy = [];
  postingfieldItems.forEach(item => {
    if (item.disabled_by != undefined) {
      disabledBy.push(item.disabled_by);
    }
  });

  let disabledByItems = [...new Set(disabledBy)];

  useEffect(() => {
    if (location.hash) {
      setIsEditPostingfield(true);
      const { value, _id } = postingfield;
      const { id } = parse(location.hash, { parseNumbers: true });
      setId(id);
      if (id != _id || !value) {
        dispatch(postingfieldAction.getPostingfieldById.request({ id: id }));
      } else {
        reset({ ...value });
      }
    }
  }, [postingfield]);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(UIPostingfieldSchema),
    mode: 'onBlur',
    defaultValues: {
      table_name: '',
      group_id: '',
      parent_id: null,
      disabled_by: 0,
      name: '',
      label: '',
      placeholder: '',
      tooltip: '',
      data_type: '',
      input_type: '',
      min_value: null,
      max_value: null,
      min_length: null,
      max_length: null,
      pattern: '',
      data_source: '',
      suffix: '',
      sort: 0,
      text_filter: false,
      is_editable: false
    }
  });

  // Functions
  const onSubmit = (data, e) => {
    e.preventDefault();

    if (data.parent_id === 0) {
      data.parent_id = null;
    }

    if (isEditPostingfield) {
      dispatch(postingfieldAction.editPostingfieldById.request({ ...data }));
      dispatch(postingfieldAction.getPostingfieldById.request({ id: id }));
    } else {
      dispatch(postingfieldAction.addPostingfield.request({ ...data }));
    }

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: true
      }
    );
  };

  const onBlurData = () => {
    const data_source = getValues('data_source');
    try {
      if (data_source) {
        JSON.parse(data_source);
        clearErrors('data_source');
      }
    } catch (error) {
      setError('data_source', {
        type: 'error',
        message: resources.postingfield.dataSourceInvalid
      });
    }
  };

  // Show thông báo
  useEffect(() => {
    if (message) {
      toast(message.content, {
        type: message.type,
        onClose: () => dispatch(postingfieldAction.cleanMessage())
      });
    }
  }, [message]);

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <h1>{isEditPostingfield ? 'Cập nhật' : 'Thêm mới'}</h1>
          <br />
          <Container maxWidth="xs">
            <form
              className={styles.formStyle}
              onSubmit={handleSubmit(onSubmit)}
            >
              <Loading loading={loading} />
              <Stack direction="column" spacing={2}>
                <Controller
                  name="table_name"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      select
                      id={name}
                      label="Bảng dữ liệu"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.table_name}
                      helperText={errors.table_name?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    >
                      {dataTables.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="group_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      select
                      id={name}
                      label="Nhóm"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.group_id}
                      helperText={errors.group_id?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    >
                      {postingGroupItems.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="parent_id">Cấp cha</InputLabel>
                  <Controller
                    name="parent_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        labelId="parent_id"
                        label="Cấp cha"
                        sx={defaultSx}
                        id={name}
                        value={value || ''}
                        inputRef={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        error={!!errors.parent_id}
                        helperText={errors.parent_id?.message}
                        MenuProps={MenuProps}
                      >
                        {parentIds.map(option => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel id="disabled_by">Vô hiệu bởi trường</InputLabel>
                  <Controller
                    name="disabled_by"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <Select
                        labelId="disabled_by"
                        label="Vô hiệu bởi trường"
                        sx={defaultSx}
                        id={name}
                        value={value}
                        inputRef={ref}
                        onBlur={onBlur}
                        onChange={onChange}
                        MenuProps={MenuProps}
                      >
                        {disabledByItems.map(option => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <Controller
                  name="name"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Tên trường dữ liệu"
                      type="text"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="label"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Tên nhãn"
                      type="text"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.label}
                      helperText={errors.label?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="placeholder"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextareaAutosize
                      id={name}
                      placeholder="Placeholder"
                      aria-label="minimum height"
                      aria-valuemax={250}
                      minRows={3}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                      style={{ width: 300, border: '1px solid ' }}
                    />
                  )}
                />

                <Controller
                  name="tooltip"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextareaAutosize
                      id={name}
                      placeholder="Tooltip"
                      aria-label="minimum height"
                      minRows={3}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                      style={{ width: 300, border: '1px solid ' }}
                    />
                  )}
                />

                <Controller
                  name="data_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      select
                      id={name}
                      label="Data Type"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.data_type}
                      helperText={errors.data_type?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    >
                      {dataTypes.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.value}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="input_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      select
                      id={name}
                      label="Input Type"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.input_type}
                      helperText={errors.input_type?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    >
                      {inputTypes.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.value}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
                <Controller
                  name="min_value"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Min Value"
                      type="number"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.min_value}
                      helperText={errors.min_value?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
                <Controller
                  name="max_value"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Max Value"
                      type="number"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.max_value}
                      helperText={errors.max_value?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
                <Controller
                  name="min_length"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Min Length"
                      type="number"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.min_length}
                      helperText={errors.min_length?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
                <Controller
                  name="max_length"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Max length"
                      type="number"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.max_length}
                      helperText={errors.max_length?.message}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
                <Controller
                  name="pattern"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Pattern"
                      type="text"
                      value={value}
                      onChange={onChange}
                      inputProps={{ maxLength: 255 }}
                      onBlur={onBlur}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="data_source"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextareaAutosize
                      id={name}
                      placeholder="Data Source"
                      aria-label="minimum height"
                      minRows={3}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlurData}
                      inputRef={ref}
                      style={{ width: 300, border: '1px solid ' }}
                    />
                  )}
                />
                {errors.data_source && (
                  <InputLabel sx={{ fontSize: 14 }} error>
                    {errors.data_source.message}
                  </InputLabel>
                )}

                <Controller
                  name="suffix"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Hậu tố"
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="sort"
                  control={control}
                  render={({
                    field: { onChange, onBlur, value, name, ref }
                  }) => (
                    <TextField
                      id={name}
                      label="Sắp xếp"
                      type="number"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
                <Stack direction="row" spacing={2}>
                  <Controller
                    name="text_filter"
                    control={control}
                    render={({
                      field: { onChange, onBlur, value, name, ref }
                    }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            id={name}
                            checked={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            inputRef={ref}
                            sx={{ width: 50 }}
                          />
                        }
                        label="Text Filter"
                      />
                    )}
                  />
                  <Controller
                    name="is_editable"
                    control={control}
                    render={({
                      field: { onChange, onBlur, value, name, ref }
                    }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            id={name}
                            checked={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            inputRef={ref}
                            sx={{ width: 50 }}
                          />
                        }
                        label="Editable"
                      />
                    )}
                  />
                </Stack>

                {isEditPostingfield && (
                  <>
                    <TextField
                      label="Ngày tạo"
                      value={formatDateTime(postingfield.value.created)}
                      sx={defaultSx}
                      disabled
                    />

                    <TextField
                      label="Người tạo"
                      value={
                        postingfield.value.created_by
                          ? postingfield.value.created_by
                          : 0
                      }
                      sx={defaultSx}
                      disabled
                    />
                    <TextField
                      label="Ngày cập nhật"
                      value={formatDateTime(postingfield.value.updated)}
                      sx={defaultSx}
                      disabled
                    />

                    <TextField
                      label="Người nhật cập nhật"
                      value={
                        postingfield.value.updated_by
                          ? postingfield.value.updated_by
                          : 0
                      }
                      sx={defaultSx}
                      disabled
                    />
                  </>
                )}

                <Stack
                  direction="row"
                  spacing={2}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  <Button
                    style={{ width: '140px' }}
                    type="submit"
                    variant="contained"
                    sx={defaultSx}
                    color="warning"
                    disabled={!isDirty || isSubmitting}
                  >
                    {isEditPostingfield ? 'Cập nhật' : 'Thêm mới'}
                  </Button>
                  <Button
                    style={{ width: '140px' }}
                    variant="contained"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/postingfields',
                          hash: stringify()
                        },
                        null,
                        { shallow: false }
                      );
                    }}
                  >
                    Bỏ qua
                  </Button>
                </Stack>
              </Stack>
            </form>
          </Container>
        </div>
        <br />
      </MainContent>
    </>
  );
};

export default memo(UIPostingfield);
