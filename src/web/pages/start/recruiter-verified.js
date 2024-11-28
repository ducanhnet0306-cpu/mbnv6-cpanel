import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Stack,
  Typography
} from '@mui/material';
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
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  dateStatisticFormat,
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
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const BC = [{ label: 'Thống kê xác minh doanh nghiệp' }];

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
  is_approved: false,
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  key_date: defaultDateRange.keyDate,
  start_date: defaultDateRange.beginDate,
  end_date: defaultDateRange.endDate
};

const LevelValues = [
  { id: 102, level: 2, label: 'Tài khoản xác thực cấp 2' },
  { id: 103, level: 3, label: 'Tài khoản xác thực cấp 3' }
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
`;

const TagStyled = styled.span`
  color: #1976d2;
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
        pathname: '/start/recruiter-verified',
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
        },
        is_approved: paramsPath.is_approved == 'true' ? true : false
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
      setRecruiterVerifiedList({ ...dataResp, items: listTemp });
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

  const handleDownload = () => {
    let values = getValues();
    const start_date = formatDateTime(values.start_date, dateStatisticFormat);
    const end_date = formatDateTime(values.end_date, dateStatisticFormat);

    values = {
      ...values,
      manage_id: values?.manage_data?.manage_id,
      manage_group_id: values?.manage_data?.manage_group_id
    };

    downloadLink(
      IDENTITY_API_URL +
        'exports/recruiter-verified-statistics?' +
        stringify(values),
      'Danh sách thống kê xác minh doanh nghiệp [từ ' +
        start_date +
        ' đến ' +
        end_date +
        '].xlsx'
    );
  };

  const renderFilter = () => {
    return (
      <Box fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={2}>
            <Stack gap={2} direction="row" flexWrap="wrap">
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
              <FormControlLabel
                label="Được thưởng"
                control={
                  <Checkbox
                    checked={watch('is_approved')}
                    onChange={v => {
                      setValue('is_approved', v.target.checked);
                    }}
                  />
                }
              />
            </Stack>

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

              <CustomButton
                width={70}
                onClick={handleDownload}
                disabled={recruiterVerifiedList.items.length <= 0}
                content={<FileDownloadIcon />}
              />
            </Stack>
          </Stack>
        </form>
      </Box>
    );
  };

  const RowTotalLevel = ({ row, total, level }) => {
    const { user_id } = row;
    const { start_date, end_date, is_approved } = getValues();

    const handleModalLevel = async () => {
      const params = {
        user_id,
        level,
        start_date,
        end_date,
        is_approved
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

  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 50 },
    ...(() =>
      LevelValues.map((item, index) => ({
        id: index,
        label: item.label,
        align: 'center',
        render: row => {
          const value = `level_${item.level}_quantity_total`;
          return <div>{formatOnlyNumber(row[value] ?? 0)}</div>;
        }
      })))(),
    {
      id: 'total',
      label: 'Tổng tài khoản',
      minWidth: 70,
      align: 'center',
      render: row => <div>{formatOnlyNumber(row?.total ?? 0)}</div>
    }
  ];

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
      label: 'Tài khoản xác thực cấp 2',
      align: 'center',
      minWidth: 90,
      render: row => {
        const total = row.level_2_quantity;

        return <RowTotalLevel row={row} total={total} level={2} />;
      }
    },
    {
      id: 'level_3_quantity',
      label: 'Tài khoản xác thực cấp 2',
      align: 'center',
      minWidth: 90,
      render: row => {
        const total = row.level_3_quantity;
        return <RowTotalLevel row={row} total={total} level={3} />;
      }
    }
  ];

  const columnsOrganization = [
    { id: 'index', label: 'STT', width: 70 },
    {
      id: 'tax_code',
      label: 'Mã số thuế',
      minWidth: 150,
      align: 'center'
    },
    {
      id: 'org_name',
      label: 'Tên công ty',
      minWidth: 300,
      width: 300,
      render: ({ org_name }) => (
        <TextStyled noWrap={true}>{org_name}</TextStyled>
      )
    },
    {
      id: 'org_url',
      label: 'Website công ty',
      minWidth: 300,
      render: row => {
        let url = row?.org_url;
        if (row?.org_url && !url.startsWith('https')) {
          url = `https://${url}`;
        }
        return (
          <>
            {row.org_url && (
              <Link href={url}>
                <a target="_blank">
                  <TagStyled>{row.org_url}</TagStyled>
                </a>
              </Link>
            )}
          </>
        );
      }
    }
  ];

  const renderTableTotal = useMemo(() => {
    const { totals, total } = recruiterVerifiedList;
    const rowsTotal = [
      {
        ...totals,
        total_type: 'Số lượng',
        total: total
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
    <V2Page title="Thống kê xác minh doanh nghiệp">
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
          width={isMobile ? 500 : 900}
          typeScroll="paper"
        />
      )}
    </V2Page>
  );
};

export default RecruiterVerified;
