import {
  V2DateFilter,
  V2DialogFilter,
  V2FilterButton,
  V2Input,
  V2SelectFilter,
  V2Table,
  V2TitlePage
} from 'components/v2/common';

import { useIsMobile } from 'hooks';
import React, { useEffect, useMemo, useState } from 'react';
import { listing, total } from './data';

import {
  DATE_RANGE_TYPES,
  JOBSEEKER_REVIEW_TYPE,
  REFER_TYPES,
  dateOnlyFormat,
  formatDateTime
} from 'utils';

import { V2Page, V2TopPage } from 'components/v2/layout';
import { CssText, ImageListing, ImageWrapperListing } from './style';
import { Controller, useForm } from 'react-hook-form';
import { Stack } from '@mui/material';
import V2CustomButton from 'components/v2/common/custom-button';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { parse, stringify } from 'query-string';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };
const defaultInput = { width: 326, background: 'white', height: 40 };

const defaultLimit = 2;

const defaultDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TODAY,
  beginDate: formatDateTime(new Date(), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const dateTypes = [
  {
    value: 1,
    label: 'Ngày cập nhật'
  },
  {
    value: 2,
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
  date_type: 1,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: formatDateTime(Date.now(), dateOnlyFormat),
  end_date: formatDateTime(Date.now(), dateOnlyFormat),
  review_status: JOBSEEKER_REVIEW_TYPE.APPROVED,
  approve_type: 0,
  limit: defaultLimit,
  offset: 0
};
const ReviewJobseeker = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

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
    fetDataLocationHash();
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const fetDataLocationHash = () => {
    const { keyword } = parse(location.hash);
    const paramsPath = parse(location.hash, {
      parseNumbers: true
    });
    if (Object.entries(paramsPath).length > 0) {
      reset({
        ...defaultValues,
        ...paramsPath,
        keyword
      });
      /*Set Date  */
      setRangeDate({
        ...defaultDate,
        keyDate: paramsPath.key_date,
        beginDate: formatDateTime(paramsPath.start_date, dateOnlyFormat),
        endDate: formatDateTime(paramsPath.end_date, dateOnlyFormat)
      });

      fetchData(paramsPath, paramsPath.offset, defaultLimit);
    }
  };

  /* Handel onSearch  */
  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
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

  const handleOpenFilter = () => {
    setOnFilter(true);
  };

  const handelCloseFilter = () => {
    setOnFilter(false);
  };

  const handelApprove = () => {};

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const fetchData = (data, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;

    const params = {
      ...data,
      offset,
      limit
    };
    console.log('params >>>', params);
  };

  const renderAction = item => {
    return (
      <V2CustomButton
        content="Duyệt"
        onClick={() => handelApprove(item)}
        sx={{ padding: '0 20px' }}
      />
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },

    {
      id: 'full_name',
      label: 'Tên ứng viên',
      minWidth: 50,
      align: 'left',
      render: row => <CssText>{row?.full_name}</CssText>
    },
    {
      id: 'avatar',
      label: 'Ảnh đại diện',
      minWidth: 120,
      render: row => {
        return (
          <>
            <ImageWrapperListing isMobile={isMobile}>
              {row?.avatar === '' ? (
                <ImageListing src="/images/default_image.png" />
              ) : (
                <ImageListing src={row?.avatar} />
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
      align: 'left'
    },
    {
      id: 'review_by_name',
      label: 'Người duyệt',
      minWidth: 150,
      align: 'left'
    },
    { id: 'review_at', label: 'Thời gian duyệt', minWidth: 120, align: 'left' },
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
            sx={!isMobile ? defaultInput : defaultSx}
            size={defaultSize}
            search={true}
            ref={field.ref}
          />
        )}
      />
    );
  };

  const filterType = useMemo(() => {
    return (
      <Stack direction={onFilter ? 'column' : 'row'} spacing={2}>
        <V2SelectFilter
          label="Trạng thái hồ sơ"
          value={watch('review_status') || ''}
          dataSource={reviewStatus}
          onChange={v => setValue('review_status', v)}
          sx={defaultSx}
          size={defaultSize}
        />

        <V2SelectFilter
          label="Loại hồ sơ"
          value={watch('approve_type') || ''}
          dataSource={approveTypes}
          onChange={v => setValue('approve_type', v)}
          sx={defaultSx}
          size={defaultSize}
          disabled={
            !(watch('review_status') === JOBSEEKER_REVIEW_TYPE.APPROVED)
          }
        />
      </Stack>
    );
  }, [watch('approve_type'), watch('review_status'), isMobile, onFilter]);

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
            onChange={v => setValue('date_type', v)}
            sx={defaultSx}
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
            onChange={setRangeDate}
          />
        </Stack>

        {filterType}
      </Stack>
    );
  };

  const renderListing = useMemo(() => {
    return (
      <Stack sx={{ marginTop: '10px' }}>
        <V2Table
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
          columns={columns}
          rows={listing}
        />
      </Stack>
    );
  }, [listing, total, watch('offset')]);

  const buttonFilter = () => {
    return (
      <V2CustomButton
        content="Áp dụng"
        sx={{ width: defaultSx.width }}
        size={defaultSize}
        onClick={handelCloseFilter}
      />
    );
  };
  return (
    <>
      <V2Page title="Duyệt hồ sơ ứng viên">
        <form onSubmit={handleSubmit(onSubmit)}>
          <V2TopPage>
            <V2TitlePage description="Duyệt hồ sơ ứng viên" />
            {renderFilterSearch()}
          </V2TopPage>
          {isMobile && (
            <Stack alignItems="center" justifyContent="center">
              <V2FilterButton onClick={() => handleOpenFilter()} />
            </Stack>
          )}

          {!isMobile && !onFilter && <>{renderFilter()}</>}
        </form>

        {renderListing}
      </V2Page>

      {onFilter && (
        <V2DialogFilter
          openModal={onFilter}
          onClose={handelCloseFilter}
          dialogContent={renderFilter()}
          dialogActions={buttonFilter()}
        />
      )}
    </>
  );
};

export default ReviewJobseeker;
