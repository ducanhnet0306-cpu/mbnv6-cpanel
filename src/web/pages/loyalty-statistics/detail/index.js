import { BackdropLoading, CustomButton, SimpleTable } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box, V2Page } from 'components/v2/layout';
import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  dateStatisticFormat,
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatOnlyNumber,
  getLoyaltyType
} from 'utils';
import { V2IconButton } from 'components/v2/common';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Button, Stack } from '@mui/material';
import { parse, stringify } from 'query-string';
import { userAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const BC = [
  { label: 'Thống kê hạng thành viên', uri: '/loyalty-statistics' },
  { label: 'Thống kê chi tiết hạng' }
];

const defaultLimit = 20;

// default values
const loyaltyReview = 'loyalty_review';
const keywordType = 'userid';
const manageType = 'manage_by_my_self';

const defaultValues = {
  manage_by: 0,
  date_type: loyaltyReview,
  loyalty_id: 0,
  sort: 0,
  limit: defaultLimit,
  offset: 0,
  is_agent: 'all',
  is_cpanel: 'all',
  keyword_type: keywordType,
  manage_type: manageType,
  start_date: '',
  end_date: ''
};

const Detail = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [values, setValues] = useState(defaultValues);
  const currentParamsRef = useRef({});
  const {
    users: details,
    hasNext,
    loading,
    error
  } = useSelector(state => state.user.filteredUser);

  const params = parse(location.hash);

  useEffect(() => {
    if (Object.entries(params).length > 0) {
      const { loyalty_id, manage_by, sort, start_date, end_date } = params;
      let data = {
        ...values,
        loyalty_id: +loyalty_id,
        manage_by: +manage_by,
        sort: +sort,
        start_date,
        end_date
      };
      setValues(data);
      fetchData(data, data.offset);
    }
  }, []);

  // Clear message
  useEffect(() => {
    return () => dispatch(userAction.clearMessageFilterUsers());
  }, []);

  //   Action Listing
  useEffect(() => {
    if (error?.message) {
      toast.error(error?.message);
    }
  }, [error]);

  const copyToClipboard = phone => {
    navigator.clipboard.writeText(phone);
  };

  const onPageChange = () => {
    return v => fetchData(values, (v - 1) * defaultLimit);
  };

  const pushToBrowser = params => {
    router.push(
      {
        pathname: '/loyalty-statistics/detail',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const fetchData = (data, offset) => {
    setValues({ ...data, offset: offset ?? 0 });
    let params = {
      ...data,
      offset
    };
    pushToBrowser(params);
    dispatch(userAction.filterUsers.request(params));
  };

  const handleLinkToPageUsers = phone => {
    let params = {};
    params = {
      loyalty_statistics_detail: true,
      phone
    };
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

  const RenderPhone = ({ phone }) => (
    <Stack direction={'row'} spacing={1} alignItems={'center'}>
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
        onClick={() => handleLinkToPageUsers(phone)}
      >
        <span>{phone}</span>
      </Button>

      <V2IconButton
        onClick={() => copyToClipboard(phone)}
        icon={<ContentCopyIcon />}
      />
    </Stack>
  );

  const RenderAmountBonus = ({ accountAmount, accountBonus }) => {
    return (
      <>
        <p>TKC: {formatCurrency(accountAmount)}</p>
        <p>KM: {formatCurrency(accountBonus)}</p>
      </>
    );
  };

  const handleDownload = () => {
    const start_date = formatDateTime(values.start_date, dateStatisticFormat);
    const end_date = formatDateTime(values.end_date, dateStatisticFormat);

    currentParamsRef.current = values;

    downloadLink(
      IDENTITY_API_URL +
        'exports/loyalty-statistics-detail?' +
        stringify(currentParamsRef.current),
      'Thống kê chi tiết hạng KH [từ ' +
        start_date +
        ' đến ' +
        end_date +
        '].xlsx'
    );
  };

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    {
      id: 'phone',
      label: 'Số ĐT',
      render: row => row?.phone && <RenderPhone phone={row.phone} />
    },
    {
      id: 'account_amount_bonus',
      label: 'Số dư',
      align: 'left',
      render: row => {
        const { account_amount, account_bonus } = row;
        return (
          <RenderAmountBonus
            accountAmount={account_amount ?? 0}
            accountBonus={account_bonus ?? 0}
          />
        );
      }
    },
    {
      id: 'account_old_loyalty_name',
      label: 'Hạng kỳ trước'
    },
    {
      id: 'account_loyalty_id',
      label: 'Hạng hiện tại',
      render: row => getLoyaltyType(row?.account_loyalty_id) ?? ''
    },
    {
      id: 'account_loyalty_points',
      label: 'Điểm tích lũy',
      align: 'right',
      render: row => formatOnlyNumber(row.account_loyalty_points ?? 0)
    },

    {
      id: 'account_loyalty_payment',
      label: 'Tổng TT kỳ này',
      align: 'right',
      render: row => formatNumber(row?.account_loyalty_payment ?? 0, 0, true)
    },

    {
      id: 'next_loyalty',
      label: 'Hạng dự kiến',
      align: 'left',
      width: 150,
      render: row => (row?.next_loyalty ? getLoyaltyType(row.next_loyalty) : '')
    }
  ];

  const renderTable = useMemo(() => {
    return (
      <>
        {details?.length > 0 && (
          <Stack>
            <CustomButton
              sx={{ marginBottom: '10px', marginLeft: 'auto' }}
              width={70}
              onClick={handleDownload}
              disabled={details.length <= 0}
              content={<FileDownloadIcon />}
            />
            <V2Box fullWidth>
              <SimpleTable
                columns={columns}
                rows={details}
                page={1 + Math.floor(parseInt(values.offset) / defaultLimit)}
                hasNext={hasNext}
                dynamicPage={true}
                limit={defaultLimit}
                onPageChange={onPageChange()}
              />
            </V2Box>
          </Stack>
        )}
      </>
    );
  }, [details, hasNext]);

  return (
    <>
      <V2Page title="Thống kê chi tiết hạng">
        <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
          <BackdropLoading loading={loading} />
          {renderTable}
        </Page>
      </V2Page>
    </>
  );
};

export default Detail;
