import {
  Dialog,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { ComboBox, CustomButton, DateFilterForm } from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useMemo, useState } from 'react';
import { Controller, get, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, streetAction } from 'redux/actions';
import { resources } from 'resources';
import {
  FilterKeys,
  MSG_TYPES,
  formatDateTime,
  DATE_RANGE_TYPES,
  dateOnlyFormat
} from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { Close } from '@mui/icons-material';
import { useIsMobile } from 'hooks';
import { parse } from 'query-string';
import { tenDaysAgo } from 'components/common/date-filter/date';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: '100%', background: 'white' };
const defaultSxFilter = { width: 300, background: 'white' };
const defaultLimit = 20;
const defaultPage = 1;
const page_name = 'streetUnapprove';
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const formDefaultValues = {
  keyword: '',
  city_id: '',
  district_id: '',
  limit: 20,
  offset: 0,
  city_id: 0,
  district_id: 0,
  start_date: '',
  end_date: '',
  key_date: DATE_RANGE_TYPES.TEN_DAYS
};

const StreetsUnapprove = () => {
  const { is_approved } = parse(location.hash);
  const BC_data = is_approved
    ? [{ label: 'Đường(Đã duyệt)' }]
    : [{ label: 'Đường(Chưa duyệt)' }];
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const dispatch = useDispatch();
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

    //fetch lại data
    if (approveStreet.page_name === page_name) {
      toast(content, { type });
      const data = getValues();
      const offsetAfterApprove = curPage > 1 ? (curPage - 1) * defaultLimit : 0;
      filterData({ ...data, offset: offsetAfterApprove });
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
      const offsetAfterDelete = curPage > 1 ? (curPage - 1) * defaultLimit : 0;
      filterData({ ...data, offset: offsetAfterDelete });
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
    let dataFilterParse = JSON.parse(dataFilter);
    let data = getValues();
    if (is_approved) {
      if (dataFilterParse) {
        dataFilterParse = { ...dataFilterParse, is_approved: is_approved };
      } else {
        data = {
          ...data,
          is_approved: is_approved
        };
      }
    } else {
      if (dataFilterParse) {
        dataFilterParse = { ...dataFilterParse, is_approved: false };
      }
      data = {
        ...data,
        is_approved: false
      };
    }

    if (dataFilterParse) {
      filterData(dataFilterParse);
      // Lấy ds district theo city_id được lưu trong localStorage.
      dispatch(
        cityAction.getDistrictsByCityId.request({
          cityId: dataFilterParse.city_id
        })
      );
      reset(dataFilterParse);
      setCurPage(dataFilterParse.offset / defaultLimit + 1);
      setRangeDate({
        ...defaultRangeDate,
        keyDate: dataFilterParse.key_date,
        beginDate: dataFilterParse.start_date,
        endDate: dataFilterParse.end_date
      });
    } else {
      dispatch(
        cityAction.getDistrictsByCityId.request({
          cityId: 0
        })
      );
      filterData({
        ...data,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      });
      reset({
        ...data,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      });
    }
  }, [is_approved]);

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

    filterData({
      ...data,
      key_date: rangeDate.keyDate,
      start_date: rangeDate.beginDate,
      end_date: rangeDate.endDate
    });

    localStorage.setItem(
      FilterKeys.StreetsUnapprove,
      JSON.stringify({
        ...data,
        key_date: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      })
    );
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
    dispatch(
      streetAction.approveStreet.request({ id, is_approved: true, page_name })
    );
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

  const unapproveStreet = item => {
    const { id } = item;
    dispatch(
      streetAction.approveStreet.request({ id, is_approved: false, page_name })
    );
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
      is_approved
        ? {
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
                    content="Bỏ duyệt"
                    sx={{ background: '#0096FF' }}
                    onClick={() => unapproveStreet(item)}
                  />
                </Stack>
              );
            }
          }
        : {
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
    [is_approved]
  );

  return (
    <>
      <Head>
        <title>{`${resources.unapproveStreet.listPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }} mb={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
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
            </Stack>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
              marginTop={3}
            >
              {is_approved && (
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
                    sx={defaultSxFilter}
                  />
                </FormControl>
              )}
              <FormControl sx={defaultSxFilter}>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Tên đường"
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
