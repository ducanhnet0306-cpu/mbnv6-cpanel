import { yupResolver } from '@hookform/resolvers/yup';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  Modal,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { locationAction } from 'redux/actions';
import * as yup from 'yup';
import {
  FilterKeys,
  LocationTypeId,
  MSG_TYPES,
  MappingStatus,
  SiteIds
} from 'utils';
import { Stack, Typography } from '@mui/material';
import { useIsMobile } from 'hooks';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { useRouter } from 'next/router';
import { locationService } from 'services';

const pageTitle = 'Mapping location';

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 50;

const MappingStatusData = [
  { id: MappingStatus.All, name: 'Tất cả' },
  { id: MappingStatus.Mapped, name: 'Đã mapping' },
  { id: MappingStatus.NotMapped, name: 'Chưa mapping' }
];

const defaultValues = {
  from_site_id: 0,
  location_type_id: 0,
  from_parent_id: 0,
  has_city: false,
  city_id: 0,
  has_district: false,
  district_id: 0,
  status: MappingStatus.All,
  offset: 0,
  limit: defaultLimit
};

const schema = yup.object({
  city_id: yup.number().when('has_city', {
    is: true,
    then: s => s.moreThan(0, 'Thiếu thông tin Từ tỉnh/thành')
  }),
  district_id: yup.number().when('has_district', {
    is: true,
    then: s => s.moreThan(0, 'Thiếu thông tin Từ quận/huyện')
  })
});

