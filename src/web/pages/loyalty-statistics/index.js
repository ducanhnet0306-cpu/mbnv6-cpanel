import { Button, Stack } from '@mui/material';
import { NVCSSelection, SelectFilter } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Table } from 'components/v2/common';
import { V2Box, V2Page } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import React, { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { loyaltyStatistics, loyaltyStatisticsTotal } from './data';
import { FilterKeys } from 'utils';
import { stringify } from 'query-string';
import { useRouter } from 'next/router';
import V2CustomButton from 'components/v2/common/custom-button';

const BC = [{ label: 'Thống kê hạng thành viên' }];
const defaultLimit = 20;

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };

const rankingPeriods = [{ value: '1', label: '["01/01/2024", "01/07/2024"]' }];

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
  { value: 'platinum', id: LOYALTY_TYPES.PLATINUM },
  { value: 'gold', id: LOYALTY_TYPES.GOLD },
  { value: 'silver', id: LOYALTY_TYPES.SILVER },
  { value: 'bronze', id: LOYALTY_TYPES.BRONZE },
  { value: 'ordinary', id: LOYALTY_TYPES.ORDINARY }
];
const total = 10;

const defaultValues = {
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  date: rankingPeriods[0].value,
  offset: 0,
  limit: defaultLimit
};

const LoyaltyStatistics = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const valuesSetDataLocal = idLoyalty => {
    const dataLocal = localStorage.getItem(FilterKeys.Users);
    const dataLocalParse = JSON.parse(dataLocal);

    let params = dataLocalParse;
    params = {
      ...params,
      manage_by: watch('manage_data'),
      loyalty_id: idLoyalty,
      /* 2 - Tổng thanh toán kỳ này */
      sort: 2
    };
    localStorage.setItem(FilterKeys.Users, JSON.stringify(params));
  };

  /**
   *
   * @param {*} value
   * @returns start_date, end_date with value
   */
  const getDateValue = value => {
    const dates = rankingPeriods.find(i => i.value === value).label.split(',');
    /* date must right format ex - '["01/01/2024", "01/07/2024"]' */
    const start_date = dates[0].slice(2, -1);
    const end_date = dates[1].slice(2, -2);
    return { start_date, end_date };
  };

  const onSubmit = value => {
    let values = value;
    const { start_date, end_date } = getDateValue(value.date);
    delete value.date;
    values = {
      ...values,
      start_date,
      end_date
    };
  };

  const handleLinkToPage = idLoyalty => {
    const params = valuesSetDataLocal(idLoyalty);
    router.push(
      {
        pathname: '/users',
        hash: stringify(params)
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

  const fetchData = (data, offset, limit) => {};

  const renderToUsers = (rank, idLoyalty) => {
    return (
      <Button
        sx={{
          backgroundColor: 'transparent',
          '&.MuiButton-root:hover': {
            backgroundColor: 'transparent'
          }
        }}
        onClick={() => handleLinkToPage(idLoyalty)}
      >
        {rank}
      </Button>
    );
  };
  const columns = [
    { id: 'index', label: 'STT', minWidth: 50 },
    { id: 'user_name', label: 'Tên nhân viên', minWidth: 120 },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center',
        render: row => {
          const value = `rank_${item.value}`;
          return <>{renderToUsers(row[value], item.id)}</>;
        }
      })))()
  ];

  const columnsTotal = [
    { id: 'total', label: '#', minWidth: 50 },
    { id: '', label: 'Tổng tài khoản', minWidth: 70, align: 'center' },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center',
        render: row => {
          const value = `rank_${item.value}`;
          return <>{renderToUsers(row[value], item.id)}</>;
        }
      })))()
  ];

  const renderFilter = () => {
    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
          spacing={2}
          marginBottom={'10px'}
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
        ...loyaltyStatisticsTotal,
        total: 'Số lượng'
      }
    ];

    return (
      <V2Box align="left">
        <V2Table columns={columnsTotal} rows={rowsTotal} />
      </V2Box>
    );
  }, [columnsTotal]);

  const renderTable = useMemo(() => {
    return (
      <V2Box fullWidth>
        <V2Table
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
          {/* <BackdropLoading loading={loading} /> */}
          {renderFilter()}

          {renderTableTotal}
          {renderTable}
        </Page>
      </V2Page>
    </>
  );
};

export default LoyaltyStatistics;
