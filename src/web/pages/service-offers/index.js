import { yupResolver } from '@hookform/resolvers/yup';
import {
  InputLabel,
  MenuItem,
  Select,
  useMediaQuery,
  Dialog
} from '@mui/material';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { Button, Stack, FormControl, TextField } from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  SelectFilter,
  CollapseList,
  ButtonSecondary,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CellTypes, FilterKeys } from 'utils';

import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import { serviceOffersAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { Confirmation } from 'components/common';

const BC_data = [{ label: 'Offer Dịch vụ' }];
const defaultSx = { width: 250 };
const defaultSpacing = 2;
const defaultSize = 'small';
const defaultLimit = 100;

const services = [
  { label: 'Tin nổi bật', value: 16 },
  { label: 'Vip đặc biệt', value: 8 },
  { label: 'Vip 1', value: 4 },
  { label: 'Vip 2', value: 2 },
  { label: 'Vip 3', value: 1 },
  { label: 'Tin thường', value: 128 }
];

const quantity_date = [
  { label: '3 ngày', value: 3 },
  { label: '7 ngày', value: 7 },
  { label: '10 ngày', value: 10 },
  { label: '15 ngày', value: 15 },
  { label: '30 ngày', value: 30 },
  { label: '60 ngày', value: 60 },
  { label: '90 ngày', value: 90 }
];

const servicesOptions = [{ label: 'Tất cả', value: 0 }, ...services];
const quantityDateOptions = [{ label: 'Tất cả', value: 0 }, ...quantity_date];

const formDefaultValues = {
  service_id: 0,
  quantity: 0,
  offset: 0,
  limit: defaultLimit
};

const TYPESTATISTIC = ['offer'];
const TYPELANGSTATISTIC = ['Offer'];
const COLORSEPARATE = ['#6264dd'];

const GROUPS = (() => {
  let startColumns = 5;
  let groupItem = 6;
  const db = [];
  let i = 0;
  TYPELANGSTATISTIC.forEach(x => {
    db.push({
      id: x,
      label: x,
      start: startColumns,
      end: startColumns + groupItem - 1,
      align: 'center',
      color: COLORSEPARATE[0]
    });
  });

  return db;
})();

const schema = yup.object({}).required();

const GetOfferServices = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [serviceOffersIdForDelete, setServiceOffersIdForDelete] =
    useState(null);

  const onAdd = () => {
    router.push({ pathname: '/service-offers/add' }, undefined, {
      shallow: true
    });
  };

  const {
    serviceOffers,
    totalList,
    message,
    loading,
    serviceOffersItems,
    deleteSucceed
  } = useSelector(state => state.serviceOffers);

  // Get data message.
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  const handleClean = () => {
    dispatch(serviceOffersAction.cleanMessage());
  };

  const RECORDCOLUMN = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: '#', minWidth: 70 },
      {
        id: 'name',
        label: 'Tên',
        minWidth: 90
      },
      { id: 'service_name', label: 'Dịch vụ', minWidth: 120 },
      { id: 'quantity', label: 'Số ngày', minWidth: 90 },

      ...(() => {
        const db = [];
        TYPESTATISTIC.forEach((x, i) => {
          const Color = COLORSEPARATE.slice(0);
          const SubType = [
            'Dịch vụ',
            'Số ngày',
            'Số tiền giảm',
            'Phần trăm giảm',
            'Số tiền',
            'Mô tả'
          ];
          [
            'offer_service_name',
            'offer_quantity',
            'offer_discount_amount',
            'offer_discount_percent',
            'offer_amount',
            'description'
          ].forEach((y, i) => {
            console.log(y);
            switch (y) {
              case 'offer_discount_amount':
              case 'offer_amount':
                db.push({
                  id: y,
                  align: 'right',
                  minWidth: 100,
                  type: CellTypes.Money,
                  label: SubType[parseInt(i)],
                  color: Color[parseInt(0)]
                });
                break;
              default:
                db.push({
                  id: y,
                  align: 'right',
                  minWidth: 100,
                  label: SubType[parseInt(i)],
                  color: Color[parseInt(0)]
                });
            }
          });
        });
        return db;
      })(),
      {
        id: 'actions',
        label: 'Thao tác',
        headerAlign: 'right',
        align: 'center',
        render: item => renderActions(item)
      }
    ];
  }, [router]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.serviceOffers)
    );

    if (dataFilter) {
      getServiceOffers({
        service_id: dataFilter.service_id,
        quantity: dataFilter.quantity,
        offset: dataFilter.offset,
        limit: defaultLimit,
        isTotal: true
      });
      reset({ ...dataFilter });
    }
  }, []);

  useEffect(() => {
    if (deleteSucceed) {
      const data = getValues();
      getServiceOffers({
        service_id: data.service_id,
        quantity: data.quantity,
        offset: data.offset,
        limit: defaultLimit
      });
    }
  }, [deleteSucceed]);

  // Functions.
  const getServiceOffers = ({
    service_id,
    quantity,
    offset,
    limit,
    isTotal = true
  }) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

    router.push(
      {
        pathname: '/service-offers',
        hash: stringify({ service_id, quantity, offset, limit })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      serviceOffersAction.getServiceOffers.request({
        service_id,
        quantity,
        offset,
        limit
      })
    );
    if (isTotal) {
      dispatch(
        serviceOffersAction.getTotalServiceOffers.request({
          service_id,
          quantity,
          offset,
          limit
        })
      );
    }

    localStorage.setItem(
      FilterKeys.serviceOffers,
      JSON.stringify({ service_id, quantity, offset, limit })
    );
  };

  //onSubmit
  const onSubmit = () => {
    const data = getValues();
    getServiceOffers({
      service_id: data.service_id,
      quantity: data.quantity,
      limit: defaultLimit,
      offset: 0
    });
  };

  const handleChange = () => {
    const data = getValues();
    return v =>
      getServiceOffers({
        service_id: data.service_id,
        quantity: data.quantity,
        limit: defaultLimit,
        offset: (v - 1) * defaultLimit,
        isTotal: false
      });
  };

  const onDeleteServiceOffers = useCallback(id => {
    setServiceOffersIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(serviceOffersAction.deleteServiceOffers.request({ id }));
  };

  const onCancelDelete = () => {
    setServiceOffersIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  // Render.
  const renderActions = item => {
    const { id } = item;
    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="center">
          <ButtonSecondary
            content="Sửa"
            size="small"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/service-offers/edit',
                  hash: stringify({ id })
                },
                null,
                { shallow: true }
              );
            }}
          />

          <ButtonSecondary
            content="Xóa"
            size="small"
            onClick={() => onDeleteServiceOffers(id)}
          />
        </Stack>
      </>
    );
  };

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <BackdropLoading loading={loading} />
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={defaultSpacing}
            alignItems="center"
          >
            <FormControl sx={defaultSx}>
              <Controller
                name="service_id"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Dịch vụ"
                    dataSource={servicesOptions}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>
            <FormControl sx={defaultSx}>
              <Controller
                name="quantity"
                control={control}
                render={({ field }) => (
                  <SelectFilter
                    {...field}
                    label="Số ngày"
                    dataSource={quantityDateOptions}
                    sx={defaultSx}
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              type="submit"
            />
            <CustomButton
              theme="buttonCreateSm"
              content="Thêm mới"
              onClick={onAdd}
              sx={{ mb: '10px' }}
            />
          </Stack>
        </form>
      </Box>
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          groups={GROUPS}
          columns={RECORDCOLUMN}
          rows={serviceOffersItems}
          count={Math.ceil(totalList?.total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          total={totalList?.total}
          onPageChange={handleChange('page')}
        />
      </Box>
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa Offer dịch vụ chứ?"
        open={openConfirmDelete}
        data={serviceOffersIdForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </Page>
  );
};

export default GetOfferServices;
