import { Button, Stack } from '@mui/material';
import {
  BackdropLoading,
  NVCSSelection,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box, V2Page } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import React, { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { FilterKeys } from 'utils';
import { useRouter } from 'next/router';
import V2CustomButton from 'components/v2/common/custom-button';
import { useDispatch, useSelector } from 'react-redux';
import { loyaltyStatisticAction } from 'redux/actions';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';

const BC = [{ label: 'Thống kê hạng thành viên' }];
const defaultLimit = 20;

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };

const rankingPeriods = [
  {
    value: 1,
    label: 'Từ 01/01/2024 Đến 01/07/2024'
  }
];

const LOYALTY_TYPES = {
  /*  Thường */
  ORDINARY: 1,
  /* Đồng  */
  BRONZE: 2,
  /*  Bạc */
  SILVER: 3,
  /*  Vàng */
  GOLD: 4,
  /*  Bạch Kim */
  PLATINUM: 5,
  /*  Kim Cương */
  DIAMOND: 6
};

const ranksTitle = [
  'Hạng kim cương',
  'Hạng bạch kim',
  'Hạng vàng',
  'Hạng bạc',
  'Hạng đồng',
  'Hạng thường'
];
const ranksValue = [
  { value: 'diamond', id: LOYALTY_TYPES.DIAMOND },
  { value: 'platium', id: LOYALTY_TYPES.PLATINUM },
  { value: 'gold', id: LOYALTY_TYPES.GOLD },
  { value: 'silver', id: LOYALTY_TYPES.SILVER },
  { value: 'bronze', id: LOYALTY_TYPES.BRONZE },
  { value: 'normal', id: LOYALTY_TYPES.ORDINARY }
];

const defaultValues = {
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  date: rankingPeriods[0].value,
  offset: 0,
  limit: defaultLimit
};
/* 1 - Mặc định */
const sortId = 1;

