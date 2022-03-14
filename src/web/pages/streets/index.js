import { LoadingButton } from '@mui/lab';
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { Confirmation, Title } from 'components/common';
import DataTable, {
  RenderIsActive,
  RenderDate
} from 'components/common/data-table';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, streetAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES } from 'utils';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
const defaultLimit = 20;
const defaultPage = 1;

const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa duyệt', value: 1 },
  { label: 'Đã duyệt', value: 2 }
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
    getStreets: { pageCount, streets, loading, message: getStreetsMessage },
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

  const selectedCityId = watch('city_id');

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
    return () => dispatch(streetAction.clearAllGetStreetsMessage());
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
      const onClose = () => dispatch(streetAction.clearDeleteStreetMessage());
      toast(content, { type, onClose });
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
  };

  /** router.push có hash, sau đó dispatch lấy ds đường. */
  const pushRouteAndGetStreets = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/streets', hash: stringify(data) });
    filterData(data);
  };

  const onAdd = () => {
    router.push({ pathname: '/streets/street' }, undefined, { shallow: true });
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

  const pageChangeHandler = (e, page) => {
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
      { Header: '#', accessor: 'index', width: 70 },
      { accessor: 'id', Header: 'ID' },
      { Header: 'Tên', accessor: 'name', width: 170 },
      { Header: 'Hiệu lực', accessor: 'enabled', Cell: RenderIsActive },
      { Header: 'Duyệt', accessor: 'is_approved', Cell: RenderIsActive },
      { Header: 'Ngày tạo', accessor: 'created', Cell: RenderDate },
      { Header: 'Ngày cập nhật', accessor: 'updated', Cell: RenderDate },
      {
        id: 'commands',
        Header: '',
        Cell: cell => {
          const { id } = cell.row.values;
          return (
            <Stack spacing={defaultSpacing} direction="row">
              <Button
                variant="outlined"
                onClick={() =>
                  router.push(
                    { pathname: '/streets/street', hash: stringify({ id }) },
                    null,
                    { shallow: true }
                  )
                }
              >
                Sửa
              </Button>

              <Button
                color="error"
                variant="outlined"
                onClick={() => onDelete(id)}
              >
                Xoá
              </Button>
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

      <MainContent>
        <Title name="Danh sách tên đường" />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth>
              <InputLabel id="city_label">Tỉnh/thành</InputLabel>
              <Controller
                name="city_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="city_label"
                    label="Tỉnh/thành"
                    sx={defaultSx}
                    size={defaultSize}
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
              <InputLabel id="district_label">Quận/huyện</InputLabel>
              <Controller
                name="district_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="district_label"
                    label="Quận/huyện"
                    sx={defaultSx}
                    size={defaultSize}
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

            <FormControl fullWidth>
              <InputLabel id="status_label">Trạng thái</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="status_label"
                    label="Trạng thái"
                    sx={defaultSx}
                    size={defaultSize}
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

            <Controller
              name="keyword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Từ khóa"
                  size={defaultSize}
                />
              )}
            />
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton type="submit" variant="outlined" loading={loading}>
              Hiển thị
            </LoadingButton>
            <Button variant="outlined" onClick={onAdd}>
              Thêm mới
            </Button>
          </Stack>
        </form>

        <DataTable
          stickyHeader
          columns={columns}
          items={streets}
          limit={defaultLimit}
          loading={loading}
          mode="normal"
          page={curPage}
          pageCount={pageCount}
          onChange={pageChangeHandler}
        />

        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa tên đường chứ?"
          open={openConfirmation}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </MainContent>
    </>
  );
};

export default Streets;