const LocationMappings = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    sites: fromSites,
    locationTypes,
    getLocations,
    mappingLocation
  } = useSelector(state => state.location);

  const [cities, setCities] = useState([]);
  const [districts, setDistricts] = useState([]);

  const [openMappingModal, setOpenMappingModal] = useState(false);
  const [fromLocation, setFromLocation] = useState(null);

  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({ defaultValues, resolver: yupResolver(schema), mode: 'onBlur' });

  const { location_type_id, city_id, from_site_id, has_city, has_district } =
    watch();

  useEffect(() => {
    return () => dispatch(locationAction.resetState());
  }, []);

  useEffect(() => {
    const searchHistory = JSON.parse(localStorage.getItem(FilterKeys.Location));
    if (searchHistory) {
      const newValues = { ...defaultValues, ...searchHistory };
      reset(newValues);
      getDataTable(newValues);
    }
  }, []);

  useEffect(() => {
    if (fromSites.length === 0) {
      dispatch(locationAction.getSites.request());
    }

    if (locationTypes.length === 0) {
      dispatch(locationAction.getLocationTypes.request());
    }
  }, []);

  useEffect(() => {
    const { type, content } = getLocations.message;
    if (content) {
      toast(content, { type });
    }

    // Reload lại danh sách + đang mở modal -> Vừa click mapping xong.
    // Tiến hành lấy dòng kế tiếp dựa vào id của dòng hiện tại đang lưu.
    // Nếu k có trong danh sách thì lấy từ dòng đầu tiên.
    if (getLocations.locations.length > 0 && openMappingModal) {
      const locations = getLocations.locations;
      const currentLocation = locations.find(l => l.id === fromLocation.id);
      const nextIndex = currentLocation
        ? locations.indexOf(currentLocation) + 1
        : 0;
      goToRow(nextIndex);
    }
  }, [getLocations]);

  useEffect(() => {
    const { type, content } = mappingLocation.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      getDataTable(data);
    }
  }, [mappingLocation]);

  useEffect(() => {
    if (location_type_id > 0 && from_site_id > 0) {
      const locationType = locationTypes.find(t => t.id === location_type_id);
      if (locationType) {
        const { has_city, has_district } = locationType;
        setValue('has_city', has_city);
        setValue('has_district', has_district);

        if (has_city) {
          getCities(from_site_id);
          setValue('city_id', 0);
          setValue('district_id', 0);
          setDistricts([]);
        }
      }
    }
  }, [location_type_id, from_site_id, locationTypes]);

  const getCities = async site_id => {
    const getCitiesResp = await locationService.getCities({ site_id });
    if (getCitiesResp.success) {
      setCities(getCitiesResp.response);
    }
  };

  const getDistricts = async (site_id, parent_id) => {
    const getCitiesResp = await locationService.getDistricts({
      site_id,
      parent_id
    });
    if (getCitiesResp.success) {
      setDistricts(getCitiesResp.response);
    }
  };

  const onSubmit = data => {
    const offset = 0;
    setValue('offset', offset);
    getDataTable({ ...data, offset });
  };

  const getDataTable = data => {
    // Chỉ xử lí parent_id khi fetch data để tránh logic bị rối khi onChange.
    let from_parent_id = 0;
    if (data.has_district) {
      from_parent_id = data.district_id;
    } else if (data.has_city) {
      from_parent_id = data.city_id;
    }
    const body = { ...data, from_parent_id };
    router.push('#' + stringify(body));
    localStorage.setItem(FilterKeys.Location, JSON.stringify(body));
    dispatch(locationAction.getLocations.request(body));
  };

  const onPageChange = page => {
    const data = getValues();
    const offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    getDataTable({ ...data, offset });
  };

  const onClickMapping = row => {
    setOpenMappingModal(true);
    setFromLocation(row);
  };

  const onNextRow = () => {
    const locations = getLocations.locations;
    const currentIndex = locations.indexOf(fromLocation);
    goToRow(currentIndex + 1);
  };

  const goToRow = nextIndex => {
    const locations = getLocations.locations;
    if (locations.length > 0) {
      if (nextIndex < locations.length) {
        const nextRow = locations[nextIndex];
        setFromLocation(nextRow);
      } else {
        toast.info('Đã duyệt đến cuối trang');
        onCloseMappingModal();
      }
    } else {
      onCloseMappingModal();
    }
  };

  const onCloseMappingModal = () => {
    setOpenMappingModal(false);
    setFromLocation(null);
  };

  const renderButtons = row => (
    <Stack direction="row">
      <CustomButton content="Mapping" onClick={() => onClickMapping(row)} />
    </Stack>
  );

  const onFromSiteChange = v => {
    setValue('from_site_id', v || 0);
    setValue('city_id', 0);
    setValue('district_id', 0);
  };

  const onLocationTypeChange = v => {
    setValue('location_type_id', v || 0);
    setValue('city_id', 0);
    setValue('district_id', 0);
  };

  const onCityChange = city_id => {
    setValue('city_id', city_id || 0);
    setValue('district_id', 0);
    setDistricts([]);

    if (city_id > 0 && has_district) {
      getDistricts(from_site_id, city_id);
    }
  };

  const columns = [
    { id: 'name', label: 'Từ location', minWidth: 200 },
    { id: 'mapping_name', label: 'Mapping đến location', minWidth: 200 },
    { id: 'fn', render: renderButtons }
  ];

  const isLoading = () => getLocations.loading || mappingLocation.loading;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <BackdropLoading loading={isLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={2} direction={isMobile ? 'column' : 'row'} flexWrap>
            <SelectFilter
              label="Từ site"
              value={watch('from_site_id')}
              onChange={onFromSiteChange}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={fromSites}
              sx={defaultSx}
              size={defaultSize}
            />

            <SelectFilter
              label="Location type"
              value={location_type_id}
              onChange={onLocationTypeChange}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={locationTypes}
              sx={defaultSx}
              size={defaultSize}
            />

            {has_city && (
              <ComboBox
                labelAttribute="name"
                valueAttribute="id"
                options={cities}
                label="Từ tỉnh/thành"
                onChange={onCityChange}
                value={city_id}
                size={defaultSize}
                sx={defaultSx}
                error={!!errors.city_id?.message}
                helperText={errors.city_id?.message}
              />
            )}

            {has_district && (
              <ComboBox
                labelAttribute="name"
                valueAttribute="id"
                options={districts}
                label="Từ quận/huyện"
                onChange={v => setValue('district_id', v || 0)}
                value={watch('district_id')}
                size={defaultSize}
                sx={defaultSx}
                error={!!errors.district_id?.message}
                helperText={errors.district_id?.message}
              />
            )}

            <SelectFilter
              label="Trạng thái"
              value={watch('status')}
              onChange={v => setValue('status', v)}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={MappingStatusData}
              sx={defaultSx}
              size={defaultSize}
            />

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
        >
          <SimpleTable
            rows={getLocations.locations}
            columns={columns}
            count={Math.ceil(getLocations.total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={getLocations.total}
            onPageChange={onPageChange}
          />
        </Box>

        <MappingModal
          open={openMappingModal}
          fromLocation={fromLocation}
          onClose={onCloseMappingModal}
          onNextRow={onNextRow}
          toSiteId={SiteIds.Muaban} // Chỉ hỗ trợ site đích là Muaban.
        />
      </Page>
    </>
  );
};

const modalDefaultValues = {
  has_city: false,
  has_district: false,
  city_id: 0,
  district_id: 0,
  mapping_id: 0
};

const modalSchema = yup.object({
  city_id: yup.number().when('has_city', {
    is: true,
    then: s => s.moreThan(0, 'Thiếu thông tin Đến tỉnh/thành')
  }),
  district_id: yup.number().when('has_district', {
    is: true,
    then: s => s.moreThan(0, 'Thiếu thông tin Đến quận/huyện')
  }),
  mapping_id: yup.number().moreThan(0, 'Thiếu thông tin Đến location')
});

const MappingModal = ({ open, fromLocation, onClose, onNextRow, toSiteId }) => {
  const dispatch = useDispatch();

  const {
    locationsToMapping,
    locationTypes,
    location: toLocation
  } = useSelector(state => state.location);

  const [locationType, setLocationType] = useState(null);
  const [cities, setCities] = useState([]);
  const [districts, setDistricts] = useState([]);
  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: modalDefaultValues,
    resolver: yupResolver(modalSchema),
    mode: 'onBlur'
  });

  const { city_id, district_id } = watch();

  useEffect(() => {
    if (fromLocation) {
      if (fromLocation.location_type_id > 0) {
        const locationType = locationTypes.find(
          t => t.id === fromLocation.location_type_id
        );
        setLocationType(locationType);

        const { has_city, has_district } = locationType;
        setValue('has_city', has_city);
        setValue('has_district', has_district);
        if (has_city) {
          getCities(toSiteId);
        }
      }

      setValue('mapping_id', fromLocation.mapping_id);

      if (fromLocation.mapping_id > 0) {
        dispatch(
          locationAction.getLocation.request({ id: fromLocation.mapping_id })
        );
      }
    }
  }, [fromLocation, locationTypes]);

  useEffect(() => {
    if (toLocation) {
      const { city_id, district_id } = toLocation;
      const values = getValues();
      reset({ ...values, city_id, district_id, mapping_id: toLocation.id });
    }
  }, [toLocation]);

  useEffect(() => {
    if (city_id > 0) {
      getDistricts(toSiteId, city_id);
    }
  }, [city_id]);

  useEffect(() => {
    if (locationType) {
      let parent_id = 0;
      let needReloadLocations = false;
      if (locationType.id === LocationTypeId.City) {
        needReloadLocations = true;
      } else if (locationType.id === LocationTypeId.District && city_id > 0) {
        parent_id = city_id;
        needReloadLocations = true;
      } else if (district_id > 0) {
        parent_id = district_id;
        needReloadLocations = true;
      }

      if (needReloadLocations) {
        getLocationsToMapping(toSiteId, locationType.id, parent_id);
      }
    }
  }, [city_id, district_id, locationType]);

  useEffect(() => {
    // District là cấp cuối cùng để làm parent_id khi lấy location,
    // Nếu giảm cấp cần sửa lại logic.
    if (district_id > 0) {
      getLocationsToMapping(toSiteId, locationType.id, district_id);
    }
  }, [district_id, locationType]);

  const getLocationsToMapping = (site_id, location_type_id, parent_id) => {
    dispatch(
      locationAction.getLocationsToMapping.request({
        site_id,
        location_type_id,
        parent_id
      })
    );
  };

  const getCities = async site_id => {
    const getCitiesResp = await locationService.getCities({ site_id });
    if (getCitiesResp.success) {
      setCities(getCitiesResp.response);
    }
  };

  const getDistricts = async (site_id, parent_id) => {
    const getCitiesResp = await locationService.getDistricts({
      site_id,
      parent_id
    });
    if (getCitiesResp.success) {
      setDistricts(getCitiesResp.response);
    }
  };

  const onMapping = data => {
    dispatch(
      locationAction.mappingLocation.request({
        id: fromLocation.id,
        mapping_id: data.mapping_id
      })
    );
  };

  // Nếu manual change city cần reset combobox liên quan.
  const onCityChange = v => {
    setValue('city_id', v || 0);
    setValue('district_id', 0);
    setValue('mapping_id', 0);
  };

  // Khi manual change district reset combobox liên quan.
  const onDistrictChange = v => {
    setValue('district_id', v || 0);
    setValue('mapping_id', 0);
  };

  const renderMappingContent = () => (
    <form onSubmit={handleSubmit(onMapping)}>
      <Stack gap={2} alignItems="center">
        {locationType?.has_city && (
          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={cities}
            label="Đến tỉnh/thành"
            onChange={onCityChange}
            value={city_id}
            size={defaultSize}
            sx={defaultSx}
            error={!!errors.city_id?.message}
            helperText={errors.city_id?.message}
          />
        )}

        {locationType?.has_district && (
          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={districts}
            label="Đến quận/huyện"
            onChange={onDistrictChange}
            value={district_id}
            size={defaultSize}
            sx={defaultSx}
            error={!!errors.district_id?.message}
            helperText={errors.district_id?.message}
          />
        )}

        <ComboBox
          labelAttribute="name"
          valueAttribute="id"
          options={locationsToMapping}
          label="Đến location"
          onChange={v => setValue('mapping_id', v || 0)}
          value={watch('mapping_id')}
          size={defaultSize}
          sx={defaultSx}
          error={!!errors.mapping_id?.message}
          helperText={errors.mapping_id?.message}
        />

        <Stack direction="row" gap={2}>
          <CustomButton content="Kế tiếp" onClick={onNextRow} />
          <CustomButton content="Mapping" type="submit" />
        </Stack>
      </Stack>
    </form>
  );

  return (
    <Modal
      isVisible={open}
      isShowButtonClose
      renderHeader={() => (
        <Typography variant="h6">Mapping từ {fromLocation?.name}</Typography>
      )}
      onClose={onClose}
      renderContent={renderMappingContent}
    />
  );
};

export default LocationMappings;
