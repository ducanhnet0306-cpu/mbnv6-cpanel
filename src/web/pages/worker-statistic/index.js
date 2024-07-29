import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { FormControl, Stack } from '@mui/material';
import { useIsMobile } from 'hooks';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  dateOnlyFormat,
  formatDateTime
} from 'utils';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { statStaffsAction, statTypeAction } from 'redux/actions';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { parse, stringify } from 'query-string';
import LinkCustom from 'components/common/link-custom';
import { useRouter } from 'next/router';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const defaultValues = {
  stat_type_id: 0,
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  end_date: formatDateTime(Date.now(), dateOnlyFormat)
};

const defaultStatType = { name: 'Tất cả', id: 0 };

const defaultDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const ValuesTotal = ['_total', '_completed', ''];
const LabelsTotal = ['Tổng công việc', 'Đã làm', 'Chưa làm'];

const statTypeNVCS = 43;

const WorkerStatistic = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const router = useRouter();

  const { statTypes } = useSelector(x => x.statType);
  const { statisticStatStaffs, statisticTotal, loading, message } = useSelector(
    x => x.statStaffs
  );
  const { compactCpanels } = useSelector(x => x.user);

  const [rangeDate, setRangeDate] = useState(defaultDate);

  const [statTypesList, setStatTypesList] = useState([]);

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
    fetchDataFromLocationHash();
  }, []);

  useEffect(() => {
    if (!watch('stat_type_id')) {
      setValue('stat_type_id', 0);
    }
  }, [watch('stat_type_id')]);

  useEffect(() => {
    setValue('start_date', rangeDate.beginDate);
    setValue('key_date', rangeDate.keyDate);
    setValue('end_date', rangeDate.endDate);
  }, [rangeDate]);

  useEffect(() => {
    // filter loại công việc không lấy loại Chăm sóc khách hàng.
    const types = statTypes.filter(item => item.id !== statTypeNVCS);
    setStatTypesList([...[defaultStatType], ...types]);
  }, [statTypes]);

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

    pushToBrowser(buildParams);
    dispatch(statStaffsAction.getStatisticStatStaffs.request(buildParams));

    if (isTotal) {
      dispatch(
        statStaffsAction.getTotalStatisticStatStaffs.request(buildParams)
      );
    }
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/worker-statistic',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const fetchDataFromLocationHash = () => {
    const dataLocationHash = parse(location.hash, { parseNumbers: true });
    const data = getValues();

    if (Object.entries(dataLocationHash).length > 0) {
      const params = {
        ...dataLocationHash,
        manage_data: {
          type: dataLocationHash?.manage_type,
          manage_id: dataLocationHash?.manage_id,
          manage_group_id: dataLocationHash?.manage_group_id
        },
        start_date: dataLocationHash.start_date,
        end_date: dataLocationHash.end_date
      };
      reset({ ...data, ...params });
      fetchData({ ...data, ...params });
    } else {
      fetchData(data);
    }
  };

  const onSubmit = data => {
    fetchData(data);
  };

  const handleCleanMessage = () => {
    dispatch(statStaffsAction.cleanMessage());
  };

  const handleClick = item => (
    <LinkCustom
      name={getUserName(item.user_id)}
      url={
        '/user-task-manage#' +
        stringify({
          user_id: item.user_id,
          is_lead: false,
          start_date: watch('start_date'),
          end_date: watch('end_date')
        })
      }
    />
  );

  //Columns
  const columns = [
    { id: 'index', type: 'index', label: 'STT', minWidth: 20 },
    {
      id: 'user_id',
      label: 'Tài khoản nhân viên',
      minWidth: 100,
      render: item => handleClick(item)
    },

    {
      id: 'quantity_total',
      label: 'Tổng công việc',
      minWidth: 150,
      align: 'center'
    },
    {
      id: 'quantity_completed',
      label: 'Đã làm',
      minWidth: 150,
      align: 'center'
    },
    {
      id: 'quantity',
      label: 'Chưa làm',
      minWidth: 150,
      align: 'center',
      render: item => <div style={{ color: 'red' }}>{item?.quantity}</div>
    }
  ];

  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 50 },
    ...(() =>
      ValuesTotal.map((item, index) => ({
        id: `sum_quantity${item}`,
        label: LabelsTotal[index],
        align: 'center'
      })))()
  ];

  const renderTableTotal = useMemo(() => {
    const rowsTotal = [
      {
        ...statisticTotal,
        total_type: 'Số lượng'
      }
    ];

    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: 14, overflow: 'visible', marginTop: 14 }}
      >
        <SimpleTable columns={columnsTotal} rows={rowsTotal} />
      </Box>
    );
  }, [statisticStatStaffs, statisticTotal]);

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
            direction={'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={isMobile && 'center'}
          >
            <Stack
              direction={isMobile ? 'column' : 'row'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
            >
              <NVCSSelection
                value={watch('manage_data')}
                onChange={v => setValue('manage_data', v)}
                size={defaultSize}
                spacing={isMobile ? 1 : 2}
                direction={isMobile ? 'column' : 'row'}
                managerTypeSx={defaultSx}
                managerSx={defaultSx}
                managerGroupSx={defaultSx}
              />

              <Controller
                name="stat_type_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    options={statTypesList}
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
            </Stack>

            <Stack
              direction={isMobile ? 'column' : 'row'}
              spacing={isMobile ? 2 : 3}
              alignItems={isMobile && 'center'}
            >
              <FormControl sx={isMobile && { width: defaultSx.width }}>
                <DateFilterForm
                  size={defaultSize}
                  spacing={{ xs: 1, sm: 2, md: 2 }}
                  direction={'row'}
                  value={rangeDate}
                  onChange={setRangeDate}
                  width={defaultSx.width}
                />
              </FormControl>
              <CustomButton
                content="Tìm kiếm"
                type="submit"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </form>

        {statisticStatStaffs.length > 0 && (
          <>
            {renderTableTotal}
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
          </>
        )}
      </Page>
    </>
  );
};

export default WorkerStatistic;
