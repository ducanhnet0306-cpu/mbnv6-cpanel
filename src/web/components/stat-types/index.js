import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { BreadCrumb, Page } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import { CustomButton, NumberInput, Truncate } from 'components/common';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { statTypeAction } from 'redux/actions';
import { parse } from 'query-string';
import { DateTimePicker } from '@mui/lab';
import { defaultDateTimeFormat } from 'utils';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const defaultValues = {
  Name: '',
  is_all: '',
  is_month: '',
  is_week: '',
  is_day: '',
  interval: '',
  description: '',
  next_process: new Date(),
  code: ''
};

const StatType = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const { message, result, addedSuccess } = useSelector(
    state => state.statType
  );
  const onBackToList = () => {
    router.back();
  };

  // Effects.
  useEffect(() => {
    if (location.hash) {
      if (!isAdd) {
        const { id } = parse(location.hash, { parseNumbers: true });
        dispatch(statTypeAction.getStatType.request({ id }));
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
      setValue('next_process', new Date());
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
  const handleClean = () => {
    dispatch(statTypeAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isAdd) {
      dispatch(statTypeAction.addStatType.request(data));
    } else {
      dispatch(statTypeAction.editStatType.request(data));
    }
  };

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { uri: '/stat-types', label: 'Thiếp lập thống kê' },
              { label: isAdd ? 'Thêm mới' : 'Cập nhật' }
            ]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <Controller
              name="Name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="interval"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  sx={defaultSx}
                  label="Interval"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Description"
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              )}
            />

            <Controller
              name="next_process"
              control={control}
              render={({ field }) => (
                <DateTimePicker
                  {...field}
                  label="Next_process"
                  inputFormat={defaultDateTimeFormat}
                  onChange={newDate => field.onChange(newDate)}
                  renderInput={params => (
                    <TextField {...params} size={defaultSize} sx={defaultSx} />
                  )}
                />
              )}
            />

            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Code"
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              )}
            />

            <Stack
              direction="row"
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControlLabel
                control={
                  <Controller
                    name="is_all"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={e => field.onChange(e.target.checked)}
                        inputProps={{ 'aria-label': 'controlled' }}
                        sx={{ width: 50 }}
                      />
                    )}
                  />
                }
                label="is_all"
              />

              <FormControlLabel
                control={
                  <Controller
                    name="is_month"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={e => field.onChange(e.target.checked)}
                        inputProps={{ 'aria-label': 'controlled' }}
                        sx={{ width: 50 }}
                      />
                    )}
                  />
                }
                label="is_month"
              />

              <FormControlLabel
                control={
                  <Controller
                    name="is_week"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={e => field.onChange(e.target.checked)}
                        inputProps={{ 'aria-label': 'controlled' }}
                        sx={{ width: 50 }}
                      />
                    )}
                  />
                }
                label="is_week"
              />

              <FormControlLabel
                control={
                  <Controller
                    name="is_day"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={e => field.onChange(e.target.checked)}
                        inputProps={{ 'aria-label': 'controlled' }}
                        sx={{ width: 50 }}
                      />
                    )}
                  />
                }
                label="is_day"
              />
            </Stack>

            <Stack
              spacing={defaultSpacing}
              direction="row"
              mt={3}
              justifyContent="space-between"
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Lưu'}
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
                type="submit"
                disabled={!isDirty || isSubmitting}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default StatType;
