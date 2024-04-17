import { yupResolver } from '@hookform/resolvers/yup';
import { FormControl, Stack, TextField } from '@mui/material';
import { CustomButton, SelectFilter } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { ReviewErrorServices } from 'services/review-error-services';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const systable = [
  { label: 'Lỗi duyệt hình ảnh', value: 101 },
  { label: 'Lỗi duyệt văn bản', value: 102 }
];

const publishStatus = [
  {
    value: true,
    label: 'Hiện'
  },
  {
    value: false,
    label: 'Ẩn'
  }
];

const formDefaultValues = {
  systable_id: 101,
  code: '',
  name: '',
  body: '',
  publish: true
};

const schema = yup
  .object({
    systable_id: yup
      .number()
      .typeError('Loại lỗi xét duyệt không được để trống')
      .min(1, 'Loại lỗi xét duyệt không hợp lệ'),
    code: yup
      .string()
      .max(32, 'Mã lỗi không được vượt quá 32 ký tự')
      .required('Thiếu mã lỗi'),
    name: yup
      .string()
      .max(150, 'Tên lỗi không được vượt quá 150 ký tự')
      .required('Thiếu tên lỗi')
  })
  .required();

const ReviewError = ({ isAdd }) => {
  const router = useRouter();
  const [reviewErrorUpdate, setReviewErrorUpdate] = useState();
  const [loading, setLoading] = useState(false);
  const { id } = parse(location.hash, { parseNumbers: true });

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      if (!isAdd) {
        getReviewErrorUpdate(id);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdd) {
      reset(reviewErrorUpdate);
    }
  }, [reviewErrorUpdate]);

  useEffect(() => {
    if (!isAdd) {
      getReviewErrorUpdate(id);
    } else {
      reset(formDefaultValues);
    }
  }, [loading]);

  const onBackToList = () => {
    router.back();
  };

  const getReviewErrorUpdate = async id => {
    const { response, success } = await ReviewErrorServices.getReviewError({
      id
    });
    if (success) {
      setReviewErrorUpdate(response);
    } else {
      let message = response.message;
      setReviewErrorUpdate(null);
      if (!message) {
        message = 'Không lấy lỗi duyệt tin';
      }
      toast.error(message);
    }
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (isAdd) {
      handleCreate(data);
    } else {
      handleUpdate(data);
    }
  };

  const handleUpdate = async data => {
    setLoading(true);
    const { response, success } = await ReviewErrorServices.updateReviewError({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });
    setLoading(false);
  };

  const handleCreate = async data => {
    setLoading(true);
    const { response, success } = await ReviewErrorServices.addReviewError({
      ...data
    });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });
    setLoading(false);
  };

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { uri: '/review-errors', label: 'Lỗi duyệt hồ sơ' },
              { label: isAdd ? 'Thêm mới' : 'Cập nhật' }
            ]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            spacing={defaultSpacing}
            sx={{ maxWidth: 500, marginTop: '20px' }}
          >
            <FormControl sx={defaultSx}>
              <Controller
                name="systable_id"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Loại lỗi xét duyệt"
                    dataSource={systable}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.systable_id}
                    errorMessage={errors.systable_id?.message}
                  />
                )}
              />
            </FormControl>

            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mã lỗi duyệt"
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              )}
            />

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên lỗi duyệt"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="body"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mô tả lỗi duyệt"
                  size={defaultSize}
                />
              )}
            />

            <FormControl sx={defaultSx}>
              <Controller
                name="publish"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Hiệu lực"
                    dataSource={publishStatus}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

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

export default ReviewError;
