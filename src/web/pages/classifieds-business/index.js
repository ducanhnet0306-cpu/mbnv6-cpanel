import {
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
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
import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import CloseIcon from '@mui/icons-material/Close';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  MSG_TYPES,
  StatusApprovedBusiness,
  StatusBusiness,
  dateOnlyFormat,
  formatDateTime
} from 'utils';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useDispatch, useSelector } from 'react-redux';
import { userAction, userBusinessAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { LoadingButton } from '@mui/lab';
import { stringify } from 'query-string';
import { useRouter } from 'next/router';

const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  ${props => {
    switch (props.$imgSmall) {
      case 'link':
        return css`
          height: 200px;
          width: 200px;
        `;
      default:
        return css`
          height: 100px;
          width: 100px;
        `;
    }
  }}
`;

const ImageContent = styled.img`
  max-width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ButtonWrapper = styled(LoadingButton)`
  font-size: 14px;
  color: white;
  padding: 5px 7px;
  border-radius: 8px;
  cursor: pointer;
  text-transform: capitalize;
  box-shadow: 5px 5px 20px rgb(0 0 0 / 10%);
  ${props => {
    switch (props.$background) {
      case 'blue':
        return css`
          background-color: #1976d2;
          &:hover {
            background-color: #0a5999;
          }
        `;
      default:
        return css`
          background-color: #d71c1c;
          &:hover {
            background-color: #a52b2b;
          }
        `;
    }
  }}
`;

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

const RadioSelected = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const DateTypes = [
  { label: 'Ngày cập nhật', value: 0 },
  { label: 'Ngày duyệt', value: 1 }
];

const ClassifiedsBusiness = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const [openDialogApproved, setDialogApproved] = useState(false);
  const [dataApproved, setDataApproved] = useState({});
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [typeErrorSelected, setErrorSelected] = useState('');
  const [valueInvalidMessage, setInvalidMessage] = useState('');

  const { compactCpanels } = useSelector(state => state.user);
  const [radioSelected, setRadioSelected] = useState(RadioSelected[1].value);

  const [nVCS, setNVCS] = useState([]);

  const dispatch = useDispatch();
  const {
    userBusinessListing,
    loading,
    total,
    message,
    updateApproved: { loading: isUpdate, message: messageUpdate },
    sysCodeInvalidMessage,
    deleteBusiness: { message: messageDelete }
  } = useSelector(state => state.userBusiness);

  const [idDeleted, setIdDeleted] = useState('');

  const [openConfirmation, setOpenConfirmation] = useState(false);

  const refInput = useRef(null);

  const [isFocus, setFocus] = useState(false);

  useEffect(() => {
    dispatch(userAction.compactCpanels.request());
  }, []);

  useEffect(() => {
    dispatch(userBusinessAction.getInvalidMessage.request());
  }, []);

  useEffect(() => {
    const result = compactCpanels.map(item => {
      return { label: item.user_name, value: item.id };
    });
    setNVCS([...result]);
  }, [compactCpanels]);

  const defaultValues = {
    end_date: formatDateTime(Date.now(), dateOnlyFormat),
    start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
    keyword: '',
    keyword_type: keyword_types[0].value,
    offset: 0,
    limit: defaultLimit,
    date_type: DateTypes[0].value
  };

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

  const fetchData = (params, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);

    const builtParams = {
      end_date: params?.end_date,
      start_date: params?.start_date,
      keyword: params?.keyword,
      keyword_type: params?.keyword_type,
      date_type: params?.date_type,
      offset: params?.offset,
      limit: params.limit,
      status_approved: watch('status_approved')
    };

    const newParams =
      StatusApprovedBusiness[0].value === watch('status_approved')
        ? { ...builtParams, status_invalid: watch('status_invalid') }
        : builtParams;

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

  const onClickCloseDialogApproved = () => {
    setDialogApproved(false);
    setDataApproved({});

    setRadioSelected(RadioSelected[1].value);
    setErrorSelected('');
    setInvalidMessage('');
  };

  const onClickOpenDialogApproved = item => {
    setDialogApproved(true);
    setDataApproved(item);
  };

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
  };

  useEffect(() => {
    if (messageUpdate?.content) {
      const { type, content } = messageUpdate;
      const onClose = () => dispatch(userBusinessAction.cleanMessageUpdate());
      toast(content, { type, onClose });

      if (messageUpdate.type === MSG_TYPES.SUCCESS) {
        const dataFilter = JSON.parse(
          localStorage.getItem(FilterKeys.ClassifiedsBusiness)
        );
        fetchData(dataFilter, dataFilter.offset, dataFilter.limit);
      }
      onClickCloseDialogApproved();
    }
  }, [messageUpdate]);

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

  useEffect(() => {
    if (isFocus) {
      refInput.current?.focus();
      refInput.current?.select();
    }
  }, [isFocus]);

  const handleChangeStatusApproved = () => {
    const params = {
      id: dataApproved?.id,
      is_approved: true,
      is_invalid: radioSelected === RadioSelected[1].value ? true : false
    };

    const paramsRequest =
      radioSelected === RadioSelected[1].value
        ? { ...params, invalid_msg: valueInvalidMessage }
        : params;

    dispatch(userBusinessAction.updateStatusApproved.request(paramsRequest));
  };

  const handleSelectedRadio = (e, value) => {
    setRadioSelected(value);
  };

  const handleChangeTypeError = (e, value) => {
    setFocus(true);
    setInvalidMessage(value?.props.children);
    setErrorSelected(e.target.value);
  };

  const handleChangeInvalidMessage = e => {
    setInvalidMessage(e.target.value);
  };

  const handleDeleteUserBusiness = id => {
    setIdDeleted(id);
    setOpenConfirmation(true);
  };

  const onConfirmDelete = () => {
    const params = {
      id: idDeleted
    };
    dispatch(userBusinessAction.deleteUserBusiness.request(params));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
  };

  const onFocusInput = e =>
    e.currentTarget.setSelectionRange(
      e.currentTarget.value.length,
      e.currentTarget.value.length
    );

  const handelLinkToUpdateClassifiedsBusiness = item => {
    router.push({
      pathname: '/classifieds-business/update',
      hash: stringify({
        id: item.id
      })
    });
  };

  const renderImage = (image, name) => {
    return (
      <Stack
        direction={!isMobile ? 'row' : 'column'}
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems={'center'}
        justifyContent={'center'}
      >
        <ImageWrapper $imgSmall="link">
          <Link href={`${image}`} width={'100%'}>
            <a target="_blank">
              <ImageContent src={image} />
            </a>
          </Link>
        </ImageWrapper>
        <Typography variant="subtitle1" fontWeight="bold">
          {name ? name : ''}
        </Typography>
      </Stack>
    );
  };

  const renderAction = item => {
    return (
      <>
        <Stack spacing={1} direction="row" justifyContent="flex-end">
          {!item?.is_visible && (
            <CustomButton
              content="Duyệt"
              onClick={() => handelLinkToUpdateClassifiedsBusiness(item)}
            ></CustomButton>
          )}
          <ButtonWrapper onClick={() => handleDeleteUserBusiness(item?.id)}>
            Xóa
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
            {item?.image ? (
              <>
                <ImageWrapper>
                  <ImageContent src={item.image} />
                </ImageWrapper>
              </>
            ) : (
              ''
            )}
          </>
        );
      }
    },
    { id: 'name', label: 'Tên', minWidth: 150 },
    { id: 'invalid_message', label: 'Nội dung lỗi', minWidth: 150 },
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

  const optionMessageSelectedRadio = useMemo(() => {
    return (
      <Stack
        spacing={{ xs: 1, sm: 2 }}
        direction={!isMobile ? 'row' : 'column'}
        alignItems={!isMobile ? 'start' : 'center'}
        justifyItems={'center'}
      >
        {radioSelected === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <InputLabel id="is_invalid_error ">Chọn lỗi</InputLabel>
              <Select
                displayEmpty
                value={typeErrorSelected}
                labelId="is_invalid_error"
                label=" Chọn lỗi"
                onChange={handleChangeTypeError}
                size={defaultSize}
              >
                {sysCodeInvalidMessage.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <TextField
                variant="outlined"
                id="invalid_message"
                label="Lỗi"
                type="text"
                autoFocus
                inputRef={refInput}
                value={valueInvalidMessage}
                onChange={event => handleChangeInvalidMessage(event)}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
                onBlur={() => {
                  setFocus(false);
                }}
                onFocus={onFocusInput}
              />
            </FormControl>
          </>
        ) : (
          <></>
        )}
      </Stack>
    );
  }, [
    isMobile,
    radioSelected,
    typeErrorSelected,
    valueInvalidMessage,

    sysCodeInvalidMessage,
    refInput,
    isFocus
  ]);

  const renderActionApproved = useMemo(() => {
    return (
      <>
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          justifyContent={!isMobile ? 'start' : 'center'}
          alignItems={!isMobile ? 'start' : 'stretch'}
        >
          <Stack
            spacing={{ xs: 1, sm: 2 }}
            alignItems={!isMobile ? 'start' : 'center'}
            justifyItems={'center'}
          >
            <RadioGroup
              name="type"
              row
              value={radioSelected}
              onChange={handleSelectedRadio}
            >
              {RadioSelected.map(i => {
                return (
                  <FormControlLabel
                    key={i.value}
                    value={i.value}
                    control={<Radio />}
                    label={i.label}
                  />
                );
              })}
            </RadioGroup>
          </Stack>
          {optionMessageSelectedRadio}
        </Stack>
      </>
    );
  }, [
    radioSelected,
    isMobile,
    typeErrorSelected,
    valueInvalidMessage,

    sysCodeInvalidMessage,
    optionMessageSelectedRadio,
    refInput
  ]);

  const dialogContent = useMemo(() => {
    return (
      <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
        {renderImage(dataApproved?.image, dataApproved?.name)}

        {renderActionApproved}

        <Stack alignItems={!isMobile ? 'end' : 'center'}>
          <ButtonWrapper
            $background="blue"
            loading={isUpdate}
            disabled={
              radioSelected === RadioSelected[0].value
                ? false
                : valueInvalidMessage === ''
                ? true
                : false
            }
            onClick={() => handleChangeStatusApproved()}
            variant="outlined"
          >
            Xác nhận
          </ButtonWrapper>
        </Stack>
      </Stack>
    );
  }, [
    dataApproved,
    isMobile,
    radioSelected,
    typeErrorSelected,
    valueInvalidMessage,
    isUpdate,
    refInput
  ]);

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
            <InputLabel id="status_invalid">Trạng thái lỗi</InputLabel>
            <Controller
              name="status_invalid"
              defaultValue={StatusBusiness[0].value}
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="status_invalid"
                  label="Trạng thái lỗi"
                >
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

      {openDialogApproved && (
        <Stack padding={1}>
          <Dialog
            open={openDialogApproved}
            maxWidth={'md'}
            onClose={onClickCloseDialogApproved}
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
          >
            <Stack p="0 16px 0 16px">
              <DialogTitle sx={{ padding: '8px 16px' }}>
                <Stack
                  spacing={2}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {isMobile ? (
                    <ArrowBackIosIcon
                      onClick={onClickCloseDialogApproved}
                      sx={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div></div>
                  )}
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{ padding: '6px 8px' }}
                  >
                    Duyệt Thông Tin
                  </Typography>
                  <CloseIcon
                    onClick={onClickCloseDialogApproved}
                    sx={{ cursor: 'pointer' }}
                  />
                </Stack>
              </DialogTitle>
              <DialogContent>{dialogContent}</DialogContent>
            </Stack>
          </Dialog>
        </Stack>
      )}

      {openConfirmation && (
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmation}
          data={idDeleted}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      )}
    </>
  );
};

export default ClassifiedsBusiness;
