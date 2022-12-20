import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, streetAction } from 'redux/actions';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { MSG_TYPES } from 'utils';
import { parse, stringify } from 'query-string';
import CustomButton from './../common/custom-button/index';
import { BackdropLoading, ComboBox, Confirmation } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };
const schema = yup
  .object({
    // code: yup.string().required(resources.street.codeIsRequired),
    //code_url: yup.string().required(resources.street.codeUrlIsRequired),
    name: yup.string().required(resources.street.nameIsRequired)
  })
  .required();
const formDefaultValues = {
  city_id: '',
  district_id: '',
  code: '',
  name: '',
  code_url: '',
  lat_lng: '',
  is_approved: true,
  is_cpanel: true
};
let cities = [];
const Street = ({ isAdd }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const {
    id,
    loading,
    message: modifyStreetMessage
  } = useSelector(state => state.street.modifyStreet);
  const { street, message: getStreetMessage } = useSelector(
    state => state.street.getStreet
  );
  const [districts, setDistricts] = useState([]);
  const [pageTitle, setPageTitle] = useState(
    isAdd ? resources.street.addPageTitle : resources.street.updatePageTitle
  );
  const [getStreetError, setGetStreetError] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  // Clear all when unmount.
  useEffect(() => {
    return () => dispatch(streetAction.clearAllModifyStreet());
  }, []);
  // Fetch cities config.
  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);
  // Chọn Tỉnh/thành và Quận/Huyện.
  useEffect(() => {
    if (citiesConfigs) {
      // Lấy danh sách id Tỉnh/Thành
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });
      // Lấy danh sách Quận/Huyện.
      const defaultCityId = cities[0].id;
      const districts = [];
      const districtIds = citiesConfigs[defaultCityId]?.childs || [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setDistricts(districts);
      setValue('city_id', defaultCityId);
      setValue('district_id', districtIds[0]);
    }
  }, [citiesConfigs]);
  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id, city_id, district_id } = parse(location.hash, {
        parseNumbers: true
      });
      if (id) {
        dispatch(streetAction.getStreet.request({ id }));
      }
      if (city_id && district_id) {
        setValue('city_id', city_id);
        const districtIds = citiesConfigs[city_id]?.childs || [];
        let districts = [];
        districtIds.forEach(districtId => {
          districts.push(citiesConfigs[districtId]);
        });
        setValue('district_id', district_id);
        setDistricts(districts);
      }
    }
  }, []);
  // Load xong thông tin đường + city config => Reset form.
  useEffect(() => {
    if (street && citiesConfigs) {
      // Set lại thông tin Tỉnh/Thành, Quận/Huyện.
      const currentValue = getValues();
      let { city_id } = currentValue;
      // Chỉ load lại city, district khi đã bị thay đổi so với mặc định.
      if (currentValue.district_id !== street.district_id) {
        let city = cities.find(
          city => city.childs && city.childs.includes(street.district_id)
        );
        if (city && city.id !== city_id) {
          city_id = city.id;
          const districts = [];
          const districtIds = citiesConfigs[city_id]?.childs;
          districtIds.forEach(districtId => {
            districts.push(citiesConfigs[districtId]);
          });
          setDistricts(districts);
        }
      }
      reset({ ...currentValue, city_id, ...street });
    }
  }, [street, citiesConfigs]);
  // Thông báo lấy data.
  useEffect(() => {
    if (getStreetMessage.content) {
      const { type, content } = getStreetMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetStreetError(true);
        toast(content, { type });
      } else {
        setGetStreetError(false);
      }
    }
  }, [getStreetMessage]);
  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyStreetMessage.content) {
      const { type, content } = modifyStreetMessage;
      toast(content, { type });
      if (modifyStreetMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          dispatch(streetAction.clearAllModifyStreet());
          // Không set option shallow = true vì khi back lại form add sẽ k clear state.
          //router.push({ pathname: '/streets/edit', hash: stringify({ id }) });
        }
      }
    }
  }, [modifyStreetMessage]);
  const onSubmit = () => {
    if (isAdd) {
      setOpenConfirm(true);
    }
  };

  const onConfirmAdd = () => {
    const data = getValues();
    dispatch(streetAction.addStreetOperator.request(data));
    reset({ ...data, code: '', name: '', code_url: '', lat_lng: '' });
    setOpenConfirm(false);
  };

  const onCityChange = v => {
    if (v > 0) {
      const districtIds = citiesConfigs[v].childs || [];
      let districts = [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setValue('district_id', districts[0].id);
      setDistricts(districts);
    }
  };
  const onBackToList = () => {
    router.back();
  };
  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return getStreetError || (!getStreetError && !isDirty);
    }
  };
  return (
    <>
      <Head>
        <title>{`${resources.street.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Đường' }, { label: 'Thêm mới' }]} />
        }
      >
        <BackdropLoading loading={loading} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <ComboBox
              labelAttribute="name"
              valueAttribute="id"
              options={cities}
              label="Tỉnh/thành"
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={v => onCityChange(v)}
              value={watch('city_id')}
              sx={defaultSx}
              size={defaultSize}
            />

            <ComboBox
              labelAttribute="name"
              valueAttribute="id"
              options={districts}
              label="Quận/huyện"
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={v => setValue('district_id', v)}
              value={watch('district_id')}
              sx={defaultSx}
              size={defaultSize}
            />

            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mã"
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
                  label="Tên"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="code_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Url"
                  size={defaultSize}
                  error={!!errors.code_url}
                  helperText={errors.code_url?.message}
                  disabled
                />
              )}
            />

            <Controller
              name="lat_lng"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tọa độ"
                  size={defaultSize}
                />
              )}
            />
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <CustomButton
              theme="buttonBackSm"
              content="Quay lại"
              onClick={onBackToList}
            />

            <CustomButton
              content="Thêm"
              type="submit"
              loading={loading}
              disabled={disabledSubmit()}
            />
          </Stack>
        </form>
      </Page>

      <Confirmation
        title="Xác nhận tiếp tục thêm mới"
        content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
        onConfirm={onConfirmAdd}
        onCancel={onBackToList}
        open={openConfirm}
      />
    </>
  );
};
export default Street;
