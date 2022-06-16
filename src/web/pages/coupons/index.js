import AddIcon from '@mui/icons-material/Add';
import { DatePicker } from '@mui/lab';
import {
  Backdrop,
  Button,
  CircularProgress,
  Stack,
  TextField
} from '@mui/material';
import { DataTable, NVCSSelection, SelectFilter } from 'components/common';
import SimpleTable from 'components/common/simpletable';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { couponAction } from 'redux/actions';
import {
  formatDateTimeForUpdate,
  getNextDate,
  getOnlyDate,
  getPageInfo,
  parseDate,
  websites
} from 'utils';

const defaultLimit = 20;
const defaultDateFormat = 'dd/MM/yyyy';
const NameAttribute = { value: 'id', label: 'name' };
const minWidth = 200;

// define hardcode data
const KeywordTypeFilter_Item = [
  { value: 'phone', label: 'Số điện thoại' },
  { value: 'code', label: 'Mã thưởng' }
];
const UseTypeFilter_Item = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Cá nhân' },
  { value: '2', label: 'Dùng chung' }
];
const DateTypeFilter_Item = [
  { value: 'create', label: 'Ngày tạo' },
  { value: 'use', label: 'Ngày sử dụng' },
  { value: 'expire', label: 'Ngày hết hạn' }
];

const SiteIdFilter_Item = websites;

