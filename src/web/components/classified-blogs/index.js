import * as yup from 'yup';
import { useEffect } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { classifiedBlogAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import Head from 'next/head';

const ClassifiedBlogSchema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.classifiedBlog.classifiedBlogCodeIsRequired)
  })
  .required();

const defaultSx = { width: '100%', background: 'white' };
const defaultSpacing = 2;

const defaultValues = {
  code: '',
  name: '',
  q: '',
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
};

const ClassifiedBlog = ({ isAdd }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const { result, message, addedSuccess } = useSelector(
    state => state.classifiedBlog
  );

  const pageTitle = isAdd
    ? resources.classifiedBlog.addPageTitle
    : resources.classifiedBlog.updatePageTitle;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(ClassifiedBlogSchema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  // Effects.
  useEffect(() => {
    if (location.hash) {
      if (!isAdd) {
        const { id } = parse(location.hash, { parseNumbers: true });
        getClassifiedBlog(id);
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
  const getClassifiedBlog = id => {
    dispatch(classifiedBlogAction.getClassifiedBlog.request({ id }));
  };

  const handleClean = () => {
    dispatch(classifiedBlogAction.cleanMessage());
  };

  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isAdd) {
      dispatch(classifiedBlogAction.addClassifiedBlog.request({ ...data }));
    } else {
      dispatch(classifiedBlogAction.editClassifiedBlog.request({ ...data }));
    }
  };

  // Render.
  return (
    <>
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
            <Stack spacing={defaultSpacing} divider={<Divider flexItem />}>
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
                      label="code"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={!!errors.code}
                      helperText={errors.code ? errors.code?.message : ''}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="name"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />

                <Controller
                  name="q"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <TextField
                      type="text"
                      id={name}
                      label="q"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="sort"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="category_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="subcategory_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="city_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="district_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="ward_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="street_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="project_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="property_type"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="property_subtype"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="price"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="area"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="rooms"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      type="directions"
                      id={name}
                      label="Hướng"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="legals"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="job_type"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="contract_type"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="salary"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="experience"
                      value={value}
                      inputProps={{ maxLength: 2 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="gender"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="education"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="brand_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="model_id"
                      value={value}
                      inputProps={{ maxLength: 50 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="vehicle_year"
                      value={value}
                      inputProps={{ maxLength: 10 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="vehicle_status"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="car_type"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="car_fuel"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="vehicle_origin"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="motorbike_type"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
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
                      label="motorbike_capacity"
                      value={value}
                      inputProps={{ maxLength: 100 }}
                      onBlur={onBlur}
                      onChange={onChange}
                      inputRef={ref}
                      sx={defaultSx}
                    />
                  )}
                />
              </>

              <Stack
                direction={'row'}
                spacing={defaultSpacing}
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
    </>
  );
};

export default ClassifiedBlog;