const LoyaltyStatistics = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    statisticList: { list: loyaltyStatistics, loading, message },
    totals,
    total
  } = useSelector(state => state.loyaltyStatistic);

  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    return () =>
      dispatch(loyaltyStatisticAction.cleanMessageGetLoyaltyStatistics());
  }, []);

  useEffect(() => {
    fetDataLocationHash();
  }, []);

  //   Action Listing
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(loyaltyStatisticAction.cleanMessageGetLoyaltyStatistics());
    }
  }, [message]);

  /**
   *
   * @param {*} idLoyalty - loyalty_id
   * @param {*} userId - NVCS: manage_by
   */
  const valuesSetDataLocal = (idLoyalty, userId) => {
    let params = {};
    params = {
      offset: 0,
      limit: defaultLimit,
      manage_by: userId,
      loyalty_id: idLoyalty,
      sort: sortId
    };

    localStorage.setItem(FilterKeys.Users, JSON.stringify(params));
  };

  const reverseDate = date => {
    return date.split('/').reverse().join('-');
  };

  /**
   *
   * @param {*} value
   * @returns start_date, end_date with value
   */
  const getDateValue = value => {
    const dates = rankingPeriods.find(i => i.value === value).label;
    const regex = /\b(\d{2}\/\d{2}\/\d{4})\b/g;
    const datesRegex = dates.match(regex);
    const start_date = reverseDate(datesRegex[0]);
    const end_date = reverseDate(datesRegex[1]);
    return { start_date, end_date };
  };

  const onSubmit = value => {
    fetchData(value, 0, defaultLimit);
  };

  const handleLinkToPage = (idLoyalty, userId) => {
    valuesSetDataLocal(idLoyalty, userId);
    router.push(
      {
        pathname: '/users'
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const fetchData = (data, offset, limit) => {
    setValue('offset', offset ?? 0);
    const { start_date, end_date } = getDateValue(data.date);
    let params = {
      ...data,
      offset,
      limit,
      start_date,
      end_date,
      manage_type: data?.manage_data?.type,
      manage_id: data?.manage_data?.manage_id,
      manage_group_id: data?.manage_data?.manage_group_id
    };

    pushToBrowser(params);
    delete params?.manage_type;
    delete params?.date;

    dispatch(loyaltyStatisticAction.getLoyaltyStatistics.request(params));
    dispatch(loyaltyStatisticAction.getLoyaltyStatisticsTotal.request(params));
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/loyalty-statistics',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  /* Fetch data with location.hash*/
  const fetDataLocationHash = () => {
    const paramsPath = parse(location.hash, { parseNumbers: true });
    const values = getValues();

    if (Object.entries(paramsPath).length > 0) {
      const params = {
        ...defaultValues,
        ...paramsPath,
        manage_data: {
          type: paramsPath?.manage_type,
          manage_id: paramsPath?.manage_id,
          manage_group_id: paramsPath?.manage_group_id
        }
      };
      reset({ ...params });
      fetchData(params, paramsPath.offset, defaultLimit);
    } else {
      fetchData(values, 0, defaultLimit);
    }
  };

  const renderToUsers = (rank, idLoyalty, userId) => {
    return (
      <Button
        sx={{
          backgroundColor: 'transparent',
          '&.MuiButton-root:hover': {
            backgroundColor: 'transparent'
          },
          minHeight: 0,
          minWidth: 0,
          padding: '5px'
        }}
        disableRipple={true}
        onClick={() => handleLinkToPage(idLoyalty, userId)}
      >
        {rank}
      </Button>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 50 },
    { id: 'user_name', label: 'Tên tài khoản', minWidth: 120 },
    { id: 'full_name', label: 'Tên nhân viên', minWidth: 120 },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center',
        render: row => {
          const value = `rank_${item.value}`;
          return <>{renderToUsers(row[value], item.id, row?.user_id)}</>;
        }
      })))()
  ];

  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 50 },
    {
      id: 'total_account',
      label: 'Tổng tài khoản',
      minWidth: 70,
      align: 'center'
    },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `total_rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center'
      })))()
  ];

  const renderFilter = () => {
    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
          spacing={isMobile ? 1 : 2}
          gap={1}
          marginBottom={'10px'}
          flexWrap={'wrap'}
        >
          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size={defaultSize}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            managerTypeSx={!isMobile ? defaultSx : defaultSxMax}
            managerSx={!isMobile ? defaultSx : defaultSxMax}
            managerGroupSx={!isMobile ? defaultSx : defaultSxMax}
          />
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <SelectFilter
                {...field}
                ref={field.ref}
                label="Kỳ xếp hạng"
                sx={!isMobile ? defaultSx : defaultSxMax}
                size={defaultSize}
                value={field.value || ''}
                dataSource={rankingPeriods}
              />
            )}
          />
          <V2CustomButton
            type="submit"
            content="Tìm kiếm"
            theme="buttonSearchSm"
            showOnlyStartIcon={isMobile}
          />
        </Stack>
      </form>
    );
  };

  const renderTableTotal = useMemo(() => {
    const rowsTotal = [
      {
        ...totals,
        total_type: 'Số lượng'
      }
    ];
    return (
      <V2Box fullWidth>
        <SimpleTable columns={columnsTotal} rows={rowsTotal} />
      </V2Box>
    );
  }, [totals, loyaltyStatistics]);

  const renderTable = useMemo(() => {
    return (
      <V2Box fullWidth>
        <SimpleTable
          columns={columns}
          rows={loyaltyStatistics}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
        />
      </V2Box>
    );
  }, [loyaltyStatistics, total, watch('offset')]);

  return (
    <>
      <V2Page title="Thống kê hạng thành viên">
        <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
          <BackdropLoading loading={loading} />
          {renderFilter()}

          {loyaltyStatistics.length > 0 && (
            <>
              {renderTableTotal}
              {renderTable}
            </>
          )}
        </Page>
      </V2Page>
    </>
  );
};

export default LoyaltyStatistics;
