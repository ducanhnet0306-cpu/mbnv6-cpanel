import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import {
  serviceAction,
  servicePriceAction,
  userCpanelAction
} from 'redux/actions';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { parse, stringify } from 'query-string';
import SimpleTable from 'components/common/simple-table-design';
import { useGetUsernameById, useIsMobile } from 'hooks';
import CustomButton from 'components/common/custom-button';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation } from 'components/common';
import { CellTypes, defaultDateTimeFormat } from 'utils';
import { DateTimePicker } from '@mui/lab';
import { servicePriceServices } from 'services';
import { format } from 'date-fns';

const defaultSize = 'small';
const defaultSx = { width: '200px', background: 'white' };

const ServicePrices = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const [serviceId, setServiceId] = useState(0);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [openConfirmClearCache, setOpenConfirmClearCache] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [date, setDate] = useState(new Date());
  // Get data.
  const {
    servicePricesByServiceId,
    updateState,
    message,
    refesh,
    loading,
    serviceCacheInterval
  } = useSelector(state => state.servicePrice);
  const { loading: getting, result } = servicePricesByServiceId;
  const { loading: updating, message: resultOfUpdate } = updateState;
  const { loading: cacheIntervalLoading, result: resultCacheInterval } =
    serviceCacheInterval;
  const { getRoles } = useSelector(x => x.userCpanel);
  const { result: roleList } = getRoles;

  const { allServices: servicePackages } = useSelector(s => s.service);

  // Handle page.
  useEffect(() => {
    if (location.hash) {
      let { id } = parse(location.hash);
      setServiceId(id);
    } else {
      setServiceId(servicePackages[0]?.id || 0);
    }

    dispatch(servicePriceAction.getServiceCacheInterval.request());
  }, []);

  useEffect(() => {
    if (servicePackages.length === 0) {
      dispatch(serviceAction.getAllServices.request());
    }
  }, [servicePackages.length]);

  useEffect(() => {
    if (serviceId) {
      dispatch(
        servicePriceAction.getServicePricesByServiceId.request({
          id: serviceId
        })
      );
      router.push({
        pathname: '/service-prices',
        hash: stringify({ id: serviceId })
      });
    }
  }, [serviceId]);

  useEffect(() => {
    if (resultOfUpdate?.type !== undefined) {
      let { type, content } = resultOfUpdate;
      toast(content, { type });
      dispatch(servicePriceAction.clearAllMessage());
    }
  }, [resultOfUpdate]);

  useEffect(() => {
    if (message?.type !== undefined) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(servicePriceAction.clearAllMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      dispatch(
        servicePriceAction.getServicePricesByServiceId.request({
          id: serviceId
        })
      );
    }
  }, [refesh]);

  useEffect(() => {
    dispatch(userCpanelAction.getRoles.request());

    return () => dispatch(userCpanelAction.resetState);
  }, []);

  // Handle error of getRoles action
  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = getRoles;
    if (!loading && type) {
      toast(content, { type });
      dispatch(servicePriceAction.clearAllMessage());
    }
  }, [getRoles.message]);

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(servicePriceAction.deleteServicePrice.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };
  const handleClearCache = async date => {
    const resp = await servicePriceServices.clearCacheServicePrice({
      start_date: date
    });
    if (resp.success) {
      toast.success(resp.response?.message);
      dispatch(servicePriceAction.getServiceCacheInterval.request());
    } else {
      toast.error(resp.response?.message);
    }

    setOpenConfirmClearCache(false);
  };
  // Setup Table.
  const getUserName = useGetUsernameById();
  const columns = useMemo(() => {
    return [
      {
        label: 'STT',
        id: 'index',
        type: 'index',
        minWidth: 50,
        align: 'center'
      },
      { label: 'amount', id: 'amount', minWidth: 50, type: CellTypes.Money },
      { label: 'unit', id: 'unit', minWidth: 50 },
      { label: 'plus', id: 'plus', minWidth: 50 },
      { label: 'plus_fixed', id: 'plus_fixed', minWidth: 50 },
      { label: 'discount', id: 'discount', minWidth: 50 },
      { label: 'discount_fixed', id: 'discount_fixed', minWidth: 50 },
      { label: 'quantity_from', id: 'quantity_from', minWidth: 50 },
      { label: 'quantity_to', id: 'quantity_to', minWidth: 50 },
      { label: 'start_date', id: 'start_date', minWidth: 100, type: 'date' },
      { label: 'end_date', id: 'end_date', minWidth: 100, type: 'date' },
      {
        label: 'enabled',
        id: 'enabled',
        minWidth: 50,
        type: 'checkbox',
        align: 'center'
      },
      {
        label: 'created_by',
        id: 'created_by',
        minWidth: 50,
        render: item => <>{getUserName(item.created_by)}</>
      },
      {
        label: 'updated_by',
        id: 'updated_by',
        minWidth: 50,
        render: item => <>{getUserName(item.updated_by)}</>
      },
      { label: 'created', id: 'created', minWidth: 50, type: 'datetime' },
      { label: 'updated', id: 'updated', minWidth: 50, type: 'datetime' },
      {
        label: 'Thao tác',
        id: 'functions',
        align: 'right',
        minWidth: 50,
        render: item => {
          return (
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <CustomButton
                content="Sửa"
                onClick={() =>
                  router.push(`/service-prices/edit#id=${item.id}`)
                }
              />
              <CustomButton content="Xóa" onClick={() => onDelete(item.id)} />
            </Stack>
          );
        }
      }
    ];
  });

  // Loading initial
  if (getRoles.loading || !roleList) {
    return <BackdropLoading loading={getRoles.loading} />;
  }

  return (
    <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Bảng giá' }]} />}>
      <Stack
        direction={isMobile ? 'column' : 'row'}
        mb={1}
        spacing={2}
        alignItems="center"
      >
        <DateTimePicker
          label="Chọn ngày"
          value={date}
          onChange={newValue => setDate(newValue)}
          inputFormat={defaultDateTimeFormat}
          ampm={false}
          minDate={new Date()}
          renderInput={params => (
            <TextField {...params} size={defaultSize} sx={defaultSx} />
          )}
        />
        <CustomButton
          onClick={() => setOpenConfirmClearCache(true)}
          content="Clear cache"
        />
        {resultCacheInterval?.start_date && (
          <TextField
            value={format(
              new Date(resultCacheInterval?.start_date),
              'dd/MM/yyyy HH:mm'
            )}
            size={defaultSize}
            sx={{ width: '150px', background: 'white' }}
            inputProps={{ readOnly: true }}
            label="Ngày cache được clear"
          />
        )}

        <CustomButton
          theme="buttonCreateSm"
          onClick={() => router.push(`/service-prices/add#id=${serviceId}`)}
          content="Thêm mới"
        />
      </Stack>

      <Box fullWidth>
        <FormControl fullWidth size="small">
          <InputLabel id="service-name">Dịch vụ</InputLabel>
          <Select
            label="Dịch vụ"
            labelId="service-name"
            value={serviceId}
            onChange={e => setServiceId(e.target.value)}
          >
            {servicePackages.map(service => (
              <MenuItem key={service.id} value={service.id}>
                {service.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <BackdropLoading
        loading={getting || updating || cacheIntervalLoading || loading}
      />

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          rows={result || []}
          columns={columns}
          page={1}
          count={1}
          onChange={() => void 0}
        />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />

      <Confirmation
        title="Xác nhận clear cache"
        content="Bạn chắc chắn muốn clear cache chứ?"
        open={openConfirmClearCache}
        data={date}
        onConfirm={handleClearCache}
        onCancel={() => setOpenConfirmClearCache(false)}
      />
    </Page>
  );
};

export default ServicePrices;
