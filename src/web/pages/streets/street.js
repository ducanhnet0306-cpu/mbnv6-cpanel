import {
  Button,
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
import { MainContent } from 'components/layout/common';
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
import { LoadingButton } from '@mui/lab';
import { MSG_TYPES } from 'utils';
import { parse } from 'query-string';
import { Title } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const schema = yup
  .object({
    // code: yup.string().required(resources.street.codeIsRequired),
    code_url: yup.string().required(resources.street.codeUrlIsRequired),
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
  enabled: true
};

let cities = [];

const Street = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { loading, message: modifyStreetMessage } = useSelector(
    state => state.street.modifyStreet
  );
  const { street, message: getStreetMessage } = useSelector(
    state => state.street.getStreet
  );

  const [districts, setDistricts] = useState([]);
  const [pageTitle, setPageTitle] = useState(resources.street.addPageTitle);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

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
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        setPageTitle(resources.postingFlow.updatePageTitle);
        dispatch(streetAction.getStreet.request({ id }));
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

      // Clear thông tin street khi unmount.
      return () => dispatch(streetAction.clearStreet());
    }
  }, [street, citiesConfigs]);

  // Thông báo lấy data.
  useEffect(() => {
    if (!street && getStreetMessage.content) {
      const { type, content } = getStreetMessage;
      const onClose = () => dispatch(streetAction.clearGetStreetMessage());
      toast(content, { type, onClose });
    }
  }, [getStreetMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyStreetMessage.content) {
      const { type, content } = modifyStreetMessage;
      const onClose = () => dispatch(streetAction.clearModifyStreetMessage());
      toast(content, { type, onClose });

      if (modifyStreetMessage.type === MSG_TYPES.SUCCESS) {
        // Nếu update thành công thì refresh data.
        if (street) {
          dispatch(streetAction.getStreet.request({ id: street.id }));
        } else {
          // Thêm thành công thì refresh lại form.
          let city_id = '';
          let district_id = '';
          if (cities && cities.length > 0) {
            city_id = cities[0].id;
          }
          const districts = [];
          const districtIds = citiesConfigs[city_id]?.childs;
          districtIds.forEach(districtId => {
            districts.push(citiesConfigs[districtId]);
          });

          if (districts.length > 0) {
            district_id = districts[0].id;
          }

          setDistricts(districts);
          reset({ ...formDefaultValues, city_id, district_id });
        }
      }
    }
  }, [modifyStreetMessage]);

  const onSubmit = data => {
    // Nếu có data là form Update.
    if (street) {
      dispatch(streetAction.updateStreet.request(data));
    } else {
      dispatch(streetAction.addStreet.request(data));
    }
  };

  const onCityChange = (e, field) => {
    const { value: city_id } = e.target;
    if (city_id > 0) {
      const districtIds = citiesConfigs[city_id].childs || [];
      let districts = [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setValue('district_id', districts[0].id);
      setDistricts(districts);
    }

    field.onChange(e);
  };

  const disabledSubmit = () => !isDirty;

  return (
    <>
      <Head>
        <title>{`${resources.street.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <MainContent>
        <Title name={pageTitle} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth>
              <InputLabel id="city_id_label">Tỉnh/thành</InputLabel>
              <Controller
                name="city_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="city_id_label"
                    label="Tỉnh/thành"
                    sx={defaultSx}
                    size={defaultSize}
                    disabled={!!street}
                    onChange={e => onCityChange(e, field)}
                  >
                    {cities.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="district_id_label">Quận/huyện</InputLabel>
              <Controller
                name="district_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="district_id_label"
                    label="Quận/huyện"
                    sx={defaultSx}
                    size={defaultSize}
                    disabled={!!street}
                  >
                    {districts.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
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

            <Controller
              name="enabled"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Hiệu lực"
                  />
                </FormGroup>
              )}
            />
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton
              type="submit"
              variant="outlined"
              loading={loading}
              disabled={disabledSubmit()}
            >
              Lưu
            </LoadingButton>

            <Button variant="outlined" onClick={() => router.back()}>
              Quay lại danh sách
            </Button>
          </Stack>
        </form>
      </MainContent>
    </>
  );
};

export default Street;
