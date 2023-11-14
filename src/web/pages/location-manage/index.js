import { Stack } from '@mui/material';
import { ComboBox, Confirmation, CustomButton } from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, locationManageAction } from 'redux/actions';
import { BackdropLoading, SimpleTable } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;
const BC_data = [{ label: 'Quản lý khu vực' }];

const location_types = [
  { label: 'Phường', value: 0 },
  { label: 'Đường', value: 1 },
  { label: 'Dự Án', value: 2 }
];

const formDefaultValues = {
  city_id: '',
  district_id: '',
  location_type: 0,
  location_id: 0,
  offset: 0,
  limit: defaultLimit
};

let cities = [];

const LocationManage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);

  const { getLocationManage, getLocationByDistrictId } = useSelector(
    state => state.locationManage
  );
  const { locations, loading, message, total } = getLocationManage;
  const { locationsByDistrictId } = getLocationByDistrictId;

  const [districts, setDistricts] = useState([]);
  const [openBuildUrlConfirmation, setOpenBuildUrlConfirmation] =
    useState(false);
  const [idBuildUrl, setIdBuildUrl] = useState(null);

  const { handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  // Effects.
  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      dispatch(locationManageAction.cleanMessage());
    }
  }, [message]);

  // Fetch cities config.
  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);
  // Chọn Tỉnh/thành và Quận/Huyện, nếu route có city_id, district_id thì
  // set giá trị tương ứng, không thì lấy item đầu tiên.
  useEffect(() => {
    if (citiesConfigs) {
      // Lấy danh sách id Tỉnh/Thành
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });
      let defaultCityId = cities[0].id;
      let defaultDistrictId = '';
      if (location.hash) {
        const data = parse(location.hash, { parseNumbers: true });
        defaultCityId = data.city_id;
        defaultDistrictId = data.district_id;
        reset(data);
        filterData(data, true);
      } else {
        setValue('city_id', defaultCityId);
      }
      // Lấy danh sách Quận/Huyện.
      const districts = [];
      const districtIds = citiesConfigs[defaultCityId]?.childs || [];
      if (!defaultDistrictId && districtIds.length > 0) {
        defaultDistrictId = districtIds[0];
      }
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setDistricts(districts);
      setValue('district_id', defaultDistrictId);
    }
  }, [citiesConfigs]);

  useEffect(() => {
    if (watch('location_type') || watch('location_type') == 0) {
      if (watch('district_id')) {
        dispatch(
          locationManageAction.getLocationsByDistrictId.request({
            district_id: watch('district_id'),
            location_type: watch('location_type')
          })
        );
      }
    }
  }, [watch('location_type'), watch('district_id')]);

  // Dispatch get location.
  const filterData = (data, isTotal = true) => {
    if (data.offset < 0) data.offset = 0;
    setValue('offset', data.offset);
    router.push(
      {
        pathname: '/location-manage',
        hash: stringify({
          ...data
        })
      },
      undefined,
      {
        shallow: true
      }
    );

    if (!data.location_id) {
      data.location_id = 0;
      setValue('location_id', 0);
    }

    dispatch(locationManageAction.getLocations.request(data));
    if (isTotal) {
      dispatch(locationManageAction.getTotalLocations.request(data));
    }
  };

  const onSubmit = data => {
    filterData({ ...data, offset: 0 }, true);
  };

  const pageChangeHandler = () => {
    const data = getValues();
    return v => filterData({ ...data, offset: (v - 1) * defaultLimit }, false);
  };

  const onBuildUrl = id => {
    setOpenBuildUrlConfirmation(true);
    setIdBuildUrl(id);
  };

  const onConfirmBuildUrl = id => {
    const data = getValues();
    const location = locations?.find(location => location.id == id);
    setOpenBuildUrlConfirmation(false);
    toast.success('Đang thực hiện build url');
    if (location.is_building == false) {
      dispatch(
        locationManageAction.buildUrl.request({
          location_id: id,
          district_id: watch('district_id'),
          location_type: watch('location_type')
        })
      );
    }
    filterData({ ...data, offset: 0 }, true);
  };

  const onCancelBuildUrl = () => {
    setOpenBuildUrlConfirmation(false);
    setIdBuildUrl(null);
  };

  const getUrlNameById = () => {
    const urlName = locations?.find(x => x.id == idBuildUrl)?.name;
    return urlName;
  };

  const onCityChange = v => {
    setValue('city_id', v);
    if (v > 0) {
      const districtIds = citiesConfigs[v].childs || [];
      let districts = [];
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setValue('district_id', districts[0]?.id);
      setDistricts(districts);
    }
  };

  const onChangeLocationType = v => {
    setValue('location_type', v);
    if (v || v == 0) {
      dispatch(
        locationManageAction.getLocationsByDistrictId.request({
          district_id: watch('district_id'),
          location_type: v
        })
      );
      setValue('location_id', 0);
    }
  };

  const columns = useMemo(
    () => [
      {
        id: 'index',
        label: 'STT',
        align: 'center',
        minWidth: 20
      },
      { id: 'code', label: 'Code', align: 'center', minWidth: 125 },
      { id: 'name', label: 'Name', align: 'center', minWidth: 125 },
      {
        id: 'actions',
        label: 'Thao tác',
        align: 'center',
        align: 'right',
        render: item => {
          return (
            <Stack
              spacing={defaultSpacing}
              direction="row"
              justifyContent="flex-end"
            >
              <CustomButton
                content={item.is_building ? 'Loading...' : 'Build Url'}
                sx={{ mb: '1px', mt: '1px' }}
                size="small"
                disabled={item.is_building}
                onClick={() => onBuildUrl(item.id)}
              />
            </Stack>
          );
        }
      }
    ],
    []
  );
  return (
    <>
      <Head>
        <title>Quản lý khu vực</title>
      </Head>

      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
              >
                <ComboBox
                  labelAttribute="name"
                  valueAttribute="id"
                  options={cities}
                  label="Tỉnh/thành"
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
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
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={v => setValue('district_id', v)}
                  value={watch('district_id')}
                  sx={defaultSx}
                  size={defaultSize}
                />

                <ComboBox
                  labelAttribute="label"
                  valueAttribute="value"
                  options={location_types}
                  onChange={v => onChangeLocationType(v)}
                  value={watch('location_type')}
                  label="Loại khu vực"
                  size={defaultSize}
                  sx={defaultSx}
                />

                <ComboBox
                  labelAttribute="name"
                  valueAttribute="id"
                  options={locationsByDistrictId}
                  label={
                    watch('location_type') == 0
                      ? 'Phường'
                      : watch('location_type') == 1
                      ? 'Đường'
                      : 'Dự án'
                  }
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={v => setValue('location_id', v)}
                  value={watch('location_id')}
                  size={defaultSize}
                  sx={defaultSx}
                />

                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                />
              </Stack>
            </Stack>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={locations}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            total={total}
            onPageChange={pageChangeHandler()}
          />
        </Box>

        <Confirmation
          title="Xác nhận"
          content={`Bạn có chắc chắn muốn Build Url của ${getUrlNameById()} chứ?`}
          open={openBuildUrlConfirmation}
          data={idBuildUrl}
          onConfirm={onConfirmBuildUrl}
          onCancel={onCancelBuildUrl}
        />
      </Page>
    </>
  );
};
export default LocationManage;
