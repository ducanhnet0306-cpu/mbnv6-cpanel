import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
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
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, streetAction } from 'redux/actions';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { resources } from 'resources';
import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  DeviceWidth,
  FilterKeys,
  formatDateTime,
  MSG_TYPES
} from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { tenDaysAgo } from 'components/common/date-filter/date';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 200;
const defaultPage = 1;
const BC_data = [{ label: 'Đường' }];
const page_name = 'street';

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

const formUpdateValues = {
  city_id: '',
  district_id: '',
  code: '',
  name: '',
  code_url: '',
  lat_lng: ''
};

let cities = [];

const RenderDialogEdit = props => {
  const { itemForUpdate, districtsForUpdate } = props;
  const dispatch = useDispatch();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const [districts, setDistricts] = useState([]);
  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: formUpdateValues,
    mode: 'onBlur'
  });
  useEffect(() => {
    reset(itemForUpdate);
  }, []);

  const onUpdate = data => {
    dispatch(
      streetAction.updateStreet.request({
        ...data,
        id: itemForUpdate.id
      })
    );
  };

  useEffect(() => {
    setValue('city_id', itemForUpdate.city_id);
    setValue('district_id', itemForUpdate.district_id);
    setDistricts(districtsForUpdate);
  }, []);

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
  return (
    <>
      <form onSubmit={handleSubmit(onUpdate)}>
        <Stack
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          justifyContent="center"
          marginTop={1}
        >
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

          <CustomButton
            content="Chỉnh sửa"
            width={defaultSx.width}
            sx={{ borderRadius: '24px' }}
            type="submit"
          />
        </Stack>
      </form>
    </>
  );
};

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
    deleteStreet: deleteStreetMessage,
    approveStreet,
    isUpdated
  } = useSelector(state => state.street);

  const { id, message: modifyStreetMessage } = useSelector(
    state => state.street.modifyStreet
  );

  const { street, message: getStreetMessage } = useSelector(
    state => state.street.getStreet
  );

  const [districts, setDistricts] = useState([]);
  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [openDialogEdit, setOpenDialogEdit] = useState(false);
  const [getStreetError, setGetStreetError] = useState(false);
  const [itemForUpdate, setItemForUpdate] = useState();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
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

  //Sau khi " Bỏ duyệt" sẽ load lại trang
  useEffect(() => {
    const { content, type } = approveStreet.message;

    //fetch lại data
    if (approveStreet.page_name === page_name) {
      toast(content, { type });
      const data = getValues();
      filterData(
        {
          ...data,
          key_date: rangeDate.keyDate,
          start_date: rangeDate.beginDate,
          end_date: rangeDate.endDate
        },
        true
      );
    }
  }, [approveStreet]);

  useEffect(() => {
    const data = getValues();
    if (isUpdated) {
      filterData(
        {
          ...data,
          key_date: rangeDate.keyDate,
          start_date: rangeDate.beginDate,
          end_date: rangeDate.endDate
        },
        true
      );
    }
  }, [isUpdated]);

  // Thông báo Update.
  useEffect(() => {
    if (modifyStreetMessage.content) {
      const { type, content } = modifyStreetMessage;
      toast(content, { type });
      if (modifyStreetMessage.type === MSG_TYPES.SUCCESS) {
        dispatch(streetAction.clearAllModifyStreet());
      }
    }
  }, [modifyStreetMessage]);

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

  // Dispatch get streets.
  const filterData = (data, isTotal) => {
    dispatch(streetAction.getStreets.request(data));
    if (isTotal) {
      dispatch(streetAction.getTotalStreets.request(data));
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
    filterData(
      {
        ...data,
        key_date: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      },
      isTotal
    );
  };
  const onAdd = () => {
    router.push(
      {
        pathname: '/streets/add',
        hash: stringify({
          city_id: watch('city_id'),
          district_id: watch('district_id')
        })
      },
      undefined,
      { shallow: true }
    );
  };
  const viewApprovedStreets = () => {
    router.push(
      {
        pathname: '/street-unapprove',
        hash: stringify({
          is_approved: true
        })
      },
      undefined,
      { shallow: true }
    );
  };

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

  const unapproveStreet = item => {
    const { id } = item;
    dispatch(
      streetAction.approveStreet.request({ id, is_approved: false, page_name })
    );
  };

  const onClickDialogEdit = item => {
    setOpenDialogEdit(true);
    const data = getValues();
    setItemForUpdate({ ...item, city_id: data.city_id });
  };

  const onClickCloseDialogEdit = () => {
    setOpenDialogEdit(false);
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
              {item.is_approved && (
                <CustomButton
                  content="Bỏ duyệt"
                  onClick={() => unapproveStreet(item)}
                />
              )}

              <CustomButton
                content="Chi tiết"
                onClick={() => onClickDialogEdit(item)}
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

      {/* Edit */}
      <Stack mb={1}>
        <Dialog
          open={openDialogEdit}
          onClose={onClickCloseDialogEdit}
          fullWidth={isMobile ? false : true}
          fullScreen={isMobile ? true : false}
          scroll="body"
        >
          <Stack p="0 16px 0 16px">
            <DialogTitle sx={{ padding: '8px 16px' }}>
              <Stack
                spacing={2}
                direction="row"
                justifyContent={isMobile ? 'space-between' : 'center'}
                alignItems="center"
              >
                {isMobile ? (
                  <ArrowBackIosIcon
                    onClick={onClickCloseDialogEdit}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : null}

                <Typography variant="h6" fontWeight="bold">
                  Chỉnh sửa đường
                </Typography>
                {isMobile ? <div></div> : null}
              </Stack>
            </DialogTitle>

            <DialogContent sx={{ maxHeight: 450 }}>
              {
                <RenderDialogEdit
                  itemForUpdate={itemForUpdate}
                  districtsForUpdate={districts}
                />
              }
            </DialogContent>
          </Stack>
        </Dialog>
      </Stack>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack direction="row" spacing={2}>
          <CustomButton
            theme="buttonCreateSm"
            content="Thêm mới"
            sx={{ mb: '10px' }}
            onClick={onAdd}
          />
          <CustomButton
            content="Đối soát đường đã duyệt"
            sx={{ mb: '10px', width: '200px' }}
            onClick={viewApprovedStreets}
          />
        </Stack>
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
