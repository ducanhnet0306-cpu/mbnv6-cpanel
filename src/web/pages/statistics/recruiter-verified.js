import { Button, FormControl, Stack, Typography } from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  CustomButton,
  DateFilterForm,
  getDateRange,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { V2Page } from 'components/v2/layout';
import { useGetUsernameById, useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CellTypes,
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  formatCurrency,
  formatDateTime,
  formatOnlyNumber,
  MSG_TYPES
} from 'utils';
import { parse, stringify } from 'query-string';
import { orgStatisticsServices } from 'services/org-statistics-services';
import { toast } from 'react-toastify';
import V2Dialog from 'components/v2/common/dialog';
import styled from 'styled-components';
import Link from 'next/link';

const BC = [{ label: 'Lịch sử thưởng xác minh doanh nghiệp' }];

const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 300, background: 'white' };

const defaultDateRange = {
  error: false,
  ...getDateRange(DATE_RANGE_TYPES.WEEK_CURRENT)
};

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const LevelValues = [
  { id: 102, level: 2, label: 'DN cấp 2', label_amount: 'Tiền thưởng cấp 2' },
  { id: 103, level: 3, label: 'DN cấp 3', label_amount: 'Tiền thưởng cấp 3' }
];

const defaultList = {
  items: [],
  total: 0,
  totals: {}
};

