import { yupResolver } from '@hookform/resolvers/yup';
import {
  Backdrop,
  Button,
  CircularProgress,
  InputAdornment,
  Stack,
  TextField
} from '@mui/material';
import ComboBox from 'components/common/combobox';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, projectAction, streetAction } from 'redux/actions';
import * as yup from 'yup';
import { useLocation } from './useLocation';
import CloseIcon from '@mui/icons-material/Close';

const minWidth = 400;
const defaultSize = 'small';
const defaultSx = { width: '100%', background: 'white' };

const schema = yup
  .object()
  .shape({
    code_url: yup.string().required('code_url không được bỏ trống'),
    name: yup.string().required('name không được bỏ trống'),
    price_display: yup.string(),
    listing_url: yup.string(),
    city_id: yup.number().min(1, 'Tỉnh thành không được bỏ trống'),
    district_id: yup.number().min(1, 'Quận/Huyện không được bỏ trống'),
    description: yup.string().required('Giới thiệu không được bỏ trống')
  })
  .required();

const defaultValues = {
  code_url: '',
  name: '',
  city_id: '',
  district_id: '',
  price_display: '',
  listing_url: '',
  description: ''
};

export default function Detail({ isAdd }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { streetsByDistrictId } = useSelector(state => state.street);
  const { addProject, fetchProject, updateProject } = useSelector(
    state => state.project
  );
  const { result } = fetchProject;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  // Location Region
  const locationModule = useLocation();

  useEffect(() => {
    dispatch(cityAction.getCitiesConfig.request());
  }, []);

  useEffect(() => {
    const { district_id } = locationModule.value;
    if (district_id > 0) {
      dispatch(
        streetAction.getStreetsByDistrictId.request({
          districtId: district_id
        })
      );
    }
  }, [locationModule.value.district_id]);

  const cityOptions = useMemo(() => {
    if (citiesConfigs) {
      return Object.entries(citiesConfigs)
        .filter(x => x[1].parent == 0 && x[1].id != 0)
        .map(x => x[1]);
    }
    return [];
  }, [citiesConfigs]);

  const districtOptions = useMemo(() => {
    const { city_id } = locationModule.value;
    if (city_id > 0 && citiesConfigs) {
      return Object.entries(citiesConfigs)
        .filter(x => x[1].parent == city_id)
        .map(x => x[1]);
    }
    return [];
  }, [locationModule.value.city_id, citiesConfigs]);

  const streetOptions = useMemo(() => {
    const { district_id } = locationModule.value;

    if (streetsByDistrictId.length > 0 && district_id > 0) {
      return streetsByDistrictId;
    }
    return [];
  }, [streetsByDistrictId, locationModule.value.district_id]);

  useEffect(() => {
    setValue('city_id', locationModule.value.city_id || 0);
  }, [locationModule.value.city_id]);

  useEffect(() => {
    setValue('district_id', locationModule.value.district_id || 0);
  }, [locationModule.value.district_id]);

  useEffect(() => {
    setValue('street_id', locationModule.value.street_id || 0);
  }, [locationModule.value.street_id]);

  // End Location Region

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });

    if (!isAdd) {
      dispatch(projectAction.fetchProject.request({ id }));
    }

    return () => dispatch(projectAction.resetState);
  }, []);

  useEffect(() => {
    if (!isAdd) {
      const val = { ...defaultValues, ...result };
      reset(val);
      locationModule.forceValue(val);
    }
  }, [result]);

  // Handle error of fetchProject action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = fetchProject;
    if (!loading && type) {
      toast.error(message);
    }
  }, [fetchProject.loading]);

  // Handle error of updateProject action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = updateProject;
    if (!loading && type) {
      toast.error(message);
    }
  }, [updateProject.loading]);

  // Handle error of addProject action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addProject;
    if (!loading && type) {
      toast.error(message);
    }
  }, [addProject.loading]);

  // Handle success of updateProject action
  useEffect(() => {
    if (updateProject.result) {
      const { message } = updateProject.result;
      toast.success(message);
      dispatch(projectAction.fetchProject.request({ id: result.id }));
    }
  }, [updateProject.result]);

  // Handle success of addProject action
  useEffect(() => {
    if (addProject.result) {
      const { id, message } = addProject.result;
      toast.success(message);
      setTimeout(() => {
        router.back();
      }, 10);
    }
  }, [addProject.result]);

  const onSubmit = (data, e) => {
    const buildParams = {
      ...data
    };
    if (isAdd) {
      dispatch(projectAction.addProject.request(buildParams));
    } else {
      dispatch(projectAction.updateProject.request(buildParams));
    }
  };

  if (!isAdd) {
    if (fetchProject.loading) {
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

  const handleDeleteValue = (name, type) => {
    if (type === 'number') {
      setValue(name, 0);
    } else {
      setValue(name, '');
    }
  };

  const BC_data = [
    { uri: '/projects', label: 'Dự án' },
    { label: isAdd ? 'Thêm mới' : 'Chỉnh sửa' }
  ];

  return (
    <Page
      title={(isAdd ? 'Thêm mới' : 'Chỉnh sửa') + ' dự án'}
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <Box align="left">
        <form id="form" onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="code_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="code_url"
                  variant="outlined"
                  error={!!errors.code_url}
                  helperText={errors.code_url?.message}
                  disabled
                />
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="name"
                  variant="outlined"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  disabled
                />
              )}
            />
          </Stack>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="city_id"
              control={control}
              render={({ field }) => (
                <ComboBox
                  {...field}
                  sx={{ minWidth: 200, flex: 1 }}
                  options={cityOptions}
                  label="Tỉnh thành"
                  labelAttribute="name"
                  valueAttribute="id"
                  value={locationModule.value.city_id}
                  onChange={locationModule.onChangeCity}
                  error={!!errors.city_id}
                  helperText={errors.city_id?.message}
                  disabled
                />
              )}
            />
            {districtOptions.length > 0 && (
              <Controller
                name="district_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    sx={{ minWidth: 200, flex: 1 }}
                    options={districtOptions}
                    label="Quận/Huyện"
                    labelAttribute="name"
                    valueAttribute="id"
                    value={locationModule.value.district_id}
                    onChange={locationModule.onChangeDistrict}
                    error={!!errors.district_id}
                    helperText={errors.district_id?.message}
                    disabled
                  />
                )}
              />
            )}
            {streetOptions.length > 0 && (
              <Controller
                name="street_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    sx={{ minWidth: 200, flex: 1 }}
                    options={streetOptions}
                    label="Đường"
                    labelAttribute="name"
                    valueAttribute="id"
                    value={locationModule.value.street_id}
                    onChange={locationModule.onChangeStreet}
                    disabled
                  />
                )}
              />
            )}
          </Stack>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="price_display"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="price_display"
                  variant="outlined"
                  error={!!errors.price_display}
                  helperText={errors.price_display?.message}
                  disabled
                />
              )}
            />
            <Controller
              name="listing_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="listing_url"
                  variant="outlined"
                  error={!!errors.listing_url}
                  helperText={errors.listing_url?.message}
                  disabled
                />
              )}
            />
          </Stack>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  multiline
                  minRows={3}
                  label={'Giới thiệu'}
                  size={defaultSize}
                  error={!!errors.body}
                  helperText={errors.body?.message}
                  sx={defaultSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <CloseIcon
                          sx={{
                            cursor: 'pointer',
                            position: 'absolute',
                            top: '8.5px',
                            right: '14px'
                          }}
                          onClick={() =>
                            handleDeleteValue('description', 'text')
                          }
                        />
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </Stack>
          <Stack
            direction="row"
            gap={2}
            flexWrap="wrap"
            justifyContent="flex-end"
          >
            <Button
              sx={{ minWidth: 100 }}
              variant="outlined"
              onClick={() => router.back()}
            >
              Hủy
            </Button>
            <Button
              sx={{ minWidth: 100 }}
              color="primary"
              variant="contained"
              type="submit"
              disabled={!isDirty || isSubmitting || updateProject.loading}
            >
              {isAdd ? 'Thêm mới' : 'Áp dụng'}
            </Button>
          </Stack>
        </form>
      </Box>
    </Page>
  );
}
