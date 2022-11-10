import {
  Autocomplete,
  Dialog,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton } from 'components/common';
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
import { FilterKeys, MSG_TYPES, parseHashLocation } from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { Close } from '@mui/icons-material';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300, background: 'white' };
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Đường(Chưa duyệt)' }];

const formDefaultValues = {
  keyword: '',
  city_id: '',
  district_id: ''
};

const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: 380
    }
  }
};

const StreetsUnapprove = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { cities, districts } = useSelector(state => state.city);
  const {
    getUnapproveStreets: {
      pageCount,
      streetsUnapprove,
      loading,
      message: getStreetsMessage,
      total
    },
    streetsByDistrictId,
    deleteUnapproveStreet,
    approveStreet
  } = useSelector(state => state.street);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [streetId, setStreetId] = useState();
  const [newStreetId, setNewStreetId] = useState();
  // const [districts, setDistricts] = useState([]);
  //   const [idToDelete, setIdToDelete] = useState(null);
  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });
  const isMobile = useIsMobile();

  const citiesOptions = [{ id: 0, name: 'Tất cả' }, ...cities];
  const districtsOptions = [{ id: 0, name: 'Tất cả' }, ...districts];

  // Fetch cities.
  useEffect(() => {
    dispatch(cityAction.getCities.request());
  }, []);

  //Sau khi "Duyệt" sẽ load lại trang
  useEffect(() => {
    const { content, type } = approveStreet.message;

    if (content) {
      toast(content, { type });
    }

    //fetch lại data
    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      pushRouteAndGetStreets(data, curPage);
    }
  }, [approveStreet]);

  //Sau khi thay thế tên đường sẽ tải lại trang
  useEffect(() => {
    const { content, type } = deleteUnapproveStreet.message;

    if (content) {
      toast(content, { type });
    }

    //fetch lại data
    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      pushRouteAndGetStreets(data, curPage);
    }
  }, [deleteUnapproveStreet]);

  // Clear reducer when unmount.
  useEffect(() => {
    return () => dispatch(streetAction.clearAllGetUnapproveStreets());
  }, []);

  // Get hash params
  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash, ['keyword']);
      setCurPage(data.offset / data.limit + 1);
      reset(data);
      filterData(data);
    } else {
      setCurPage(defaultPage);
    }
  }, []);

  // Get data message.
  useEffect(() => {
    if (getStreetsMessage.content) {
      const { content, type } = getStreetsMessage;
      toast(content, { type });
    }
  }, [getStreetsMessage]);

  // Get filter from localStorage and fetch data
  useEffect(() => {
    const dataFilter = localStorage.getItem(FilterKeys.StreetsUnapprove);
    const dataFilterParse = JSON.parse(dataFilter);
    if (dataFilterParse) {
      router.push(
        { pathname: '/street-unapprove', hash: stringify(dataFilterParse) },
        undefined,
        {
          shallow: true
        }
      );
      filterData(dataFilterParse);
      reset({ ...formDefaultValues, ...dataFilterParse });
    }
  }, []);

  // Dispatch get streetsUnapprove.
  const filterData = data => {
    dispatch(streetAction.getUnapproveStreets.request(data));
    localStorage.setItem(FilterKeys.StreetsUnapprove, JSON.stringify(data));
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
    router.push(
      { pathname: '/street-unapprove', hash: stringify(data) },
      undefined,
      {
        shallow: true
      }
    );
    filterData(data);
  };

  const handleCloseModal = () => {
    setOpenConfirmation(false);
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetStreets(data, page);
  };

  const onApprove = useCallback(id => {
    dispatch(streetAction.approveStreet.request({ id }));
  }, []);

  const onDelete = item => {
    setOpenConfirmation(true);
    setStreetId(item.id);
    dispatch(
      streetAction.getStreetsByDistrictId.request({
        districtId: item.district_id
      })
    );
  };

  const replaceStreet = () => {
    dispatch(
      streetAction.deleteUnapproveStreet.request({
        id: streetId,
        new_street_id: newStreetId
      })
    );
    setOpenConfirmation(false);
  };

  const onCityChange = newCity => {
    const { id } = newCity;
    if (newCity) {
      setValue('city_id', id);
      if (id) {
        dispatch(cityAction.getDistrictsByCityId.request({ cityId: id }));
      }
      setValue('district_id', districtsOptions[0]?.id);
    }
  };

  const columns = useMemo(
    () => [
      { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
      { label: 'Tỉnh/thành', id: 'city_name', minWidth: 170 },
      { label: 'Quận/huyện', id: 'district_name', minWidth: 170 },
      { label: 'Tên đường', id: 'name', minWidth: 170 },
      {
        label: 'Ngày tạo',
        id: 'created',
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
                content="Duyệt"
                sx={{ background: '#0096FF' }}
                onClick={() => onApprove(item.id)}
              />

              <CustomButton
                content="Xóa"
                sx={{ background: '#47B5FF' }}
                onClick={() => onDelete(item)}
              />
            </Stack>
          );
        }
      }
    ],
    []
  );

  console.log('citiesOptions: ', citiesOptions);

  return (
    <>
      <Head>
        <title>{`${resources.unapproveStreet.listPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={1}
          >
            <Autocomplete
              id="city_id"
              options={citiesOptions}
              renderInput={params => (
                <TextField {...params} label="Tỉnh/thành" variant="outlined" />
              )}
              getOptionLabel={option => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(_event, newCity) => onCityChange(newCity)}
              defaultValue={citiesOptions[0]}
              style={defaultSx}
              size={defaultSize}
            />

            <FormControl sx={defaultSx} size={defaultSize}>
              <InputLabel id="district_label">Quận/huyện</InputLabel>
              <Controller
                name="district_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="district_label"
                    label="Quận/huyện"
                    MenuProps={MenuProps}
                  >
                    {districtsOptions.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Tên đường" size={defaultSize} />
                )}
              />
            </FormControl>

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
            />
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={streetsUnapprove}
            page={curPage}
            count={pageCount}
            total={total}
            onPageChange={pageChangeHandler}
          />
        </Box>
      </Page>

      <Dialog open={openConfirmation} onClose={handleCloseModal}>
        <Stack margin={2} spacing={2} direction="column">
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="h5">Thay đổi tên đường</Typography>
            <Close onClick={handleCloseModal} />
          </Stack>
          <Autocomplete
            id="streetsByDistrictId"
            name="id"
            options={streetsByDistrictId}
            renderInput={params => (
              <TextField {...params} label="Đường" variant="outlined" />
            )}
            getOptionLabel={option => option.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            style={defaultSx}
            size={defaultSize}
            onChange={(_event, newStreet) => {
              if (newStreet) {
                setNewStreetId(newStreet.id);
              }
            }}
          />
          <Stack direction="row" justifyContent="space-between" spacing={1}>
            <CustomButton content="Xác nhận" onClick={replaceStreet} />
            <CustomButton content="Đóng" onClick={handleCloseModal} />
          </Stack>
        </Stack>
      </Dialog>
    </>
  );
};
export default StreetsUnapprove;