const TextStyled = styled.span`
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  ${props => props.hasUrl && `color: #1976d2;`}
`;

const RecruiterVerified = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [recruiterVerifiedList, setRecruiterVerifiedList] =
    useState(defaultList);
  const [loading, setLoading] = useState(false);
  const [listOrganization, setListOrganization] = useState([]);
  const [modalList, setModalList] = useState(false);
  const getUsernameById = useGetUsernameById();

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    fetDataLocationHash();
  }, []);

  useEffect(() => {
    if (Object.entries(dateRange)?.length > 0) {
      setValue('key_date', dateRange.keyDate);
      setValue('start_date', dateRange.beginDate);
      setValue('end_date', dateRange.endDate);
    }
  }, [dateRange]);

  const onSubmit = value => {
    fetchData(value, 0, defaultLimit);
  };

  const onPageChange = () => {
    const params = getValues();
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const fetchData = async (data, offset, limit) => {
    setValue('offset', offset ?? 0);
    let params = {
      ...data,
      offset,
      limit,
      manage_type: data?.manage_data?.type,
      manage_id: data?.manage_data?.manage_id,
      manage_group_id: data?.manage_data?.manage_group_id
    };
    pushToBrowser(params);
    await getStatisticsApi(params);
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/statistics/recruiter-verified',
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
      /*Set Date  */
      setDateRange({
        ...defaultDateRange,
        keyDate: paramsPath?.key_date,
        beginDate: formatDateTime(paramsPath.start_date, dateOnlyFormat),
        endDate: formatDateTime(paramsPath.end_date, dateOnlyFormat)
      });
    } else {
      fetchData(values, 0, defaultLimit);
    }
  };

  const getStatisticsApi = async params => {
    setLoading(true);
    const resp = await orgStatisticsServices.getStatistics(params);
    if (resp.success && resp.response.items.length > 0) {
      const dataResp = resp.response;
      const listTemp = dataResp.items.map((item, index) => ({
        ...item,
        index: params.offset + index + 1
      }));
      setRecruiterVerifiedList({
        ...dataResp,
        items: listTemp
      });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
      setRecruiterVerifiedList(defaultList);
    }
    setLoading(false);
  };

  const getOrgListApi = async params => {
    const resp = await orgStatisticsServices.getListOrg(params);
    if (resp.success) {
      setModalList(true);
      setListOrganization(resp.response);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
      setListOrganization([]);
    }
  };

  const renderFilter = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={2} flexWrap="wrap">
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

            <Stack gap={2} direction="row" flexWrap="wrap">
              <FormControl>
                <DateFilterForm
                  labelType="Chọn ngày"
                  labelStart="Ngày bắt đầu "
                  labelEnd="Ngày kết thúc"
                  sx={defaultSx}
                  size={defaultSize}
                  direction={!isMobile ? 'row' : 'column'}
                  width={!isMobile ? defaultSx.width : defaultSxMax.maxWidth}
                  spacing={{ xs: 1, sm: 2, md: 2 }}
                  value={dateRange}
                  onChange={setDateRange}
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

  const RowTotalLevel = ({ row, total, level }) => {
    const { user_id } = row;
    const { start_date, end_date } = getValues();

    const handleModalLevel = async () => {
      const params = {
        user_id,
        level,
        start_date,
        end_date
      };
      await getOrgListApi(params);
    };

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
        disabled={total <= 0}
        onClick={handleModalLevel}
      >
        {formatOnlyNumber(total ?? 0)}
      </Button>
    );
  };

  const RenderRowTableTotal = (item, index) => ({
    id: index,
    label: item.label,
    align: 'right',
    width: 300,
    render: row => {
      const value = `level_${item.level}_quantity_total`;
      return <div>{formatOnlyNumber(row[value] ?? 0)}</div>;
    }
  });

  const RenderRowTableTotalAmount = (item, index) => ({
    id: index,
    label: item.label_amount,
    minWidth: 200,
    align: 'right',
    render: row => {
      const value = `level_${item.level}_amount_total`;
      return <div>{formatCurrency(row[value] ?? 0)}</div>;
    }
  });

  const columnsTotal = [
    { id: 'total_type', label: '#', width: 150 },
    { ...RenderRowTableTotal(LevelValues[0], 0) },
    { ...RenderRowTableTotalAmount(LevelValues[0], 0) },

    { ...RenderRowTableTotal(LevelValues[1], 1) },
    { ...RenderRowTableTotalAmount(LevelValues[1], 1) },
    {
      id: 'sum_amount_total',
      label: 'Tổng tiền thưởng',
      minWidth: 200,
      width: 300,
      align: 'right',
      render: row => <div>{formatCurrency(row?.sum_amount_total ?? 0)}</div>
    }
  ];

  const RenderRowListingAmount = (item, index) => ({
    id: index,
    label: item.label_amount,
    align: 'right',
    width: 200,
    render: row => {
      const value = `level_${item.level}_amount`;
      return <div>{formatCurrency(row[value] ?? 0)}</div>;
    }
  });

  const columns = [
    { id: 'index', label: 'STT', width: 50 },

    {
      id: 'crm_role',
      label: 'Nhóm',
      minWidth: 90
    },
    {
      id: 'code',
      label: 'Mã NV',
      minWidth: 90,
      align: 'center'
    },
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
      id: 'level_2_quantity',
      label: 'DN cấp 2',
      align: 'right',
      width: 100,
      render: row => {
        const total = row.level_2_quantity;
        return <RowTotalLevel row={row} total={total} level={2} />;
      }
    },
    { ...RenderRowListingAmount(LevelValues[0], 0) },
    {
      id: 'level_3_quantity',
      label: 'DN cấp 3',
      align: 'right',
      width: 150,
      render: row => {
        const total = row.level_3_quantity;
        return <RowTotalLevel row={row} total={total} level={3} />;
      }
    },
    { ...RenderRowListingAmount(LevelValues[1], 1) },
    {
      id: 'sum_amount',
      label: 'Tổng tiền thưởng',
      width: 200,
      align: 'right',
      render: row => <div>{formatCurrency(row?.sum_amount ?? 0)}</div>
    }
  ];

  const columnsOrganization = [
    { id: 'index', label: 'STT', width: 50 },
    {
      id: 'tax_code',
      label: 'Mã số thuế',
      width: 150,
      align: 'center'
    },
    {
      id: 'org_name',
      label: 'Tên doanh nghiệp',
      minWidth: 300,
      width: 400,
      render: row => {
        let url = row?.org_url;
        if (
          row?.org_url &&
          (!url.startsWith('https') || !url.startsWith('http'))
        ) {
          url = `https://${url}`;
        }
        return (
          <>
            {row.org_url ? (
              <Link href={url}>
                <a target="_blank">
                  <TextStyled hasUrl={true}>{row.org_name}</TextStyled>
                </a>
              </Link>
            ) : (
              <TextStyled noWrap={true}>{row.org_name}</TextStyled>
            )}
          </>
        );
      }
    },
    {
      id: 'created',
      label: 'Thời gian duyệt',
      minWidth: 170,
      type: CellTypes.DateTime
    }
  ];

  const renderTableTotal = useMemo(() => {
    const { totals } = recruiterVerifiedList;
    const rowsTotal = [
      {
        ...totals,
        total_type: 'Số lượng'
      }
    ];
    return (
      <Box fullWidth>
        <CollapseList title="Tổng">
          <SimpleTable columns={columnsTotal} rows={rowsTotal} />
        </CollapseList>
      </Box>
    );
  }, [recruiterVerifiedList]);

  const renderTable = useMemo(() => {
    const { items, total } = recruiterVerifiedList;
    return (
      <Box fullWidth>
        <SimpleTable
          columns={columns}
          rows={items}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
        />
      </Box>
    );
  }, [recruiterVerifiedList, watch('offset')]);

  const contentModalOrgList = () => {
    let list = listOrganization.map((item, index) => ({
      ...item,
      index: index + 1
    }));

    const userID = listOrganization[0]?.user_id;
    const userName = getUsernameById(userID) || '';
    return (
      <Stack spacing={2}>
        <Typography variant="subtitle2" style={{ fontStyle: 'italic' }}>
          Tên tài khoản nhân viên: {userName}
        </Typography>
        <SimpleTable columns={columnsOrganization} rows={list} />
      </Stack>
    );
  };

  return (
    <V2Page title={BC[0].label}>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}

        {recruiterVerifiedList.items.length > 0 && (
          <>
            {renderTableTotal}
            {renderTable}
          </>
        )}
      </Page>

      {modalList && listOrganization.length > 0 && (
        <V2Dialog
          open={modalList}
          setModal={setModalList}
          title="Danh sách Doanh nghiệp"
          renderContent={contentModalOrgList()}
          width={800}
          typeScroll="paper"
        />
      )}
    </V2Page>
  );
};

export default RecruiterVerified;
