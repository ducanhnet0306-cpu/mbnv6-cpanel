import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import { Confirmation, CustomButton } from 'components/common';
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
import { DeviceWidth, MSG_TYPES } from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300 };
const defaultLimit = 200;
const defaultPage = 1;
const BC_data = [{ label: 'Đường' }];

const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa hiệu lực', value: 2 },
  { label: 'Hiệu lực', value: 1 }
];

const formDefaultValues = {
  city_id: '',
  district_id: '',
  status: statuses[0].value,
  keyword: ''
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
  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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
        filterData(data);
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
  const filterData = data => {
    dispatch(streetAction.getStreets.request(data));
  };
  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetStreets(data, defaultPage);
    console.log('data: ', data);
  };
  /** router.push có hash, sau đó dispatch lấy ds đường. */
  const pushRouteAndGetStreets = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/streets', hash: stringify(data) }, undefined, {
      shallow: true
    });
    filterData(data);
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
    pushRouteAndGetStreets(data, page);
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

  const columns = useMemo(
    () => [
      { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
      { label: 'Tên', id: 'name', width: 170 },
      {
        label: 'Duyệt',
        id: ' is_approved',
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
                content="Sửa"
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

              <CustomButton content="Xóa" onClick={() => onDelete(item.id)} />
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
                <FormControl
                  sx={!isMobile ? defaultSx : { width: '200px' }}
                  size={defaultSize}
                >
                  <InputLabel id="city_label">Tỉnh/thành</InputLabel>
                  <Controller
                    name="city_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="city_label"
                        label="Tỉnh/thành"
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
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
                marginTop={3}
              >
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
