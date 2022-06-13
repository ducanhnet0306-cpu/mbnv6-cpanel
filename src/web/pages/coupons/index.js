import AddIcon from '@mui/icons-material/Add';
import { DatePicker } from '@mui/lab';
import {
  Backdrop,
  Button,
  CircularProgress,
  Stack,
  TextField
} from '@mui/material';
import { SelectFilter } from 'components/common';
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
  parseDate,
  websites
} from 'utils';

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

export default function Coupons() {
  // state

  const router = useRouter();

  const dispatch = useDispatch();

  const { getCoupons, getRewards, getRewardTypes, activeCoupon } = useSelector(
    x => x.coupon
  );

  const { result: rewards } = getRewards;
  const { result: reward_types } = getRewardTypes;
  const { result } = getCoupons;

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const {
      keyword,
      keyword_type,
      use_type,
      date_type,
      start_date,
      end_date,
      site_id,
      reward_id,
      reward_type_id,
      status
    } = parse(location.hash, { parseNumbers: false });
    console.log(location.hash);
    return {
      keyword: keyword || '',
      keyword_type: keyword_type || KeywordTypeFilter_Item[0].value,
      use_type: use_type || UseTypeFilter_Item[0].value,
      date_type: date_type || DateTypeFilter_Item[0].value,
      start_date: parseDate(start_date) || new Date(),
      end_date: parseDate(end_date) || new Date(),
      site_id: site_id || 1,
      reward_id: reward_id >= 0 ? reward_id : 0,
      reward_type_id: reward_type_id >= 0 ? reward_type_id : 0,
      status: status || StatusFilter_Item[0].value
    };
  });

  // effect

  useEffect(() => {
    dispatch(couponAction.getRewards.request());
    dispatch(couponAction.getRewardTypes.request());
    console.log(parse(location.hash));
    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }

    return () => dispatch(couponAction.resetState);
  }, []);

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

  function handleSearch({ recall = false }) {
    if (recall) {
      dispatch(couponAction.getCoupons.request(currentParamsRef.current));
      return;
    }
    let buildParams = {
      ...input,
      start_date: getOnlyDate(input.start_date),
      end_date: getOnlyDate(input.end_date),
      site_id: +input.site_id,
      status: +input.status
    };
    router.push('#' + stringify(buildParams), undefined, { shallow: true });

    (buildParams.end_date = getOnlyDate(getNextDate(input.end_date))),
      (currentParamsRef.current = { ...buildParams });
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
      { id: 'index', type: 'index', label: 'STT', minWidth: 70 },
      { id: 'phone', label: 'Điện thoại', minWidth: 140 },
      { id: 'code', label: 'Mã khuyến mãi', minWidth: 170 },
      { id: 'amount_display', label: 'Giá trị', minWidth: 180 },
      { id: 'used_invoice_code', label: 'Mã hóa đơn', minWidth: 170 },
      { id: 'created', label: 'Ngày tạo', minWidth: 170, type: 'datetime' },
      { id: 'used_date', label: 'Sử dụng', minWidth: 170, type: 'datetime' },
      { id: 'expired_at', label: 'Hết hạn', minWidth: 170, type: 'datetime' },
      { id: 'refer_code', label: 'Mã liên quan', minWidth: 170 },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 180,
        align: 'center',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="center">
              {item.is_actived ? (
                <Button
                  color="error"
                  size="small"
                  variant="contained"
                  onClick={() => {
                    handleActive(item.id, false);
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
                    handleActive(item.id, true);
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
                  router.push(router.pathname + '/edit#id=' + item.id)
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
          sx={{ flexBasis: minWidth }}
          dataSource={KeywordTypeFilter_Item}
          label="Loại từ khóa"
          onChange={handleChange('keyword_type')}
          value={input.keyword_type}
        />

        <TextField
          sx={{ m: 1, minWidth }}
          label="Từ khóa"
          variant="outlined"
          defaultValue={input.keyword}
          onBlur={handleBlur}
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
          dataSource={SiteIdFilter_Item}
          label="Website"
          onChange={handleChange('site_id')}
          value={input.site_id}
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

        <Button sx={{ m: 1 }} variant="contained" onClick={handleSearch}>
          Tìm kiếm
        </Button>
      </Stack>

      {/* Table */}
      <Stack sx={{ overflow: 'auto' }}>
        <SimpleTable columns={columns} rows={result} />
      </Stack>
    </Stack>
  );
}
