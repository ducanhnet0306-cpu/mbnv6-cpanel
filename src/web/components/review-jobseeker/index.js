import {
  V2BackdropLoading,
  V2DateFilter,
  V2DialogFilter,
  V2FilterButton,
  V2IconButton,
  V2Input,
  V2SelectFilter,
  V2Table,
  V2TitlePage
} from 'components/v2/common';
import { useGetUsernameById, useIsMobile } from 'hooks';
import React, { useEffect, useMemo, useState } from 'react';
import {
  DATE_RANGE_TYPES,
  JOBSEEKER_REVIEW_TYPE,
  dateOnlyFormat,
  formatDateTime,
  getReviewJobseekerStatus
} from 'utils';
import { V2Page, V2TopPage } from 'components/v2/layout';
import {
  CssText,
  ImageListing,
  ImageWrapperListing,
  PhoneContent
} from './style';
import { Controller, useForm } from 'react-hook-form';
import { Stack } from '@mui/material';
import V2CustomButton from 'components/v2/common/custom-button';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { jobseekerAction } from 'redux/actions';
import { toast } from 'react-toastify';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { sevenDaysAgo } from 'components/v2/common/date-filter/date';

const defaultSize = 'small';
const defaultSx = { width: 200, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };
const defaultInput = { width: 300, background: 'white', height: 40 };

const defaultLimit = 20;

const defaultDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.SEVEN_DAYS,
  beginDate: formatDateTime(new Date(sevenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const dateTypes = [
  {
    value: 'updated',
    label: 'Ngày cập nhật'
  },
  {
    value: 'reviewed',
    label: 'Ngày duyệt'
  }
];

const reviewStatus = [
  { label: 'Đã duyệt', value: JOBSEEKER_REVIEW_TYPE.APPROVED },
  { label: 'Chưa duyệt', value: JOBSEEKER_REVIEW_TYPE.REJECT }
];

const approveTypes = [
  { label: 'Hợp lệ', value: 1 },
  { label: 'Không hợp lệ', value: 2 }
];

const defaultValues = {
  keyword: '',
  date_type: dateTypes[0].value,
  key_date: DATE_RANGE_TYPES.SEVEN_DAYS,
  start_date: formatDateTime(new Date(sevenDaysAgo), dateOnlyFormat),
  end_date: formatDateTime(Date.now(), dateOnlyFormat),
  review_status: JOBSEEKER_REVIEW_TYPE.REJECT,
  approve_status: approveTypes[0].value,
  limit: defaultLimit,
  offset: 0
};
const ReviewJobseeker = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const getUsernameById = useGetUsernameById();

  const {
    jobseekers: { list: listing, message, loading },
    total
  } = useSelector(state => state.jobseeker);

  const [rangeDate, setRangeDate] = useState(defaultDate);
  const [onFilter, setOnFilter] = useState(false);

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
    () => dispatch(jobseekerAction.cleanMessageGetListing());
  }, []);

  //   Message  Listing
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(jobseekerAction.cleanMessageGetListing());
    }
  }, [message]);

  useEffect(() => {
    fetDataLocationHash();
  }, []);

  const fetDataLocationHash = () => {
    const { keyword } = parse(location.hash, { parseNumbers: false });
    let paramsPath = parse(location.hash, { parseNumbers: true });
    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath,
        keyword,
        start_date: paramsPath?.start_date,
        end_date: paramsPath?.end_date,
        key_date: paramsPath?.key_date
      });
      /*Set Date  */
      setRangeDate({
        ...defaultDate,
        keyDate: paramsPath?.key_date,
        beginDate: formatDateTime(paramsPath?.start_date, dateOnlyFormat),
        endDate: formatDateTime(paramsPath?.end_date, dateOnlyFormat)
      });

      fetchData({ ...paramsPath, keyword }, paramsPath?.offset, defaultLimit);
    } else {
      pushToBrowser(defaultValues);
      fetchData(defaultValues, defaultValues.offset, defaultLimit);
    }
  };

  const setDateFilter = rangeDate => {
    setValue('key_date', rangeDate.keyDate);
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
    setRangeDate(rangeDate);
  };

  const fetDatChangeFilter = () => {
    if (!onFilter) {
      fetDataWithoutKey();
    }
  };

  /* Fetch data without "keyword"  */
  const fetDataWithoutKey = () => {
    setValue('keyword', '');
    const data = getValues();
    const params = { ...data, offset: 0 };
    fetchData(params, 0, defaultLimit);
    pushToBrowser(params);
  };

  /* Handel onSearch  */
  const onSubmit = data => {
    const offset = 0;
    const params = { ...data, offset };
    fetchData(params, 0, defaultLimit);
    pushToBrowser(params);
  };

  const handleOpenFilter = () => {
    setOnFilter(true);
  };

  const handelCloseFilter = () => {
    setOnFilter(false);
  };

  /*   Approve - Reject Jobseeker */
  const handelApprove = item => {
    const { user_id } = item;
    getDetailJobseeker(user_id);
  };

  const getDetailJobseeker = id => {
    const paramsPath = parse(location.hash);
    router.push(
      {
        pathname: '/review-jobseeker/detail',
        hash: stringify({ ...paramsPath, id })
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  /* On Change page */
  const onPageChange = v => {
    const params = getValues();
    const offset = (v - 1) * defaultLimit;
    pushToBrowser({ ...params, offset });
    return fetchData(params, offset, defaultLimit);
  };

  const fetchData = (data, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);

    const params = {
      ...data,
      offset,
      limit,
      key_date: watch('key_date'),
      start_date: watch('start_date'),
      end_date: watch('end_date')
    };

    if (params?.review_status == JOBSEEKER_REVIEW_TYPE.REJECT) {
      delete params.approve_status;
    }

    dispatch(jobseekerAction.getJobseekers.request(params));
    dispatch(jobseekerAction.getJobseekersTotal.request(params));
  };

  const onKeyEnter = e => {
    const data = getValues();
    fetchData(data, 0, defaultLimit);
    pushToBrowser(data);
  };

  const handleResetFilter = () => {
    reset(defaultValues);
    setRangeDate(defaultDate);
  };

  const pushToBrowser = data => {
    if (data?.review_status == JOBSEEKER_REVIEW_TYPE.REJECT) {
      delete data?.approve_status;
    }

    router.push(
      {
        pathname: '/review-jobseeker',
        hash: stringify(data)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const copyToClipboard = phone => {
    navigator.clipboard.writeText(phone);
  };

  const renderAction = item => {
    const { process_state } = item;
    const title = getReviewJobseekerStatus(process_state);
    return (
      <V2CustomButton
        content={title}
        onClick={() => handelApprove(item)}
        sx={{ padding: '0 20px' }}
      />
    );
  };

  const renderPhone = item => {
    const { phone } = item;
    return (
      <>
        {phone && (
          <Stack direction={'row'} gap={1}>
            <PhoneContent>{phone}</PhoneContent>
            <V2IconButton
              onClick={() => copyToClipboard(phone)}
              icon={<ContentCopyIcon />}
            />
          </Stack>
        )}
      </>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    {
      id: 'full_name',
      label: 'Tên ứng viên',
      width: 100,
      align: 'left',
      render: row => <CssText isMobile={isMobile}>{row?.full_name}</CssText>
    },
    {
      id: 'phone',
      label: 'SĐT',
      minWidth: 90,
      render: x => renderPhone(x)
    },
    {
      id: 'avatar',
      label: 'Ảnh đại diện',
      minWidth: 120,
      render: row => {
        return (
          <>
            <ImageWrapperListing isMobile={isMobile}>
              {row?.avatar ? (
                <ImageListing src={row?.avatar} />
              ) : (
                <ImageListing src="/images/default_avatar.png" />
              )}
            </ImageWrapperListing>
          </>
        );
      }
    },
    {
      id: 'updated',
      label: 'Thời gian cập nhật',
      minWidth: 120,
      align: 'left',
      render: row => <>{formatDateTime(row?.updated)}</>
    },
    {
      id: 'processed_by',
      label: 'Người duyệt',
      minWidth: 150,
      align: 'left',
      render: row => {
        const name = getUsernameById(row?.processed_by);
        return <>{row?.processed_by > 0 ? name : ''}</>;
      }
    },
    {
      id: 'processed_at',
      label: 'Thời gian duyệt',
      minWidth: 120,
      align: 'left',
      render: row => <>{formatDateTime(row?.processed_at)}</>
    },
    {
      id: 'fn',
      label: 'Thao tác',
      align: 'right',
      minWidth: 100,
      render: row => renderAction(row)
    }
  ];
  const renderFilterSearch = () => {
    return (
      <Controller
        name="keyword"
        control={control}
        render={({ field }) => (
          <V2Input
            {...field}
            label="Nhập tên hoặc số điện thoại"
            sx={defaultInput}
            size={defaultSize}
            search={true}
            ref={field.ref}
            onEnter={e => onKeyEnter(e)}
            isFocus={true}
          />
        )}
      />
    );
  };

  /* Filter for Review status */
  const filterType = useMemo(() => {
    return (
      <>
        <V2SelectFilter
          label="Trạng thái hồ sơ"
          value={watch('review_status') || ''}
          dataSource={reviewStatus}
          onChange={v => {
            setValue('review_status', v);
            fetDatChangeFilter();
          }}
          sx={!isMobile ? defaultSx : defaultInput}
          size={defaultSize}
        />

        {watch('review_status') == JOBSEEKER_REVIEW_TYPE.APPROVED && (
          <V2SelectFilter
            label="Loại hồ sơ"
            value={watch('approve_status') || ''}
            dataSource={approveTypes}
            onChange={v => {
              setValue('approve_status', v);
              fetDatChangeFilter();
            }}
            sx={!isMobile ? defaultSx : defaultInput}
            size={defaultSize}
          />
        )}
      </>
    );
  }, [
    watch('approve_status'),
    watch('review_status'),
    isMobile,
    onFilter,
    defaultValues
  ]);

  const renderFilter = () => {
    return (
      <Stack
        alignItems={!onFilter ? 'flex-start' : 'center'}
        direction={'column'}
        spacing={2}
      >
        <Stack
          direction={onFilter ? 'column' : 'row'}
          spacing={2}
          alignItems={'flex-start'}
        >
          <V2SelectFilter
            label="Loại ngày"
            value={watch('date_type') || ''}
            dataSource={dateTypes}
            onChange={v => {
              setValue('date_type', v);
              fetDatChangeFilter();
            }}
            sx={!isMobile ? defaultSx : defaultInput}
            size={defaultSize}
          />

          <V2DateFilter
            labelType="Chọn ngày"
            labelStart="Ngày bắt đầu "
            labelEnd="Ngày kết thúc"
            sx={defaultSx}
            size={defaultSize}
            direction={!onFilter ? 'row' : 'column'}
            width={!onFilter ? defaultSx.width : defaultSxMax.maxWidth}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            value={rangeDate}
            onChange={setDateFilter}
            handleFrom={() => fetDatChangeFilter()}
            handleTo={() => fetDatChangeFilter()}
            handleChangeType={() => fetDatChangeFilter()}
          />

          {filterType}
        </Stack>
      </Stack>
    );
  };

  const renderListing = useMemo(() => {
    return (
      <>
        {listing.length > 0 && (
          <Stack sx={{ marginTop: '10px' }}>
            <V2Table
              count={Math.ceil(total / defaultLimit)}
              page={1 + Math.floor(watch('offset') / defaultLimit)}
              onPageChange={onPageChange}
              total={total}
              columns={columns}
              rows={listing}
            />
          </Stack>
        )}
      </>
    );
  }, [listing, total, watch('offset')]);

  const buttonFilter = () => {
    return (
      <V2CustomButton
        content="Áp dụng"
        sx={{ width: defaultSx.width }}
        size={defaultSize}
        onClick={() => {
          fetDataWithoutKey();
          handelCloseFilter();
        }}
      />
    );
  };
  return (
    <>
      <V2Page title="Hồ sơ ứng viên">
        <V2BackdropLoading loading={loading} />
        <form onSubmit={handleSubmit(onSubmit)}>
          <V2TopPage>
            <V2TitlePage description="Hồ sơ ứng viên" />
            {renderFilterSearch()}
          </V2TopPage>
          {isMobile && (
            <Stack alignItems="center" justifyContent="center">
              <V2FilterButton onClick={() => handleOpenFilter()} />
            </Stack>
          )}

          {!isMobile && !onFilter && <>{renderFilter()}</>}
        </form>
      </V2Page>
      {renderListing}

      {onFilter && (
        <V2DialogFilter
          openModal={onFilter}
          onClose={handelCloseFilter}
          dialogContent={renderFilter()}
          dialogActions={buttonFilter()}
          handleDefaultModal={handleResetFilter}
        />
      )}
    </>
  );
};

export default ReviewJobseeker;
