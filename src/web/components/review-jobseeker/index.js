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
import { listing } from './data';

import { DATE_RANGE_TYPES, dateOnlyFormat, formatDateTime } from 'utils';
import { thirtyDaysAgo } from 'components/v2/common/date-filter/date';

import { V2Page, V2TopPage } from 'components/v2/layout';
import { ImageListing, ImageWrapperListing } from './style';
import { useForm } from 'react-hook-form';
import { Stack } from '@mui/material';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };
const defaultInput = { width: 326, background: 'white', height: 40 };

const defaultDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const dateTypes = [
  {
    value: 0,
    label: 'Loại 1'
  },
  {
    value: 1,
    label: 'Loại 1'
  }
];

const reviewStatus = [{ label: 'Giá trị được chuyển đổi ', value: 1 }];
const approveTypes = [{ label: 'Approved 1 ', value: 1 }];

const defaultValues = {
  date_type: 0,
  review_status: 0,
  approve_type: 0
};
const ReviewJobseeker = () => {
  const isMobile = useIsMobile();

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
    if (rangeDate) {
      // setValue('start_date_start', rangeDate.beginDate);
      // setValue('start_date_end', rangeDate.endDate);
      // setValue('key_date_start', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const onSubmit = () => {};

  const handleOpenFilter = () => {
    setOnFilter(true);
  };

  const handelCloseFilter = () => {
    setOnFilter(false);
  };

  const columns = [
    { id: 'id', label: 'STT', minWidth: 30 },

    { id: 'name', label: 'Name', minWidth: 50, align: 'left' },
    {
      id: 'image',
      label: 'Name',
      minWidth: 120,
      render: row => {
        return (
          <>
            <ImageWrapperListing isMobile={isMobile}>
              {row?.image === '' ? (
                <ImageListing src="/images/default_image.png" />
              ) : (
                <ImageListing src={row?.image} />
              )}
            </ImageWrapperListing>
          </>
        );
      }
    }
  ];
  const renderFilterSearch = useMemo(() => {
    return (
      <V2Input
        label="Nhập tên hoặc số điện thoại"
        sx={!isMobile ? defaultInput : defaultSx}
        size={defaultSize}
        search={true}
      />
    );
  }, [isMobile]);

  const renderFilter = () => {
    return (
      <Stack
        alignItems={!isMobile ? 'flex-start' : 'center'}
        direction={'column'}
        spacing={2}
      >
        <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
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
            direction={!isMobile ? 'row' : 'column'}
            width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            value={rangeDate}
            onChange={setRangeDate}
          />
        </Stack>

        <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
          <V2SelectFilter
            label="Trạng thái "
            value={watch('review_status') || ''}
            dataSource={reviewStatus}
            onChange={v => setValue('review_status', v)}
            sx={defaultSx}
            size={defaultSize}
          />

          <V2SelectFilter
            label="Trạng thái 1 "
            value={watch('approve_type') || ''}
            dataSource={approveTypes}
            onChange={v => setValue('approve_type', v)}
            sx={defaultSx}
            size={defaultSize}
          />
        </Stack>
      </Stack>
    );
  };

  const renderListing = useMemo(() => {
    return (
      <Stack sx={{ marginTop: '10px' }}>
        <V2Table columns={columns} rows={listing} />
      </Stack>
    );
  }, [listing]);
  return (
    <>
      <V2Page title="Duyệt hồ sơ ứng viên">
        <form onSubmit={handleSubmit(onSubmit)}>
          <V2TopPage>
            <V2TitlePage description="Duyệt hồ sơ ứng viên" />
            {renderFilterSearch}
          </V2TopPage>
          {isMobile && (
            <Stack alignItems="center" justifyContent="center">
              <V2FilterButton onClick={() => handleOpenFilter()} />
            </Stack>
          )}

          {!isMobile && <>{renderFilter()}</>}
        </form>

        {renderListing}
      </V2Page>

      {onFilter && (
        <V2DialogFilter
          openModal={onFilter}
          onClose={handelCloseFilter}
          dialogContent={renderFilter()}
        />
      )}
    </>
  );
};

export default ReviewJobseeker;
