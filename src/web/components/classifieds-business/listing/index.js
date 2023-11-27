import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  DateFilterForm,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import { useIsMobile } from 'hooks';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  MSG_TYPES,
  StatusApprovedBusiness,
  StatusBusiness,
  StatusDisPlayBusiness,
  dateOnlyFormat,
  formatDateTime
} from 'utils';
import { Controller, useForm } from 'react-hook-form';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useDispatch, useSelector } from 'react-redux';
import { userAction, userBusinessAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { ButtonWrapper, ImageListing, ImageWrapperListing } from '../style';

const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

const keyword_types = [
  { label: 'Sđt doanh nghiệp', value: 'phone' },
  { label: 'Tên người duyệt', value: 'approved_by' }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const DateTypes = [
  { label: 'Ngày cập nhật', value: 0 },
  { label: 'Ngày duyệt', value: 1 }
];

const defaultValues = {
  end_date: formatDateTime(Date.now(), dateOnlyFormat),
  start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  keyword: '',
  keyword_type: keyword_types[0].value,
  offset: 0,
  limit: defaultLimit,
  date_type: DateTypes[0].value,
  status_approved: StatusApprovedBusiness[1].value,
  status_display: StatusDisPlayBusiness[1].value
};

const ListingClassifiedsBusiness = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const {
    userBusinessListing,
    loading,
    total,
    message,
    deleteBusiness: { message: messageDelete }
  } = useSelector(state => state.userBusiness);
  const { compactCpanels } = useSelector(state => state.user);

  const [nVCS, setNVCS] = useState([]);
  const [itemDeleted, setItemDeleted] = useState({});
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    dispatch(userAction.compactCpanels.request());
  }, []);

  useEffect(() => {
    dispatch(userBusinessAction.getInvalidMessage.request());
  }, []);

  useEffect(() => {
    const paramsPath = parse(location.hash, {
      parseNumbers: true
    });
    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath
      });
      fetchData(paramsPath, paramsPath.offset, defaultLimit);
    }
  }, []);

  // Groups for key filter
  useEffect(() => {
    const result = compactCpanels.map(item => {
      return { label: item.user_name, value: item.id };
    });
    setNVCS([...result]);
  }, [compactCpanels]);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    return () => dispatch(userBusinessAction.cleanMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(userBusinessAction.cleanMessage());
    }
  }, [message]);

  // Delete action
  useEffect(() => {
    if (messageDelete?.content) {
      const { type, content } = messageDelete;
      const onClose = () => dispatch(userBusinessAction.cleanMessageDelete());
      toast(content, { type, onClose });

      if (messageDelete.type === MSG_TYPES.SUCCESS) {
        const dataFilter = JSON.parse(
          localStorage.getItem(FilterKeys.ClassifiedsBusiness)
        );
        fetchData(dataFilter, dataFilter.offset, dataFilter.limit);
      }
    }
    onCancelDelete();
  }, [messageDelete]);

  // Action fetch data
  const fetchData = (params, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);

    const builtParams = {
      end_date: params?.end_date,
      start_date: params?.start_date,
      keyword: params?.keyword,
      keyword_type: params?.keyword_type,
      date_type: params?.date_type,
      status_approved: params?.status_approved,
      status_display: params?.status_display,
      offset: offset,
      limit: limit
    };

    const newParams =
      StatusApprovedBusiness[0].value === params?.status_approved
        ? { ...builtParams, status_invalid: params?.status_invalid }
        : builtParams;

    router.push(
      {
        pathname: '/classifieds-business',
        hash: stringify(newParams)
      },
      undefined,
      {
        shallow: true
      }
    );

    dispatch(userBusinessAction.getListingUserBusiness.request(newParams));
    dispatch(userBusinessAction.getTotalUserBusiness.request(newParams));

    localStorage.setItem(
      FilterKeys.ClassifiedsBusiness,
      JSON.stringify(newParams)
    );
  };

  const onPageChange = () => {
    const data = getValues();
    const params = {
      ...data
    };
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
  };

  const handleDeleteUserBusiness = item => {
    setItemDeleted(item);
    setOpenConfirmation(true);
  };

  const onConfirmDelete = () => {
    const { id, is_deleted } = itemDeleted;
    const params = {
      id,
      is_deleted: is_deleted ? false : true
    };
    dispatch(userBusinessAction.deleteUserBusiness.request(params));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
  };

  const handelLinkToUpdateClassifiedsBusiness = item => {
    router.push({
      pathname: '/classifieds-business/update',
      hash: stringify({
        id: item.id
      })
    });
  };

  const renderAction = item => {
    return (
      <>
        <Stack spacing={1} direction="row" justifyContent="flex-end">
          {!item?.is_deleted && (
            <CustomButton
              content="Duyệt"
              onClick={() => handelLinkToUpdateClassifiedsBusiness(item)}
            />
          )}
          <ButtonWrapper onClick={() => handleDeleteUserBusiness(item)}>
            {item?.is_deleted ? 'Khôi phục' : 'Xóa'}
          </ButtonWrapper>
        </Stack>
      </>
    );
  };

  const columns = [
    { id: 'index', label: 'Stt', minWidth: 30 },
    { id: 'phone', label: 'SĐT Doanh nghiệp' },
    {
      id: 'image',
      label: 'Logo',
      minWidth: 120,
      render: item => {
        return (
          <>
            <ImageWrapperListing>
              {item?.image === 'default_image' ? (
                <ImageListing />
              ) : (
                <ImageListing src={item?.image} />
              )}
            </ImageWrapperListing>
          </>
        );
      }
    },
    { id: 'image_invalid', label: 'Nội dung lỗi logo', minWidth: 150 },
    { id: 'name', label: 'Tên doanh nghiệp', minWidth: 150 },
    { id: 'name_invalid', label: 'Nội dung lỗi đặt tên', minWidth: 150 },
    {
      id: 'updated_display',
      label: 'Thời gian cập nhật',
      minWidth: 120
    },
    { id: 'approved_name', label: 'Người duyệt', minWidth: 120 },
    {
      id: 'approved_at_display',
      label: 'Thời gian duyệt',
      minWidth: 120
    },
    {
      id: 'fn',
      label: 'Thao tác',
      align: 'right',
      minWidth: 100,
      render: item => renderAction(item)
    }
  ];

  const renderTableListing = useMemo(() => {
    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns}
          rows={userBusinessListing}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
        />
      </Box>
    );
  }, [userBusinessListing, total, watch('offset'), defaultLimit, columns]);

  const renderTypeOfKeyWork = useMemo(
    () => {
      return (
        <FormControl
          sx={!isMobile ? defaultSx : defaultMaxSx}
          size={defaultSize}
        >
          <Controller
            name="keyword"
            control={control}
            render={({ field }) => {
              return (
                <>
                  {watch('keyword_type') === 'phone' ? (
                    <PhoneInput
                      {...field}
                      id="keyword"
                      label="Từ khóa"
                      size={defaultSize}
                      sx={!isMobile ? defaultSx : defaultMaxSx}
                      error={!!errors.keyword}
                      helperText={errors.keyword ? errors.keyword?.message : ''}
                    />
                  ) : (
                    <SelectFilter
                      label="NVCS"
                      value={watch('keyword')}
                      onChange={v => setValue('keyword', v)}
                      dataSource={nVCS}
                      sx={!isMobile ? defaultSx : defaultMaxSx}
                      size={defaultSize}
                    />
                  )}
                </>
              );
            }}
          />
        </FormControl>
      );
    },
    [watch('keyword_type'), isMobile, defaultValues, watch('keyword')],
    nVCS
  );

  const renderFilterStatusBusiness = useMemo(() => {
    return (
      <>
        <FormControl
          sx={!isMobile ? defaultSx : defaultMaxSx}
          size={defaultSize}
        >
          <InputLabel id="status_display">Trạng thái hiển thị</InputLabel>
          <Controller
            name="status_display"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="status_display"
                label="Trạng thái hiển thị"
              >
                {StatusDisPlayBusiness.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>

        <FormControl
          sx={!isMobile ? defaultSx : defaultMaxSx}
          size={defaultSize}
        >
          <InputLabel id="status_approved_label">Trạng thái duyệt</InputLabel>
          <Controller
            name="status_approved"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="status_approved_label"
                label="Trạng thái duyệt"
              >
                {StatusApprovedBusiness.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>

        {StatusApprovedBusiness[0].value === watch('status_approved') && (
          <FormControl
            sx={!isMobile ? defaultSx : defaultMaxSx}
            size={defaultSize}
          >
            <InputLabel id="status_invalid">Trạng thái</InputLabel>
            <Controller
              name="status_invalid"
              defaultValue={StatusBusiness[0].value}
              control={control}
              render={({ field }) => (
                <Select {...field} labelId="status_invalid" label="Trạng thái">
                  {StatusBusiness.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
        )}
      </>
    );
  }, [watch('status_approved'), isMobile, defaultValues]);

  const renderFilterItem = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <SelectFilter
                label="Loại từ khóa"
                value={watch('keyword_type')}
                onChange={v => setValue('keyword_type', v)}
                dataSource={keyword_types}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
              {renderTypeOfKeyWork}

              {renderFilterStatusBusiness}
            </Stack>
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <FormControl
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              >
                <InputLabel id="date_type">Loại ngày</InputLabel>
                <Controller
                  name="date_type"
                  control={control}
                  render={({ field }) => (
                    <Select {...field} labelId="date_type" label="Loại ngày">
                      {DateTypes.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl>
                <DateFilterForm
                  size={defaultSize}
                  width={!isMobile ? defaultSx.width : defaultMaxSx.maxWidth}
                  spacing={{ xs: 1, sm: 2, md: 2 }}
                  direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                  value={rangeDate}
                  onChange={setRangeDate}
                />
              </FormControl>
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </form>
      </Box>
    );
  };

  return (
    <>
      <Head>
        <title>Doanh nghiệp chờ duyệt</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Doanh nghiệp chờ duyệt' }]} />
        }
      >
        <BackdropLoading loading={loading} />

        {renderFilterItem()}
        {renderTableListing}
      </Page>

      {openConfirmation && (
        <Confirmation
          title={`Xác nhận ${itemDeleted?.is_deleted ? 'Khôi phục' : 'Xóa'}`}
          content={`Bạn chắc chắn muốn ${
            itemDeleted?.is_deleted ? 'Khôi phục' : 'xóa'
          } chứ?`}
          open={openConfirmation}
          data={itemDeleted}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      )}
    </>
  );
};

export default ListingClassifiedsBusiness;
