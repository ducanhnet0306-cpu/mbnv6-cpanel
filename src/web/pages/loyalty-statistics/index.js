import { Button, Stack } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box, V2Page } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  LOYALTY_TYPES,
  dateOnlyFormat,
  dateStatisticFormat,
  defaultDateFormat,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
import { useRouter } from 'next/router';
import V2CustomButton from 'components/v2/common/custom-button';
import { useDispatch, useSelector } from 'react-redux';
import { loyaltyStatisticAction } from 'redux/actions';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import styled from 'styled-components';
import { downloadLink } from 'utils/download';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const BC = [{ label: 'Thống kê hạng thành viên' }];
const defaultLimit = 20;

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };

const ranksTitle = ['Kim Cương', 'Bạch Kim', 'Vàng', 'Bạc', 'Đồng', 'Thường'];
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
  offset: 0,
  limit: defaultLimit
};
/* 2- Thanh toán giảm dần */
const sortId = 2;

const ContentDate = styled.div`
  padding: 10px 0;
  display: flex;
  justify-content: center;
  width: 100%;
  span {
    font-weight: 700;
    font-size: 12;
    color: #717375;
  }
`;

const CssText = styled.div`
  max-width: 200px;
  overflow-wrap: break-word;
`;

const LoyaltyStatistics = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const dispatch = useDispatch();
  const currentParamsRef = useRef({});

  const {
    statisticList: { list: loyaltyStatistics, loading, message },
    totals,
    total
  } = useSelector(state => state.loyaltyStatistic);

  const [rankingPeriodCurrent, setRankingPeriodCurrent] = useState('');

  const [dates, setDates] = useState({});

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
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

  useEffect(() => {
    getRankingPeriods();
  }, []);

  const onSubmit = value => {
    fetchData(value, 0, defaultLimit);
  };

  const handleLinkToPage = (idLoyalty, userId) => {
    let params = {};

    const { start_date, end_date } = dates;
    params = {
      manage_by: userId === 0 ? -1 : userId,
      loyalty_id: idLoyalty,
      sort: sortId,
      start_date,
      end_date
    };

    router.push(
      {
        pathname: 'loyalty-statistics/detail',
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

  const fetchData = (data, offset, limit) => {
    const { start_date, end_date } = dates;
    setValue('offset', offset ?? 0);
    let params = {
      ...data,
      offset,
      limit,
      manage_type: data?.manage_data?.type,
      manage_id: data?.manage_data?.manage_id,
      manage_group_id: data?.manage_data?.manage_group_id,
      start_date,
      end_date
    };

    pushToBrowser(params);
    delete params?.manage_type;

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

  /**
 * [1] 01/01/yyyy -> 30/06/yyyy
   [2] 01/07/yyyy -> 31/12/yyyy
   step 1 : x = now - (6 month)
   step 2 : yyyy = x.year
   step 3 : x.month < 6 -> lấy [1] else lấy [2]
 */
  const getRankingPeriods = () => {
    let SIX_MONTHS_AGO = new Date();
    SIX_MONTHS_AGO.setMonth(SIX_MONTHS_AGO.getMonth() - 6);

    const sixMonth = SIX_MONTHS_AGO.getMonth() + 1;
    let dateCurrent = '';
    let datesCurrent = '';
    if (sixMonth < 6) {
      const theFirstRank = {
        first: new Date(SIX_MONTHS_AGO.getFullYear(), 0, 1),
        second: new Date(SIX_MONTHS_AGO.getFullYear(), 5, 30)
      };
      dateCurrent = getDate(theFirstRank);
      datesCurrent = theFirstRank;
    } else {
      const theSecondRank = {
        first: new Date(SIX_MONTHS_AGO.getFullYear(), 6, 1),
        second: new Date(SIX_MONTHS_AGO.getFullYear(), 11, 31)
      };
      dateCurrent = getDate(theSecondRank);
      datesCurrent = theSecondRank;
    }
    getDates(datesCurrent);

    dateCurrent;
  };

  /**
   *
   * @param {*} date first, second
   * @returns  Ranking Period content
   */
  const getDate = date => {
    const { first, second } = date;
    const firstRank = formatDateTime(first, defaultDateFormat);
    const secondRank = formatDateTime(second, defaultDateFormat);
    return `Kỳ xếp hạng: từ ${firstRank} đến ${secondRank}`;
  };
  /* set start_date, end_date  */
  const getDates = date => {
    const { first, second } = date;
    const start_date = formatDateTime(first, dateOnlyFormat);
    const end_date = formatDateTime(second, dateOnlyFormat);
    setDates({ start_date, end_date });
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
        {formatOnlyNumber(rank ?? 0)}
      </Button>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 50 },
    { id: 'user_name', label: 'Tên tài khoản', minWidth: 120 },
    {
      id: 'full_name',
      label: 'Tên nhân viên',
      render: row => <CssText>{row.full_name ?? ''}</CssText>
    },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center',
        render: row => {
          const value = `rank_${item.value}`;
          return <>{renderToUsers(row[value], item.id, +row?.manage_by)}</>;
        }
      })))(),
    {
      id: 'total_rank',
      label: 'Tổng cộng',
      minWidth: 120,
      align: 'center',
      render: row => {
        return <>{renderToUsers(row?.total_rank, 0, +row?.manage_by)}</>;
      }
    }
  ];

  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 50 },
    ...(() =>
      ranksValue.map((item, index) => ({
        id: `rank_${item.value}`,
        label: ranksTitle[index],
        align: 'center',
        render: row => {
          const value = `rank_${item.value}`;
          return <div>{formatOnlyNumber(row[value] ?? 0)}</div>;
        }
      })))(),
    {
      id: 'total_rank',
      label: 'Tổng tài khoản',
      minWidth: 70,
      align: 'center',
      render: row => <div>{formatOnlyNumber(row?.total_rank ?? 0)}</div>
    }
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
          <V2CustomButton
            type="submit"
            content="Tìm kiếm"
            theme="buttonSearchSm"
            showOnlyStartIcon={isMobile}
          />
          <CustomButton
            width={70}
            onClick={handleDownload}
            disabled={loyaltyStatistics.length <= 0}
            content={<FileDownloadIcon />}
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

  const renderRankDate = useMemo(() => {
    return (
      <ContentDate>
        <span>{rankingPeriodCurrent}</span>
      </ContentDate>
    );
  }, [rankingPeriodCurrent]);

  const handleDownload = () => {
    const data = getValues();
    const { start_date, end_date } = dates;
    const start_date_statistics = formatDateTime(
      start_date,
      dateStatisticFormat
    );
    const end_date_statistics = formatDateTime(end_date, dateStatisticFormat);

    const params = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id,
      start_date,
      end_date
    };

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/loyalty-statistics?' +
        stringify(currentParamsRef.current),
      'Thống kê hạng KH [từ ' +
        start_date_statistics +
        ' đến ' +
        end_date_statistics +
        '].xlsx'
    );
  };

  return (
    <>
      <V2Page title="Thống kê hạng thành viên">
        <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
          <BackdropLoading loading={loading} />
          {renderFilter()}

          {loyaltyStatistics.length > 0 && (
            <>
              {renderRankDate}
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
