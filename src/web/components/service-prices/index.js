import { DatePicker } from '@mui/lab';
import {
  TextField,
  FormControlLabel,
  Select,
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  Stack,
  Box
} from '@mui/material';
import { NumberInput, BackdropLoading } from 'components/common';
import CustomButton from 'components/common/custom-button';
import { BreadCrumb, Page } from 'components/layout/common';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { serviceAction, servicePriceAction } from 'redux/actions';
import { resources } from 'resources';
import { defaultDateFormat, defaultDateMask } from 'utils';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { yupResolver } from '@hookform/resolvers/yup';

const transformForNumber = (currentValue, originalValue) => {
  return originalValue === '' ? 0 : currentValue;
};

const defaultSize = 'small';
const defaultSx = { maxWidth: 500, background: 'white' };

const formDefaultValues = {
  service_id: 0,
  amount: 0,
  unit: 0,
  plus: 0,
  plus_fixed: 0,
  discount: 0,
  discount_fixed: 0,
  quantity_from: 0,
  quantity_to: 0,
  start_date: new Date(),
  end_date: new Date(),
  enabled: false
};
const schema = yup.object().shape({
  service_id: yup.number(),
  amount: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  unit: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  plus: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  plus_fixed: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  discount: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  discount_fixed: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  quantity_from: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  quantity_to: yup
    .number()
    .transform((currentValue, originalValue) =>
      transformForNumber(currentValue, originalValue)
    ),
  start_date: yup
    .date()
    .nullable()
    .typeError(resources.servicePrice.startDateIsInvalid)
    .max(yup.ref('end_date'), 'Ngày bắt đầu không được lớn hơn ngày kết thúc'),
  end_date: yup
    .date()
    .nullable()
    .typeError(resources.servicePrice.endDateIsInvalid)
    .min(
      yup.ref('start_date'),
      'Ngày kết thúc không được nhỏ hơn ngày bắt đầu'
    ),
  enabled: yup.bool()
});
const ServicePricesSub = ({ isEdit }) => {
  // Init.
  const dispatch = useDispatch();
  const router = useRouter();
  const [servicePriceId, setServicePriceId] = useState(undefined);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Get Data.
  const { servicePrice, updateState, message } = useSelector(
    state => state.servicePrice
  );
  const { allServices: servicePackages } = useSelector(s => s.service);

  const { loading: getting, result } = servicePrice;
  const { loading: updating, message: resultOfUpdate } = updateState;

  // Handle Page.

  useEffect(() => {
    if (location.hash) {
      let { id } = parse(location.hash);
      if (isEdit) {
        setServicePriceId(id);
        dispatch(servicePriceAction.getServicePriceById.request({ id: id }));
      } else {
        setValue('service_id', id);
      }
    }
  }, []);

  useEffect(() => {
    if (servicePackages.length === 0) {
      dispatch(serviceAction.getAllServices.request());
    }
  }, [servicePackages.length]);

  useEffect(() => {
    if (message?.type !== undefined) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(servicePriceAction.clearAllMessage());
    }
  }, [message]);

  useEffect(() => {
    if (resultOfUpdate?.type !== undefined) {
      let { type, content } = resultOfUpdate;
      toast(content, { type });
      dispatch(servicePriceAction.clearAllMessage());
    }
  }, [resultOfUpdate]);

  useEffect(() => {
    if (result) {
      if (result.id == servicePriceId) {
        reset(result);
      }
    }
  }, [result]);

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isEdit) {
      dispatch(
        servicePriceAction.updateServicePrice.request({
          ...data,
          id: servicePriceId
        })
      );
    } else {
      dispatch(servicePriceAction.createServicePrice.request(data));
      // set default for form
      data = {
        ...formDefaultValues,
        service_id: data.service_id
      };
      reset(data);
    }
  };
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[
            { label: 'Bảng giá' },
            { label: isEdit ? 'Chỉnh sửa' : 'Thêm mới' }
          ]}
        />
      }
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ maxWidth: 500 }}>
          <BackdropLoading loading={getting} />
          <br />
          <Stack direction="column" spacing={2}>
            <Controller
              name="service_id"
              control={control}
              render={({ field }) => (
                <FormControl
                  size={defaultSize}
                  sx={defaultSx}
                  disabled={isEdit}
                >
                  <InputLabel id="service_id_label">service_id</InputLabel>
                  <Select
                    {...field}
                    label="service_id"
                    labelId="service_id_label"
                  >
                    {servicePackages.map(service => (
                      <MenuItem key={service.id} value={service.id}>
                        {service.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  label="amount"
                  isCurrency
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <Controller
              name="unit"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="unit"
                  error={!!errors.unit}
                  helperText={errors.unit?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <Stack direction="row" spacing={1}>
              <Controller
                name="plus"
                control={control}
                render={({ field }) => (
                  <NumberInput
                    {...field}
                    style={{ flex: 1 }}
                    label="plus"
                    isCurrency
                    error={!!errors.plus}
                    helperText={errors.plus?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
              <Controller
                name="plus_fixed"
                control={control}
                render={({ field }) => (
                  <NumberInput
                    {...field}
                    style={{ flex: 1 }}
                    label="plus_fixed"
                    isCurrency
                    error={!!errors.plus_fixed}
                    helperText={errors.plus_fixed?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
            </Stack>
            <Stack direction="row" spacing={1}>
              <Controller
                name="discount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    style={{ flex: 1 }}
                    label="discount"
                    error={!!errors.discount}
                    helperText={errors.discount?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
              <Controller
                name="discount_fixed"
                control={control}
                render={({ field }) => (
                  <NumberInput
                    {...field}
                    style={{ flex: 1 }}
                    label="discount_fixed"
                    isCurrency
                    error={!!errors.discount_fixed}
                    helperText={errors.discount_fixed?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
            </Stack>
            <Stack direction="row" spacing={1}>
              <Controller
                name="quantity_from"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    style={{ flex: 1 }}
                    label="quantity_from"
                    error={!!errors.quantity_from}
                    helperText={errors.quantity_from?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
              <Controller
                name="quantity_to"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    style={{ flex: 1 }}
                    label="quantity_to"
                    error={!!errors.quantity_to}
                    helperText={errors.quantity_to?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
            </Stack>
            <Stack direction="row" spacing={1}>
              <Controller
                name="start_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="start_date"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    renderInput={params => (
                      <TextField
                        {...params}
                        style={{ flex: 1 }}
                        error={!!errors.start_date}
                        helperText={errors.start_date?.message}
                        size={defaultSize}
                        sx={defaultSx}
                      />
                    )}
                  />
                )}
              />
              <Controller
                name="end_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="end_date"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    renderInput={params => (
                      <TextField
                        {...params}
                        style={{ flex: 1 }}
                        error={!!errors.end_date}
                        helperText={errors.end_date?.message}
                        size={defaultSize}
                        sx={defaultSx}
                      />
                    )}
                  />
                )}
              />
            </Stack>
            <Controller
              name="enabled"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label="enabled"
                />
              )}
            />
            <BackdropLoading loading={getting || updating} />
            <Stack direction="row" justifyContent="space-between">
              <CustomButton
                theme="buttonBackSm"
                content="Quay lại"
                onClick={() => router.back()}
              />
              <CustomButton
                theme={isEdit ? 'buttonUpdateSm' : 'buttonCreateSm'}
                content={isEdit ? 'Cập nhật' : 'Thêm mới'}
                type="submit"
                disabled={(!isDirty && isEdit) || getting || updating}
              />
            </Stack>
          </Stack>
        </Box>
      </form>
    </Page>
  );
};

export { ServicePricesSub };