const StatusFilter_Item = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Chưa sử dụng' },
  { value: '2', label: 'Đã sử dụng' }
];
const defaultPage = {
  page: 0,
  pageCount: 0
};
export default function Coupons() {
  // state

  const router = useRouter();

  const dispatch = useDispatch();

  const [page, setPage] = useState(defaultPage);

  const {
    getCoupons,
    getRewards,
    getRewardTypes,
    activeCoupon,
    getTotalCoupons
  } = useSelector(x => x.coupon);

  const { result: rewards } = getRewards;
  const { result: reward_types } = getRewardTypes;
  const { result } = getCoupons;

  const { total } = getTotalCoupons;

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const {
      keyword,
      keyword_type,
      manage_id,
      manage_type,
      use_type,
      date_type,
      start_date,
      end_date,
      site_id,
      reward_id,
      reward_type_id,
      status,
      offset,
      limit
    } = parse(location.hash, { parseNumbers: false });

    const now = new Date();
    const prevMonth = new Date(+now);
    prevMonth.setMonth(now.getMonth() - 1);

    return {
      keyword: keyword || '',
      keyword_type: keyword_type || KeywordTypeFilter_Item[0].value,
      manage_data: {
        type: manage_type || 0,
        manage_id
      },
      use_type: use_type || UseTypeFilter_Item[0].value,
      date_type: date_type || DateTypeFilter_Item[0].value,
      start_date: parseDate(start_date) || prevMonth,
      end_date: parseDate(end_date) || now,
      site_id: site_id || 1,
      reward_id: reward_id >= 0 ? reward_id : 0,
      reward_type_id: reward_type_id >= 0 ? reward_type_id : 0,
      status: status || StatusFilter_Item[0].value,
      offset: offset || 0,
      limit: defaultLimit
    };
  });

  // effect

  useEffect(() => {
    dispatch(couponAction.getRewards.request());
    dispatch(couponAction.getRewardTypes.request());

    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }

    return () => dispatch(couponAction.resetState);
  }, []);

  // Handle datatable
  useEffect(() => {
    let pageInfo = getPageInfo(parseInt(input.offset), defaultLimit, total);
    setPage({ ...pageInfo });
  }, [result, total]);
  // Handle error of getCoupons action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getCoupons;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getCoupons.loading]);

  // Handle error of activeCoupon action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = activeCoupon;
    if (!loading && type) {
      toast.error(message);
    }
  }, [activeCoupon.loading]);

  // Handle success of activeCoupon action
  useEffect(() => {
    const { result } = activeCoupon;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch({ recall: true });
    }
  }, [activeCoupon.result]);

  // function

  function handleChange(type) {
    return v => setInput({ ...input, [type]: v });
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch({ recall = false, isSearch = false }) {
    if (input.manage_data.manage_id == null) return; // Block call api
    if (recall) {
      dispatch(couponAction.getCoupons.request(currentParamsRef.current));
      return;
    }

    let buildParams = {
      ...input,
      manage_id: input.manage_data.manage_id,
      manage_type: input.manage_data.type,
      start_date: getOnlyDate(input.start_date),
      end_date: getOnlyDate(input.end_date),
      site_id: +input.site_id,
      status: +input.status,
      offset: isSearch ? 0 : input.offset
    };
    delete buildParams.manage_data;
    router.push('#' + stringify(buildParams), undefined, { shallow: true });

    currentParamsRef.current = { ...buildParams };

    dispatch(couponAction.getTotalCoupons.request(buildParams));
    dispatch(couponAction.getCoupons.request(buildParams));
  }

  // define column of table
  const columns = useMemo(() => {
    function handleActive(id, is_actived) {
      let text = 'Bạn có chắc sẽ thực hiện chứ?';
      if (!confirm(text)) {
        return;
      }
      dispatch(couponAction.activeCoupon.request({ id, is_actived }));
    }

    return [
      { accessor: 'index', type: 'index', Header: 'STT', width: 30 },
      { accessor: 'id' },
      { accessor: 'is_actived' },
      { accessor: 'phone', Header: 'Điện thoại', width: 140 },
      { accessor: 'code', Header: 'Mã khuyến mãi', width: 170 },
      { accessor: 'amount_display', Header: 'Giá trị', width: 180 },
      { accessor: 'used_invoice_code', Header: 'Mã hóa đơn', width: 170 },
      { accessor: 'created', Header: 'Ngày tạo', width: 170, type: 'datetime' },
      {
        accessor: 'used_date',
        Header: 'Sử dụng',
        width: 170,
        type: 'datetime'
      },
      {
        accessor: 'expired_at',
        Header: 'Hết hạn',
        width: 170,
        type: 'datetime'
      },
      { accessor: 'refer_code', Header: 'Mã liên quan', width: 170 },
      {
        id: 'fn',
        Header: 'Chức năng',
        width: 180,
        align: 'center',
        Cell: cell => (
          <>
            <Stack direction="row" spacing={2} justifyContent="center">
              {cell.row.values.is_actived ? (
                <Button
                  color="error"
                  size="small"
                  variant="contained"
                  onClick={() => {
                    handleActive(cell.row.values.id, false);
                  }}
                >
                  Hủy
                </Button>
              ) : (
                <Button
                  color="success"
                  size="small"
                  variant="contained"
                  onClick={() => {
                    handleActive(cell.row.values.id, true);
                  }}
                >
                  Kích hoạt
                </Button>
              )}

              <Button
                color="warning"
                size="small"
                variant="contained"
                onClick={() =>
                  router.push(
                    router.pathname + '/edit#id=' + cell.row.values.id
                  )
                }
              >
                Chi tiết
              </Button>
            </Stack>
          </>
        )
      }
    ];
  }, []);

  // Loading initial
  if (getRewards.loading || getRewardTypes.loading) {
    return (
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
        open
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  const onPageChange = (e, page) => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    setInput({
      ...input,
      offset: offset,
      limit: defaultLimit
    });
    currentParamsRef.current = { ...currentParamsRef.current, offset: offset };
    router.push('#' + stringify(currentParamsRef.current), undefined, {
      shallow: true
    });
    dispatch(couponAction.getCoupons.request(currentParamsRef.current));
  };

  return (
    <Stack sx={{ mt: 2, overflow: 'hidden' }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <h1>Danh sách mã thưởng của tôi</h1>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => router.push(router.pathname + '/add')}
        >
          Thêm mới
        </Button>
      </Stack>
      <br />

      {/* Filter */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <SelectFilter
          sx={{ flexBasis: 0 }}
          dataSource={KeywordTypeFilter_Item}
          label="Loại từ khóa"
          onChange={handleChange('keyword_type')}
          value={input.keyword_type}
        />
        <TextField
          sx={{ m: 1, flex: 1, flexBasis: minWidth }}
          label="Từ khóa"
          variant="outlined"
          defaultValue={input.keyword}
          onBlur={handleBlur}
        />
        <Stack direction="row" gap={2} sx={{ flexBasis: 2 * minWidth }}>
          <NVCSSelection
            value={input.manage_data}
            onChange={handleChange('manage_data')}
          />
        </Stack>
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={SiteIdFilter_Item}
          label="Website"
          onChange={handleChange('site_id')}
          value={input.site_id}
        />
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={DateTypeFilter_Item}
          label="Loại thời gian"
          onChange={handleChange('date_type')}
          value={input.date_type}
        />
        <DatePicker
          label="Ngày bắt đầu"
          inputFormat={defaultDateFormat}
          value={input.start_date}
          onChange={handleChange('start_date')}
          renderInput={p => <TextField {...p} sx={{ m: 1 }} />}
        />
        <DatePicker
          label="Ngày kết thúc"
          inputFormat={defaultDateFormat}
          value={input.end_date}
          onChange={handleChange('end_date')}
          renderInput={p => <TextField {...p} sx={{ m: 1 }} />}
        />
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={UseTypeFilter_Item}
          label="Loại sử dụng"
          onChange={handleChange('use_type')}
          value={input.use_type}
        />
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={rewards}
          label="Chương trình thưởng"
          onChange={handleChange('reward_id')}
          value={input.reward_id}
          attribute={NameAttribute}
        />
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={reward_types}
          label="Loại mã thưởng"
          onChange={handleChange('reward_type_id')}
          value={input.reward_type_id}
          attribute={NameAttribute}
        />
        <SelectFilter
          sx={{ flexBasis: minWidth }}
          dataSource={StatusFilter_Item}
          label="Trạng thái sử dụng"
          onChange={handleChange('status')}
          value={input.status}
        />
        <Button
          sx={{ m: 1 }}
          variant="contained"
          onClick={() => handleSearch({ recall: false, isSearch: true })}
        >
          Tìm kiếm
        </Button>
      </Stack>

      {/* Table */}
      <Stack sx={{ overflow: 'auto' }}>
        {result !== null && (
          <DataTable
            columns={columns}
            items={result !== null ? result : []}
            limit={defaultLimit}
            stickyHeader
            mode="normal"
            onChange={onPageChange}
            page={page.page}
            pageCount={page.pageCount}
            hiddenColumns={['is_actived']}
          />
        )}
      </Stack>
    </Stack>
  );
}
