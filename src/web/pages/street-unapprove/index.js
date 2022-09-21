import {
  Autocomplete,
  Dialog,
  FormControl,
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
import { MSG_TYPES, parseHashLocation } from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { Close } from '@mui/icons-material';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Đường(Chưa duyệt)' }];

const formDefaultValues = {
  keyword: ''
};

const StreetsUnapprove = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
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
  //   const [idToDelete, setIdToDelete] = useState(null);
  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });
  const isMobile = useIsMobile();

  // Fetch cities config.
  useEffect(() => {
    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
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

  // Dispatch get streetsUnapprove.
  const filterData = data => {
    dispatch(streetAction.getUnapproveStreets.request(data));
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

  const columns = useMemo(
    () => [
      { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
      { label: 'Tỉnh/thành', id: 'city_name', width: 170 },
      { label: 'Quận/huyện', id: 'district_name', width: 170 },
      { label: 'Tên đường', id: 'name', width: 170 },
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
                content="Duyệt"
                onClick={() => onApprove(item.id)}
              />

              <CustomButton content="Xóa" onClick={() => onDelete(item)} />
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
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControl sx={!isMobile ? defaultSx : { width: '200px' }}>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Từ khóa" size={defaultSize} />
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
        </Box>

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
