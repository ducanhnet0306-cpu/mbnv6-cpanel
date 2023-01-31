import { Stack, TextField, Autocomplete } from '@mui/material';
import { memo, useEffect, useMemo, useState, useRef } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { classifiedsStatisticAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';

import { BackdropLoading } from 'components/common';
import { downloadLink } from 'utils/download';
import { DateFilterForm } from 'components/common/date-filter';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import {
  DATE_RANGE_TYPES,
  CellTypes,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth,
  FilterKeys
} from 'utils';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { tenDaysAgo } from 'components/common/date-filter/date';
import SimpleTable from 'components/common/simple-table-design';
import { useIsMobile } from 'hooks';
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 20;
const defaultSize = 'small';
const defaultCompact = [{ id: 0, user_name: 'Tất cả' }];
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(new Date(tenDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  key_date: 1,
  request_id: '',
  start_date: '',
  end_date: '',
  offset: 0,
  limit: defaultLimit
};

const ClassifiedsStatistics = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const currentParamsRef = useRef({});

  const getUsernameById = useGetUsernameById();
  const isMobile = useIsMobile();
  const { compactCpanels, self } = useSelector(state => state.user);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  // Useform
  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const {
    getClassifiedsStatistics: {
      total: total,
      loading,
      classifiedsStatisticsItems: classifiedsStatistics
    }
  } = useSelector(state => state.classifiedStatistic);

  // define column of table
  const columns = useMemo(() => {
    return [
      { id: 'index', type: CellTypes.Index, label: 'STT', minWidth: 70 },
      {
        id: 'user_name',
        label: 'Tên tài khoản',
        minWidth: 90
      },
      {
        id: 'full_name',
        label: 'Tên nhân viên',
        minWidth: 90
      },
      {
        id: 'code',
        label: 'Mã nhân viên',
        minWidth: 90
      },
      {
        id: 'processed_quantity',
        label: 'Số lượng tin đăng',
        minWidth: 90
      }
    ];
  }, [router, getUsernameById]);

  useEffect(() => {
    let dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.ClassifiedsStatistics)
    );

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: formatDateTime(dataFilter.start_date, dateOnlyFormat),
        endDate: formatDateTime(dataFilter.end_date, dateOnlyFormat)
      });
      const params = getValues();
      filterData(params, params.offset, params.limit);
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  const handleFilterModal = () => {
    let params = getValues();
    filterData(params, 0, defaultLimit);
  };

  function pageChangeHandler() {
    let params = getValues();
    return v => filterData(params, (v - 1) * defaultLimit, defaultLimit);
  }

  const filterData = (params, offset, limit) => {
    if (offset < 0) offset = 0;

    params = { ...params, offset: offset, limit: limit };
    reset({ ...params, offset: offset, limit: limit });

    router.push({
      pathname: 'classifieds-statistics',
      hash: stringify(params)
    });
    dispatch(
      classifiedsStatisticAction.getClassifiedsStatistics.request(params)
    );
    localStorage.setItem(
      FilterKeys.ClassifiedsStatistics,
      JSON.stringify(params)
    );
  };

  function handleDownload() {
    var params = getValues();
    const start_date = params.start_date;
    const end_date = params.end_date;
    currentParamsRef.current = params;
    downloadLink(
      'https://localhost:44339/' +
        //IDENTITY_API_URL +
        'v1/exports/classifieds-statistics?' +
        stringify(currentParamsRef.current),
      'Thống kê tin đăng [từ ' + start_date + ' đến ' + end_date + '].xlsx'
    );
  }

  const renderContent = () => {
    return (
      <Stack mb={1} alignItems={isMobile ? 'center' : ''} sx={{ gap: 2 }}>
        <DateFilterForm
          size={defaultSize}
          width={defaultSx.width}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          direction="row"
          value={rangeDate}
          onChange={setRangeDate}
        />
        <Stack direction="row" sx={{ gap: 2 }}>
          <Autocomplete
            id="request_id"
            name="request_id"
            options={[...defaultCompact, ...compactCpanels]}
            defaultValue={
              self.is_operator
                ? { id: 0, user_name: 'Tất cả' }
                : { id: self.id, user_name: self.user_name }
            }
            renderInput={params => (
              <TextField {...params} label="Nhân viên" variant="outlined" />
            )}
            getOptionLabel={option => option.user_name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            style={defaultSx}
            size={defaultSize}
            disabled={self.is_operator ? false : true}
            onChange={(_event, newCompactCpanels) => {
              if (newCompactCpanels) {
                setValue('request_id', newCompactCpanels.id);
              }
            }}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            showOnlyStartIcon={isMobile}
            onClick={handleFilterModal}
          />

          <CustomButton
            width={70}
            onClick={handleDownload}
            //disabled={classifiedsStatistics.length === 0 ? true : false}
            content={<FileDownloadIcon />}
          />
        </Stack>
      </Stack>
    );
  };

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Thống kê duyệt tin' }]} />
      }
    >
      {renderContent()}
      <BackdropLoading loading={loading} />
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          total={total}
          columns={columns}
          rows={classifiedsStatistics}
          page={1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)}
          count={Math.ceil(total / defaultLimit)}
          onPageChange={pageChangeHandler('page')}
        />
      </Box>
    </Page>
  );
};
export default memo(ClassifiedsStatistics);
