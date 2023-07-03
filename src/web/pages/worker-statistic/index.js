import React, { useEffect } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { Stack, TextField, Typography } from '@mui/material';
import { useIsMobile } from 'hooks';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from '@mui/lab';
import {
  FilterKeys,
  SiteIds,
  dateOnlyFormat,
  defaultDateFormat,
  defaultDateMask,
  formatDateTime
} from 'utils';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { statStaffsAction, statTypeAction } from 'redux/actions';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import Link from 'next/link';
import { stringify } from 'query-string';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const color = '#1976d2';

const FontStyleContent = styled.span`
  color: black;
  font-weight: bold;
  font-size: 1rem;
`;

const FontStyleTitle = styled(Typography)`
  color: #8b7e74;
`;

const defaultValues = {
  stat_type_id: 0,
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  stat_time: formatDateTime(new Date(), dateOnlyFormat)
};

const WorkerStatistic = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const { statTypes } = useSelector(x => x.statType);
  const { statisticStatStaffs, statisticTotal, loading, message } = useSelector(
    x => x.statStaffs
  );
  const { compactCpanels } = useSelector(x => x.user);

  const { handleSubmit, setValue, getValues, watch, control, reset } = useForm({
    defaultValues
  });

  //------------------Effects--------------------
  useEffect(() => {
    dispatch(statTypeAction.getStatTypes.request());
  }, []);

  useEffect(() => {
    handleCleanMessage();
  }, []);

  //Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }
  }, [message]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.WorkerStatistic)
    );

    if (dataFilter) {
      fetchData(dataFilter);
      reset({ ...dataFilter });
    }
  }, []);

  useEffect(() => {
    if (!watch('stat_type_id')) {
      setValue('stat_type_id', 0);
    }
  }, [watch('stat_type_id')]);

  //------------------Functions------------------
  const getUserName = userId => {
    const userName = compactCpanels.find(x => x.id == userId)?.user_name;

    return <>{userName}</>;
  };

  const fetchData = (params, isTotal = true) => {
    let buildParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };

    dispatch(statStaffsAction.getStatisticStatStaffs.request(buildParams));
    localStorage.setItem(
      FilterKeys.WorkerStatistic,
      JSON.stringify(buildParams)
    );

    if (isTotal) {
      dispatch(
        statStaffsAction.getTotalStatisticStatStaffs.request(buildParams)
      );
    }
  };

  const onSubmit = data => {
    fetchData(data);
  };

  const onChangeDate = (newDate, field) => {
    const formatDate = formatDateTime(newDate, dateOnlyFormat);

    field.onChange(formatDate);
  };

  const handleCleanMessage = () => {
    dispatch(statStaffsAction.cleanMessage());
  };

  const handleClick = item => (
    <Link
      href={
        '/user-task-manage#' +
        stringify({
          site_id: SiteIds.Muaban,
          user_id: item.user_id,
          phone: item.phone,
          is_lead: false,
          start_date: watch('stat_time'),
          end_date: watch('stat_time')
        })
      }
    >
      <a>
        <span style={{ color: color }}>{getUserName(item.user_id)}</span>
      </a>
    </Link>
  );

  //Columns
  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 20 },
    {
      id: 'user_id',
      label: 'Tên nhân viên',
      minWidth: 100,
      render: item => handleClick(item)
    },
    { id: 'quantity', label: 'Số công việc còn lại', minWidth: 150 },
    { id: 'quantity_total', label: 'Số công việc', minWidth: 150 }
  ];

  return (
    <>
      <Head>
        <title>Thống kê công việc</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê công việc' }]} />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={isMobile && 'center'}
          >
            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              spacing={isMobile ? 1 : 2}
              direction={isMobile ? 'column' : 'row'}
              managerTypeSx={defaultSx}
              managerSx={defaultSx}
            />

            <Controller
              name="stat_type_id"
              control={control}
              render={({ field }) => (
                <ComboBox
                  {...field}
                  options={statTypes}
                  label="Loại công việc"
                  labelAttribute="name"
                  valueAttribute="id"
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  sx={defaultSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="stat_time"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  renderInput={params => (
                    <TextField {...params} sx={defaultSx} size={defaultSize} />
                  )}
                  maxDate={new Date()}
                  minDate={thirtyDaysAgo}
                  onChange={newDate => onChangeDate(newDate, field)}
                />
              )}
            />

            <Stack direction="row" spacing={3}>
              <CustomButton
                content="Tìm kiếm"
                type="submit"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </form>

        <Stack direction="row" spacing={2} m={1}>
          <FontStyleTitle>
            Tổng công việc còn lại:{' '}
            <FontStyleContent>{statisticTotal.sum_quantity}</FontStyleContent>
          </FontStyleTitle>
          <FontStyleTitle>
            Tổng công việc:{' '}
            <FontStyleContent>
              {statisticTotal.sum_quantity_total}
            </FontStyleContent>
          </FontStyleTitle>
        </Stack>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: 14, overflow: 'visible' }}
        >
          <SimpleTable
            rows={statisticStatStaffs}
            columns={columns}
            count={Math.ceil(statisticTotal.total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={statisticTotal.total}
          />
        </Box>
      </Page>
    </>
  );
};

export default WorkerStatistic;
