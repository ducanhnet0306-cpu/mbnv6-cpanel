import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { servicePriceAction } from 'redux/actions';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import { parse, stringify } from 'query-string';
import SimpleTable from 'components/common/simple-table-design';
import { useGetUsernameById } from 'hooks';
import CustomButton from 'components/common/custom-button';
import { servicePackages } from 'utils';
import { toast } from 'react-toastify';
import { Loading } from 'components/common';
const ServicePrices = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();
  const [serviceId, setServiceId] = useState(undefined);
  // Get data.
  const { servicePricesByServiceId, updateState, message, refesh } =
    useSelector(state => state.servicePrice);
  const { loading: getting, result } = servicePricesByServiceId;
  const { loading: updating, message: resultOfUpdate } = updateState;

  // Handle page.

  useEffect(() => {
    if (location.hash) {
      let { id } = parse(location.hash);
      setServiceId(id);
    } else {
      setServiceId(servicePackages[0].id);
    }
  }, []);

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
      { label: 'amount', id: 'amount', minWidth: 50 },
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
              <CustomButton
                content="Xóa"
                onClick={() =>
                  dispatch(
                    servicePriceAction.deleteServicePrice.request({
                      id: item.id
                    })
                  )
                }
              />
            </Stack>
          );
        }
      }
    ];
  });

  return (
    <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Bảng giá' }]} />}>
      <CustomButton
        theme="buttonCreateSm"
        onClick={() => router.push(`/service-prices/add#id=${serviceId}`)}
        content="Thêm mới"
      />
      <br />
      <Box fullWidth>
        <FormControl fullWidth>
          <InputLabel id="service-name">Dịch vụ</InputLabel>
          <Select
            label="Dịch vụ"
            labelId="service-name"
            value={serviceId || servicePackages[0].id}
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

      <Loading loading={getting || updating} />
      <br />
      <Box
        fullWidth
        isPadding={false}
        style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
      >
        <SimpleTable
          rows={result || []}
          columns={columns}
          page={1}
          count={1}
          onChange={() => void 0}
        />
      </Box>
    </Page>
  );
};

export default ServicePrices;
