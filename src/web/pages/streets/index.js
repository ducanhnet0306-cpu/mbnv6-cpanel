import {
  Autocomplete,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import {
  ComboBox,
  Confirmation,
  CustomButton,
  DateFilterForm
} from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, streetAction } from 'redux/actions';
import { resources } from 'resources';
import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  defaultDateFormat,
  DeviceWidth,
  FilterKeys,
  formatDateTime,
  getOnlyDate,
  MSG_TYPES
} from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { tenDaysAgo, thirtyDaysAgo } from 'components/common/date-filter/date';
import { DatePicker } from '@mui/lab';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 200;
const defaultPage = 1;
const BC_data = [{ label: 'Đường' }];

const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa hiệu lực', value: 2 },
  { label: 'Hiệu lực', value: 1 }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const formDefaultValues = {
  city_id: '',
  district_id: '',
  status: statuses[0].value,
  flag_filter: dateTypes[1].value,
  keyword: '',
  start_date: '',
  end_date: '',
  key_date: DATE_RANGE_TYPES.TEN_DAYS
};

let cities = [];

const Streets = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const {
    getStreets: {
      pageCount,
      streets,
      loading,
      message: getStreetsMessage,
      total
    },
    deleteStreet: deleteStreetMessage
  } = useSelector(state => state.street);

  const [districts, setDistricts] = useState([]);
  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  // Effects.
  useEffect(() => {
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Streets));
    if (dataFilter) {
      setRangeDate({
        ...defaultRangeDate,
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
      dispatch(streetAction.getTotalStreets.request(dataFilter));
      router.push(
        { pathname: '/streets', hash: stringify(dataFilter) },
        undefined,
        {
          shallow: true
        }
      );
    }
  }, []);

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
        setCurPage(data.offset / data.limit + 1);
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

  // Clear reducer when unmount.
  useEffect(() => {
    return () => dispatch(streetAction.clearAllGetStreets());
  }, []);
  // Get data message.
  useEffect(() => {
    if (getStreetsMessage.content) {
      const { content, type } = getStreetsMessage;
      toast(content, { type });
    }
  }, [getStreetsMessage]);
  // Delete message.
  useEffect(() => {
    if (deleteStreetMessage.content) {
      const { content, type } = deleteStreetMessage;
      toast(content, { type });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && streets.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetStreets(data, page);
      }
    }
  }, [deleteStreetMessage]);
  // Dispatch get streets.
  const filterData = (data, isTotal) => {
    dispatch(
      streetAction.getStreets.request({
        ...data,
        key_date: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      })
    );
    if (isTotal) {
      dispatch(
        streetAction.getTotalStreets.request({
          ...data,
          key_date: rangeDate.keyDate,
          start_date: rangeDate.beginDate,
          end_date: rangeDate.endDate
        })
      );
    }
  };
  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetStreets(data, defaultPage);
  };
  /** router.push có hash, sau đó dispatch lấy ds đường. */
  const pushRouteAndGetStreets = (data, page, isTotal = true) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push(
      {
        pathname: '/streets',
        hash: stringify({
          ...data,
          key_date: rangeDate.keyDate,
          start_date: rangeDate.beginDate,
          end_date: rangeDate.endDate
        })
      },
      undefined,
      {
        shallow: true
      }
    );
    localStorage.setItem(
      FilterKeys.Streets,
      JSON.stringify({
        ...data,
        key_date: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      })
    );
    filterData(data, isTotal);
  };
  const onAdd = () => {
    router.push({ pathname: '/streets/add' }, undefined, { shallow: true });
  };
  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  });
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(streetAction.deleteStreet.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetStreets(data, page, false);
  };
  const onCityChange = newCity => {
    if (newCity) {
      setValue('city_id', newCity.id);
      if (newCity.id > 0) {
        const districtIds = citiesConfigs[newCity.id].childs || [];
        let districts = [];
        districtIds.forEach(districtId => {
          districts.push(citiesConfigs[districtId]);
        });
        setValue('district_id', districts[0]?.id);
        setDistricts(districts);
      }
    }
  };

  const columns = useMemo(
    () => [
      { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
      { label: 'Tên', id: 'name', width: 170 },
      {
        label: 'Duyệt',
        id: 'is_approved',
        type: 'checkbox'
      },
      {
        label: 'Hiệu lực',
        id: 'enabled',
        type: 'checkbox'
      },
      {
        label: 'Ngày tạo',
        id: 'created',
        type: 'datetime'
      },
      {
        label: 'Ngày cập nhật',
        id: 'updated',
        type: 'datetime'
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'right',
        render: item => {
          return (
            <Stack
              spacing={defaultSpacing}
              direction="row"
              justifyContent="flex-end"
            >
              <CustomButton
                content="Chi tiết"
                onClick={() =>
                  router.push(
                    {
                      pathname: '/streets/edit',
                      hash: stringify({ id: item.id })
                    },
                    null,
                    { shallow: true }
                  )
                }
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
        <title>{`${resources.street.pageTitle} | ${resources.street.listPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ mb: '10px' }}
          onClick={onAdd}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
              >
                <Autocomplete
                  id="city_id"
                  name="city_id"
                  options={cities}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label="Tỉnh/thành"
                      variant="outlined"
                    />
                  )}
                  getOptionLabel={option => option.name}
                  defaultValue={{
                    id: 30,
                    name: 'TPHCM'
                  }}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={(_event, newCity) => onCityChange(newCity)}
                  style={!isMobile ? defaultSx : { width: '200px' }}
                  size={defaultSize}
                />

                <FormControl
                  sx={!isMobile ? defaultSx : { width: '200px' }}
                  size={defaultSize}
                >
                  <InputLabel id="district_label">Quận/huyện</InputLabel>
                  <Controller
                    name="district_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="district_label"
                        label="Quận/huyện"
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

                <FormControl
                  sx={!isMobile ? defaultSx : { width: '200px' }}
                  size={defaultSize}
                >
                  <InputLabel id="status_label">Trạng thái</InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="status_label"
                        label="Trạng thái"
                      >
                        {statuses.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

                <FormControl sx={!isMobile ? defaultSx : { width: '200px' }}>
                  <InputLabel id="flag_filter_label">Loại thời gian</InputLabel>
                  <Controller
                    name="flag_filter"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="flag_filter_label"
                        label="Loại thời gian"
                        size={defaultSize}
                      >
                        {dateTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
                marginTop={3}
              >
                <FormControl>
                  <DateFilterForm
                    width={250}
                    spacing={{ xs: 1, sm: 2, md: 2 }}
                    size="small"
                    direction={
                      !isMobile ? { xs: 'column', sm: 'row' } : 'column'
                    }
                    value={rangeDate}
                    onChange={setRangeDate}
                    sx={!isMobile ? defaultSx : { width: '200px' }}
                  />
                </FormControl>

                <FormControl sx={!isMobile ? defaultSx : { width: '200px' }}>
                  <Controller
                    name="keyword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Từ khóa"
                        size={defaultSize}
                      />
                    )}
                  />
                </FormControl>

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
            rows={streets}
            page={curPage}
            count={pageCount}
            total={total}
            onPageChange={pageChangeHandler}
          />
        </Box>
      </Page>

      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa tên đường chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};
export default Streets;
