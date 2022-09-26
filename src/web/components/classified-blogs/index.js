import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { CustomButton, SnackbarWrapper } from 'components/common';
import { MainContent, BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { classifiedBlogAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { onlyNumeric } from 'utils';
import { useRouter } from 'next/router';
import Head from 'next/head';

const ClassifiedBlogSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.classifiedBlog.classifiedBlogCodeIsRequired)
      .min(2, resources.classifiedBlog.classifiedBlogCodeIsInvalid)
      .matches(
        onlyNumeric,
        resources.classifiedBlog.classifiedBlogCodeIsInvalid
      ),
    name: yup
      .string()
      .required(resources.classifiedBlog.classifiedBlogNameIsRequired),
    salary: yup
      .string()
      .required(resources.classifiedBlog.classifiedBlogSalaryIsRequired),
    experience: yup
      .string()
      .required(resources.classifiedBlog.classifiedBlogExperienceIsRequired),
    sort: yup
      .number()
      .min(0, resources.classifiedBlog.classifiedBlogSortIsInvalid)
  })
  .required();

const ClassifiedBlog = ({ isAdd }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, message, open } = useSelector(state => state.classifiedBlog);

  const [pageTitle, setPageTitle] = useState(
    isAdd
      ? resources.classifiedBlog.addPageTitle
      : resources.classifiedBlog.updatePageTitle
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(ClassifiedBlogSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      name: '',
      p: '',
      sort: 0,
      category_id: '',
      subcategory_id: '',
      city_id: '',
      district_id: '',
      ward_id: '',
      street_id: '',
      project_id: '',
      property_type: '',
      property_subtype: '',
      price: '',
      area: '',
      rooms: '',
      directions: '',
      legals: '',
      job_type: '',
      contract_type: '',
      salary: '',
      experience: '',
      gender: '',
      education: '',
      brand_id: '',
      model_id: '',
      vehicle_year: '',
      vehicle_status: '',
      car_type: '',
      car_fuel: '',
      vehicle_origin: '',
      motorbike_type: '',
      motorbike_capacity: ''
    }
  });

  // Effects.
  useEffect(() => {
    if (!isAdd) {
      const { id } = parse(location.hash, { parseNumbers: true });

      result.id !== id ? getClassifiedBlog({ id }) : reset({ ...result });
    }
  }, [result]);

  // Functions.
  const getClassifiedBlog = ({ id }) => {
    dispatch(classifiedBlogAction.getClassifiedBlog.request({ id }));
  };

  const handleClean = () => {
    dispatch(classifiedBlogAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isAdd) {
      dispatch(classifiedBlogAction.addClassifiedBlog.request({ ...data }));
    }
    dispatch(classifiedBlogAction.editClassifiedBlog.request({ ...data }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  // Render.
  return (
    <MainContent>
      <Head>
        <title>{`SEO | ${pageTitle} Blog`}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Blogs' }, { label: `${pageTitle}` }]}
          />
        }
      >
        <Container maxWidth="sm">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2} divider={<Divider flexItem />}>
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
                      label="Mã số"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.code}
                      helperText={errors.code ? errors.code?.message : ''}
                      inputRef={ref}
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
                      label="Tên"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="p"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="P"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="sort"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="number"
                      id={name}
                      label="Sắp xếp"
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
                  name="category_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Chuyên mục chính"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="subcategory_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Chuyên mục cấp 2"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="city_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Tỉnh/Thành"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="district_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Quẫn/Huyện"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="ward_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Phường/Xã"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="street_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Đường"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="project_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Dự án"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="property_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Loại bất động sản"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="property_subtype"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Kiểu bất động sản"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="price"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Khoảng giá"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="area"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Khoảng diện tích"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="rooms"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Danh sách số phòng"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="directions"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="Danh sách hướng"
                      id={name}
                      label="Hướng"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="legals"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Danh sách pháp lý"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="job_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Ngành nghề"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="contract_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Loại hợp đồng"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="salary"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Khoảng lương"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.salary}
                      helperText={errors.salary ? errors.salary?.message : ''}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="experience"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Kinh nghiệm"
                      value={value}
                      inputProps={{ maxLength: 2 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.experience}
                      helperText={
                        errors.experience ? errors.experience?.message : ''
                      }
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="gender"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Giới tính"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="education"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Trình độ học vấn"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="brand_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Hãng"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="model_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Dòng xe"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="vehicle_year"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Nằm sản xuất/ Năm đăng ký"
                      value={value}
                      inputProps={{ maxLength: 10 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="vehicle_status"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Tình trạng (Đã sử dụng/mới)"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="car_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Kiểu dáng xe ô tô"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="car_fuel"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Nhiên liệu ô tô"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="vehicle_origin"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Xuất xứ"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="motorbike_type"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Kiểu dáng xe máy"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />

                <Controller
                  name="motorbike_capacity"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="Dung tích xe máy"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                    />
                  )}
                />
              </>

              <Stack
                direction={'row'}
                spacing={2}
                justifyContent="space-between"
              >
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => router.back()}
                />

                <CustomButton
                  content={`${pageTitle}`}
                  type="submit"
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => handleClean()}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default ClassifiedBlog;
