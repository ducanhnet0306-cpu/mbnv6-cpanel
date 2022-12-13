import {
  Autocomplete,
  Dialog,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { ComboBox, CustomButton } from 'components/common';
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
const defaultSx = { width: '100%', background: 'white' };
const defaultSxFilter = { width: 300, background: 'white' };
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Đường(Chưa duyệt)' }];

const formDefaultValues = {
  keyword: '',
  city_id: '',
  district_id: '',
  nameStreet: ''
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
    streetsCpanelByDistrictId,
    deleteUnapproveStreet,
    approveStreet,
    modifyStreet: {
      message: getStreetMessageModify,
      id: addNewStreetId,
      name: addNewStreetName
    },
    addedSuccess
  } = useSelector(state => state.street);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [streetId, setStreetId] = useState();
  const [newStreetId, setNewStreetId] = useState();

  const [districtIdForCreate, setDistrictIdForCreate] = useState();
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
      filterData(data);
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
      filterData(data);
    }
  }, [deleteUnapproveStreet]);

  // Clear reducer when unmount.
  useEffect(() => {
    return () => dispatch(streetAction.clearAllGetUnapproveStreets());
  }, []);

  useEffect(() => {
    return () => dispatch(streetAction.clearAllModifyStreet());
  }, []);

  useEffect(() => {
    return () => dispatch(streetAction.clearAllApproveStreets());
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
    const data = getValues();
    if (dataFilterParse) {
      filterData(dataFilterParse);
      // Lấy ds district theo city_id được lưu trong localStorage.
      dispatch(
        cityAction.getDistrictsByCityId.request({
          cityId: dataFilterParse.city_id
        })
      );
      reset(dataFilterParse);
    } else {
      filterData({ ...data, city_id: 0, district_id: 0, offset: 0, limit: 20 });
      reset({ ...data, city_id: 0, district_id: 0, offset: 0, limit: 20 });
    }
  }, []);

  useEffect(() => {
    if (getStreetMessageModify.content) {
      const { content, type } = getStreetMessageModify;
      toast(content, { type });
    }
  }, [getStreetMessageModify]);

  // Check add street success or not to reset input street name.
  useEffect(() => {
    if (addedSuccess) {
      dispatch(
        streetAction.getStreetsCpanelByDistrictId.success(null, [
          ...streetsCpanelByDistrictId,
          { id: addNewStreetId, name: addNewStreetName }
        ])
      );
      setValue('nameStreet', '');
      setNewStreetId(addNewStreetId);
    }
  }, [addedSuccess]);

  // Dispatch get streetsUnapprove.
  const filterData = data => {
    dispatch(streetAction.getUnapproveStreets.request(data));
  };
  const onSubmit = data => {
    // Nếu city_id và district_id = null thì sẽ gán = 0
    if (data.city_id === null || data.district_id === null) {
      data.city_id = 0;
      data.district_id = 0;
      setValue('city_id', data.city_id);
      setValue('district_id', data.district_id);
    }
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetStreets(data, defaultPage);
  };
  /** router.push có hash, sau đó dispatch lấy ds đường. */
  const pushRouteAndGetStreets = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    filterData(data);
    localStorage.setItem(FilterKeys.StreetsUnapprove, JSON.stringify(data));
  };

  const handleCloseModal = () => {
    setOpenConfirmation(false);
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetStreets(data, page);
  };

  const onApprove = item => {
    const { id } = item;
    dispatch(streetAction.approveStreet.request({ id, is_approved: true }));
  };

  const onDelete = item => {
    setDistrictIdForCreate(item.district_id);
    setOpenConfirmation(true);
    setStreetId(item.id);
    dispatch(
      streetAction.getStreetsCpanelByDistrictId.request({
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

  const onCityChange = v => {
    if (v) {
      dispatch(cityAction.getDistrictsByCityId.request({ cityId: v }));
    }
    setValue('district_id', districtsOptions[0]?.id);
    setValue('city_id', v);
  };

  const onAdd = () => {
    const data = getValues();
    let isExists = false;
    streetsCpanelByDistrictId.forEach(newStreet => {
      if (newStreet.name === data.nameStreet) {
        isExists = true;
        toast.error('Tên đường đã tồn tại');
        setNewStreetId(newStreet.id);
      }
    });
    if (!isExists) {
      dispatch(
        streetAction.addStreetCpanel.request({
          district_id: districtIdForCreate,
          name: data.nameStreet
        })
      );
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
                onClick={() => onApprove(item)}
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
            <ComboBox
              labelAttribute="name"
              valueAttribute="id"
              options={citiesOptions}
              label="Tỉnh/thành"
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={v => onCityChange(v)}
              value={watch('city_id')}
              sx={defaultSxFilter}
              size={defaultSize}
            />

            <ComboBox
              labelAttribute="name"
              valueAttribute="id"
              options={districtsOptions}
              label="Quận/huyện"
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={v => setValue('district_id', v)}
              value={watch('district_id')}
              sx={defaultSxFilter}
              size={defaultSize}
            />

            <FormControl sx={defaultSxFilter}>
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

      <Dialog open={openConfirmation} onClose={handleCloseModal} fullWidth>
        <Stack margin={2} spacing={2} direction="column">
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="h5">Thay đổi tên đường</Typography>
            <Close onClick={handleCloseModal} />
          </Stack>
          {/* <Autocomplete
            id="streetsCpanelByDistrictId"
            name="id"
            options={streetsCpanelByDistrictId}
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
          /> */}

          <ComboBox
            labelAttribute="name"
            valueAttribute="id"
            options={streetsCpanelByDistrictId}
            label="Đường"
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={v => setNewStreetId(v)}
            value={newStreetId}
            sx={defaultSx}
            size={defaultSize}
          />

          <FormControl sx={defaultSx}>
            <Controller
              name="nameStreet"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Đường mới" size={defaultSize} />
              )}
            />
          </FormControl>
          <Stack direction="row" justifyContent="space-between" spacing={1}>
            <CustomButton content="Xác nhận" onClick={replaceStreet} />
            <CustomButton
              theme="buttonCreateSm"
              content="Thêm mới"
              onClick={() => onAdd()}
            />
          </Stack>
        </Stack>
      </Dialog>
    </>
  );
};
export default StreetsUnapprove;
