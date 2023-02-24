import {
  Checkbox,
  fabClasses,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import { BreadCrumb, Box, Page } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  CustomButton,
  CollapseListItem,
  SelectFilter,
  NumberInput
} from 'components/common';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { serviceOffersAction } from 'redux/actions';
import { parse } from 'query-string';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const servicesOptions = [
  { label: 'Tin nổi bật', value: 16 },
  { label: 'Vip đặc biệt', value: 8 },
  { label: 'Vip 1', value: 4 },
  { label: 'Vip 2', value: 2 },
  { label: 'Vip 3', value: 1 },
  { label: 'Tin thường', value: 128 }
];

const quantityDateOptions = [
  { label: '3 ngày', value: 3 },
  { label: '7 ngày', value: 7 },
  { label: '10 ngày', value: 10 },
  { label: '15 ngày', value: 15 },
  { label: '30 ngày', value: 30 },
  { label: '60 ngày', value: 60 },
  { label: '90 ngày', value: 90 }
];

const formDefaultValues = {
  name: '',
  service_id: '',
  quantity: '',
  offer_service_id: '',
  offer_quantity: '',
  offer_discount_amount: '',
  offer_discount_percent: '',
  offer_amount: '',
  description: '',
  sort: ''
};

const schema = yup.object().shape({
  name: yup.string().nullable().required('Bạn chưa điền tên dịch vụ'),
  service_id: yup.number().typeError('Bạn chưa chọn dịch vụ'),
  quantity: yup.number().typeError('Bạn chưa chọn số ngày'),
  offer_discount_percent: yup
    .number()
    .typeError('Bạn chưa nhập giá trị phần trăm giảm')
    .max(99, 'Giá trị phần trăm giảm không được vượt quá 99%')
    .min(0, 'Giá trị mã thưởng phải lớn hơn hoặc bằng 0%')
});

const ServiceOffers = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { message, serviceOffer } = useSelector(state => state.serviceOffers);
  const onBackToList = () => {
    router.back();
  };

  // Effects.
  useEffect(() => {
    if (location.hash) {
      if (!isAdd) {
        const { id } = parse(location.hash, { parseNumbers: true });
        dispatch(serviceOffersAction.getServiceOffersDetail.request({ id }));
      }
    }
  }, []);

  useEffect(() => {
    if (serviceOffer) {
      reset(serviceOffer);
    }
  }, [serviceOffer]);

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
    dispatch(serviceOffersAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isAdd) {
      dispatch(serviceOffersAction.addServiceOffers.request(data));
    } else {
      dispatch(serviceOffersAction.editServiceOffers.request(data));
    }
  };

  console.log(serviceOffer);

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { uri: '/service-offers', label: 'Offer Dịch vụ' },
              { label: isAdd ? 'Thêm mới' : 'Cập nhật' }
            ]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên dịch vụ"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <FormControl sx={defaultSx}>
              <Controller
                name="service_id"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Dịch vụ"
                    dataSource={servicesOptions}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors?.service_id}
                    errorMessage={
                      errors.service_id ? errors.service_id?.message : ''
                    }
                  />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="quantity"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Số ngày"
                    dataSource={quantityDateOptions}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="offer_service_id"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Dịch vụ offer"
                    dataSource={servicesOptions}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="offer_quantity"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Số ngày offer"
                    dataSource={quantityDateOptions}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

            <Controller
              name="offer_discount_amount"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  sx={defaultSx}
                  label="Số tiền giảm"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="offer_discount_percent"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  sx={defaultSx}
                  label="Phần trăm giảm"
                  size={defaultSize}
                  error={!!errors.offer_discount_percent}
                  helperText={errors.offer_discount_percent?.message}
                />
              )}
            />

            <Controller
              name="offer_amount"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  sx={defaultSx}
                  label="Số tiền"
                  size={defaultSize}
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
                  label="Mô tả"
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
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
                  sx={defaultSx}
                  label="Sort"
                  size={defaultSize}
                  error={!!errors.create_quantity}
                  helperText={errors.create_quantity?.message}
                />
              )}
            />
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

export default ServiceOffers;
