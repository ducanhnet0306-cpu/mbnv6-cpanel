import {
  Button,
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
  CustomButton,
  DateFilterForm,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import styled, { css } from 'styled-components';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import CloseIcon from '@mui/icons-material/Close';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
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

const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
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
const WrapperLink = styled.a`
  max-width: 100%;
  height: 100%;
`;
const ImageContent = styled.img`
  max-width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ButtonWrapper = styled(Button)`
  background-color: #d71c1c;
  font-size: 14px;
  color: white;
  padding: 5px 7px;
  border-radius: 8px;
  cursor: pointer;
  text-transform: capitalize;
  &:hover {
    background-color: #a52b2b;
    box-shadow: 5px 5px 20px rgb(0 0 0 / 10%);
  }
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

const ErrorType = [
  { label: 'Tất cả', value: 0 },
  { label: 'Hợp lệ', value: false },
  { label: 'Không hợp lệ', value: true }
];

const ClassifiedsBusiness = () => {
  const isMobile = useIsMobile();

  const [openDialogApproved, setDialogApproved] = useState(false);
  const [dataApproved, setDataApproved] = useState({});
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [typeErrorSelected, setErrorSelected] = useState('');
  const [valueInvalidMessage, setInvalidMessage] = useState(ErrorType[0].label);

  const { compactCpanels } = useSelector(state => state.user);
  const [radioSelected, setRadioSelected] = useState(RadioSelected[1].value);
  const [errorMessage, setErrorMessage] = useState(false);

  const [nvcs, setNvcs] = useState([]);

  const dispatch = useDispatch();
  const { userBusinessListing, loading, total, message, updateApproved } =
    useSelector(state => state.userBusiness);

  useEffect(() => {
    dispatch(userAction.compactCpanels.request());
  }, []);

  useEffect(() => {
    const result = compactCpanels.map(item => {
      return { label: item.user_name, value: item.id };
    });
    setNvcs([...result]);
  }, [compactCpanels]);

  const defaultValues = {
    is_invalid: StatusBusiness[0].value,
    status_approved: StatusApprovedBusiness[0].value,
    end_date: formatDateTime(Date.now(), dateOnlyFormat),
    start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
    keyword: '',
    keyword_type: keyword_types[0].value,
    offset: 0,
    limit: defaultLimit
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
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.ClassifiedsBusiness)
    );

    const paramsData = getValues();

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate
      });

      fetchData(dataFilter, dataFilter.offset, dataFilter.limit);
    } else {
      fetchData(paramsData, paramsData.offset, paramsData.limit);
    }
  }, []);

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
      ...params,
      offset: offset,
      limit: limit
    };
    dispatch(userBusinessAction.getListingUserBusiness.request(builtParams));
    dispatch(userBusinessAction.getTotalUserBusiness.request(builtParams));

    localStorage.setItem(
      FilterKeys.ClassifiedsBusiness,
      JSON.stringify(builtParams)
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
    setErrorSelected(ErrorType[0].value);
    setInvalidMessage(ErrorType[0].label);
    setErrorMessage(false);
  };

  const onClickOpenDialogApproved = item => {
    setDialogApproved(true);
    setDataApproved(item);
  };

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
  };

  const handleChangeStatusApproved = () => {
    // const params = {
    //   id: dataApproved?.id,
    //   is_approved: dataApproved?.is_approved
    // };
    // dispatch(userBusinessAction.updateStatusApproved.request(params));
    // if (updateApproved) {
    //   const dataFilter = JSON.parse(
    //     localStorage.getItem(FilterKeys.ClassifiedsBusiness)
    //   );
    //   fetchData(dataFilter, dataFilter.offset, dataFilter.limit);
    //   dispatch(userBusinessAction.cleanMessage());
    // }
    // onClickCloseDialogApproved();
  };

  const handleSelectedRadio = (e, value) => {
    setRadioSelected(value);
  };

  const handleChangeTypeError = (e, value) => {
    const type = e.target.value;
    {
      type === 0
        ? setInvalidMessage(ErrorType[0].label)
        : type
        ? setInvalidMessage(ErrorType[2].label)
        : setInvalidMessage(ErrorType[1].label);
    }

    setErrorSelected(e.target.value);
  };
  const handleChangeInvalidMessage = e => {
    setInvalidMessage(e.target.value);
  };

  useEffect(() => {
    if (valueInvalidMessage === '' || undefined) {
      setErrorMessage(true);
    } else {
      setErrorMessage(false);
    }
  }, [valueInvalidMessage, errorMessage]);

  const renderImage = (image, name) => {
    return (
      <Stack
        direction={!isMobile ? 'row' : 'column'}
        spacing={{ xs: 1, sm: 2, md: 2 }}
        // alignItems={!isMobile ? 'stretch' : 'center'}
        alignItems={'center'}
        justifyContent={'center'}
      >
        <ImageWrapper $imgSmall="link">
          <Link href={`${image}`} width={'100%'}>
            <WrapperLink target="_blank">
              <ImageContent src={image} />
            </WrapperLink>
          </Link>
        </ImageWrapper>
        <Typography>{name ? name : ''}</Typography>
      </Stack>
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
          <ImageWrapper>
            {item.image ? <ImageContent src={item.image} /> : <></>}
          </ImageWrapper>
        );
      }
    },
    { id: 'name', label: 'Tên', minWidth: 150 },

    {
      id: 'approved_at',
      label: 'Thời gian cập nhật',
      minWidth: 120
    },
    { id: 'approved_by', label: 'Người duyệt', minWidth: 120 },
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
      render: item => {
        return (
          <>
            {!item?.is_visible ? (
              <Stack spacing={1} direction="row" justifyContent="flex-end">
                <CustomButton
                  content="Duyệt"
                  onClick={() => onClickOpenDialogApproved(item)}
                />
                <ButtonWrapper onClick={() => handleChangeStatusApproved(item)}>
                  Xóa
                </ButtonWrapper>
              </Stack>
            ) : (
              ''
            )}
          </>
        );
      }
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
      >
        {radioSelected === RadioSelected[1].value ? (
          <>
            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
            >
              <InputLabel id="is_invalid_error ">Chọn lỗi</InputLabel>
              <Select
                defaultValue={ErrorType[0].value}
                value={typeErrorSelected}
                labelId="is_invalid_error"
                label=" Chọn lỗi"
                onChange={handleChangeTypeError}
              >
                {ErrorType.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl
              sx={!isMobile ? defaultSx : defaultMaxSx}
              size={defaultSize}
              required
            >
              <TextField
                error={errorMessage}
                variant="outlined"
                id="invalid_message"
                label="Lỗi"
                value={valueInvalidMessage}
                defaultValue={`${ErrorType[0].label}`}
                onChange={event => handleChangeInvalidMessage(event)}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
                helperText={!errorMessage ? '' : 'Vui lòng nhập thông tin '}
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
    errorMessage
  ]);

  const renderActionApproved = useMemo(() => {
    return (
      <>
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          alignItems={!isMobile ? 'start' : 'center'}
        >
          <RadioGroup
            name="type"
            row
            value={radioSelected}
            defaultValue={ErrorType[0].value}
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

          {optionMessageSelectedRadio}
        </Stack>
      </>
    );
  }, [
    radioSelected,
    isMobile,
    typeErrorSelected,
    valueInvalidMessage,
    errorMessage
  ]);

  const dialogContent = useMemo(() => {
    return (
      <Stack spacing={{ xs: 1, sm: 2, md: 2 }} flexWrap="wrap" useFlexGap>
        {renderImage(dataApproved?.image, dataApproved?.name)}

        {renderActionApproved}

        <Stack alignItems={!isMobile ? 'end' : 'center'}>
          <CustomButton
            mt={0}
            content={'Xác nhận'}
            onClick={() => handleChangeStatusApproved()}
          />
        </Stack>
      </Stack>
    );
  }, [
    dataApproved,
    isMobile,
    radioSelected,
    typeErrorSelected,
    valueInvalidMessage,
    errorMessage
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
                      dataSource={nvcs}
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
    nvcs
  );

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

              <FormControl
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              >
                <InputLabel id="status_approved_label">
                  Trạng thái duyệt
                </InputLabel>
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

              <FormControl
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              >
                <InputLabel id="is_invalid">Trạng thái lỗi</InputLabel>
                <Controller
                  name="is_invalid"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="is_invalid"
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
            </Stack>
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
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
    </>
  );
};

export default ClassifiedsBusiness;
