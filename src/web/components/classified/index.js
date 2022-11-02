import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import {
  cityAction,
  classifiedAction,
  categoryAction,
  serviceAction,
  userAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  BackdropLoading,
  CustomButton,
  Modal,
  SelectFilter,
  SimpleButtonGroup,
  Truncate
} from 'components/common';
import * as yup from 'yup';
import {
  classified_source,
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  FilterKeys,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
import {
  Button,
  FormControl,
  TextField,
  Stack,
  Typography,
  Autocomplete,
  InputAdornment,
  Grid,
  Collapse,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText
} from '@mui/material';
import { toast } from 'react-toastify';
import { DateFilterForm } from 'components/common/date-filter';
import { formatISO } from 'date-fns';
import useGetUsernameById from 'hooks/useGetUsernameById';
import Link from 'next/link';
import {
  getStatus,
  getProcessState,
  getServices,
  parseHashLocation
} from 'utils/util';
import { tenDaysAgo } from 'components/common/date-filter/date';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import Search from '@mui/icons-material/Search';
import { UrlConst } from 'resources';
import { PostTimeDialog } from './post-time-dialog';
import { useGetCityName, useIsMobile } from 'hooks';
import RenderCardMobile from 'components/common/card-design';
import { Close } from '@mui/icons-material';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import KeyboardDoubleArrowUpIcon from '@mui/icons-material/KeyboardDoubleArrowUp';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

const defaultSx = {
  width: 300,
  background: 'white'
};
const defaultSxFilterInput = { width: 550 };
const defaultSize = 'small';
const defaultSpacing = 3;

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const BC_data = [{ label: 'Danh sách tin' }];
const BC_WaitForReview_data = [{ label: 'Tin chờ duyệt' }];

const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string()
  })
  .required();

const dateTypes = [
  { value: 'all', label: 'Tất cả' },
  { value: 'created', label: 'Ngày tạo' },
  { value: 'upLatest', label: 'Ngày đăng' },
  { value: 'updated', label: 'Ngày sửa' }
];

const keywordTypes = [
  { value: 'phone', label: 'SĐT liên hệ' },
  { value: 'classifiedsid', label: 'Mã tin' },
  { value: 'userId', label: 'Mã người đăng' }
];

const keywordTypesStaff = [
  { value: 'updatedBy', label: 'Nhân viên sửa' },
  { value: 'processeBy', label: 'Nhân viên duyệt' },
  { value: 'manageBy', label: 'Nhân viên chăm sóc' }
];

const process_state_type = [
  { label: 'Tất cả', value: 0 },
  { label: 'Máy duyệt', value: 1 },
  { label: 'Chờ duyệt', value: 2 },
  { label: 'Đăng trước duyệt sau', value: 3 },
  { label: 'Chờ duyệt lại', value: 4 },
  { label: 'Được đăng', value: 6 },
  { label: 'Không đăng', value: 8 }
];

const status_type = [
  { label: 'Tất cả', value: 0 },
  { label: 'Đang hiển thị', value: 555 },
  { label: 'Cần mua dịch vụ', value: 556 },
  { label: 'Tin lỗi', value: 557 },
  { label: 'Tin khác', value: 558 }
];

const defaultCity = [{ id: 0, code: 0, code_url: '', name: 'Tất cả' }];
const defaultCompact = [{ id: 0, user_name: 'Tất cả' }];
const MUABAN_URL = process.env.MBNV6_FE_ROOT;

const defaultValues = {
  process_state: process_state_type[0].value,
  date_type: dateTypes[0].value,
  source_id: classified_source[0].value,
  start_date: '',
  end_date: '',
  keyword_type: keywordTypes[0].value,
  keyword_type_staff: keywordTypesStaff[0].value,
  keyword: '',
  status_id: status_type[0].value,
  keyword_staff: 0,
  service_id: 0,
  city_id: 0,
  category_id: 0,
  key_date: DATE_RANGE_TYPES.FROM_TO
};

const buttonGroup = (
  row,
  clickPostTimeCallback,
  clickUpdateServiceCallback
) => [
  { nameButton: 'Thời điểm up', onClick: () => clickPostTimeCallback(row) },
  {
    nameButton: 'Lịch sử dịch vụ',
    path: {
      pathname: UrlConst.ClassifiedsServiceHistory,
      hash: stringify({ id: row.id, offset: 0, limit: 20 })
    },
    isRouter: true
  },
  {
    nameButton: 'Mua dịch vụ',
    path: `${MUABAN_URL}/mua-dich-vu#classified_id=${row.id}`,
    isLink: true
  },
  {
    nameButton: 'Cập nhật dịch vụ',
    onClick: () => clickUpdateServiceCallback(row.id)
  }
];

const Classified = ({ isClassifiedWaitForReview }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const getUsernameById = useGetUsernameById();
  const isMobile = useIsMobile();
  const getCityById = useGetCityName();

  const [openPostTimeDialog, setOpenPostTimeDialog] = useState(false);
  const [classified, setClassified] = useState(null);
  const [rangeDate, setRangeDate] = useState(undefined);
  const [categories_1, setCategories_1] = useState([]);
  // user id of phone, from location.hash when get_user_id = 1
  const [getUserId, setGetUserId] = useState(false);
  const [userId, setUserId] = useState(undefined);

  // Thông tin advanced filter.
  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
  const [oldFilter, setOldFilter] = useState(null);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const { control, reset, handleSubmit, setValue, getValues, watch } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { compactCpanels } = useSelector(state => state.user);
  const { cities } = useSelector(state => state.city);
  const {
    getServices: { serviceItems }
  } = useSelector(state => state.service);

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);

  const {
    getClassifiedsWaitForReview,
    loading: getClassifiedLoading,
    defaultLimit,
    getClassifieds,
    refesh,
    queueUpdateClassifiedService
  } = useSelector(state => state.classified);

  const {
    getCategoryConfig: { getCategoryConfig }
  } = useSelector(state => state.category);
  const { getByPhone } = useSelector(state => state.user);
  let cityItems = cities || [];

  useEffect(() => {
    if (refesh == true) {
      const data = getValues();
      fetchClassifieds(data, data.offset, data.limit);
    }
  }, [refesh]);

  useEffect(() => {
    if (!isClassifiedWaitForReview) {
      dispatch(categoryAction.getCategoryConfig.request());
      dispatch(serviceAction.getServices.request());
      dispatch(cityAction.getCities.request());
      if (!citiesConfigs) {
        dispatch(cityAction.getCitiesConfig.request());
      }
    }
  }, []);

  useEffect(() => {
    if (location.hash) {
      let notFetchData = false;
      let params = parseHashLocation(location.hash, ['keyword']);
      if (params?.get_user_id !== undefined && params?.get_user_id === 'get') {
        dispatch(userAction.getByPhone.request({ phone: params.keyword }));
        setGetUserId(true);
        params = {
          ...params,
          get_user_id: undefined
        };
        notFetchData = true;
      }
      reset(params);

      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
        if (notFetchData) return;
      } else {
        setRangeDate(defaultRangeDate);
      }

      fetchClassifieds(params, params.offset, params.limit);
    } else if (isClassifiedWaitForReview) {
      fetchClassifieds();
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    if (getClassifieds.message.content) {
      const { content, type } = getClassifieds.message;
      const onClose = () =>
        dispatch(classifiedAction.clearGetClassifiedMessage());
      toast(content, { type, onClose });
    }
  }, [getClassifieds.message]);

  useEffect(() => {
    if (queueUpdateClassifiedService.message.content) {
      const { content, type } = queueUpdateClassifiedService.message;
      const onClose = () =>
        dispatch(classifiedAction.clearQueueUpdateClassifiedServiceMessage());
      toast(content, { type, onClose });
    }
  }, [queueUpdateClassifiedService.message]);

  useEffect(() => {
    if (getClassifiedsWaitForReview.message.content) {
      const { content, type } = getClassifiedsWaitForReview.message;
      toast(content, { type });
    }
  }, [getClassifiedsWaitForReview.message]);

  useEffect(() => {
    if (getCategoryConfig) {
      if (getCategoryConfig[0]) {
        // Lấy danh sách chuyên mục cấp 1.
        const categoriesItems_1 = [];
        getCategoryConfig[0].childs.forEach(item => {
          categoriesItems_1.push(getCategoryConfig[item]);
        });

        let categoriesItems = categoriesItems_1.filter(
          item => item != undefined
        );

        setCategories_1(categoriesItems);
      }
    }
  }, [getCategoryConfig]);

  useEffect(() => {
    if (rangeDate !== undefined) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    if (userId !== undefined && getUserId === true) {
      setValue('keyword_type', 'userId');
      setValue('keyword', userId);
      setGetUserId(false);
    }
  }, [userId]);

  useEffect(() => {
    if (getByPhone.user) {
      let { keyword } = parse(location.hash, { parseNumbers: false });
      if (getByPhone.user.phone === keyword) {
        setUserId(getByPhone.user.id);
      }
    }
  }, [getByPhone.user]);

  useEffect(() => {
    const dataFilter = localStorage.getItem(FilterKeys.Classifieds);
    if (dataFilter) {
      dispatch(classifiedAction.getClassifieds.request(JSON.parse(dataFilter)));
    }
  }, []);

  const clickShowPostTime = row => {
    setClassified(row);
    setOpenPostTimeDialog(true);
  };

  const onClosePostTime = () => {
    setClassified(null);
    setOpenPostTimeDialog(false);
  };

  const onConfirmChangePostTime = (id, postTime) => {
    dispatch(
      classifiedAction.updateUpSchedule.request({
        id,
        up_schedule: formatISO(
          new Date().setHours(postTime.hour, postTime.minute)
        )
      })
    );
    onClosePostTime();
  };

  const onUpdateService = id =>
    dispatch(classifiedAction.queueUpdateClassifiedService.request({ id }));

  const columns = [
    { label: 'STT', id: 'index', align: 'center', minWidth: 10 },
    {
      id: 'content',
      label: 'Nội Dung',
      minWidth: 750,
      render: (row, index) => {
        const [isShow, setIsShow] = useState(false);
        function handleShow() {
          setIsShow(!isShow);
        }
        return (
          <>
            <Typography
              variant="h5"
              color="blue"
              sx={{ fontFamily: 'Times New Roman' }}
            >
              {row.title}
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              {row.content}
            </Typography>
            <Typography
              variant="subtitle1"
              color="gray"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              Giá: {row.price_display}
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              {isShow ? (
                <p>{row.body}</p>
              ) : (
                <Truncate line="5">
                  <p>{row.body}</p>
                </Truncate>
              )}
              <Stack alignItems="center" justifyContent="center">
                <Button color="primary" type="submit" onClick={handleShow}>
                  {isShow ? (
                    <KeyboardDoubleArrowUpIcon fontSize="large" />
                  ) : (
                    <KeyboardDoubleArrowDownIcon fontSize="large" />
                  )}
                </Button>
              </Stack>
            </Typography>
          </>
        );
      }
    },
    {
      id: 'info',
      label: 'Thông tin',
      minWidth: 500,
      render: (row, index) => {
        return (
          <>
            <Stack direction="row" spacing={2} justifyContent="space-between">
              {row.service_id > 0 ? (
                <>
                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Mã tin: {row.id}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Chuyên mục: {row.category_name}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Dịch vụ: {getServices(row.service_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày dịch vụ từ: {formatDateTime(row.service_start)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Ngày dịch vụ đến: {formatDateTime(row.service_end)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái: {getProcessState(row.process_state)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Giờ làm mới: {row.up_schedule_display}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người tạo: {getUsernameById(row.created_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người sửa: {getUsernameById(row.updated_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người duyệt: {getUsernameById(row.processed_by)}
                    </Typography>
                  </Stack>

                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Ngày hiển thị: {formatDateTime(row.publish_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Khu vực:{' '}
                      {citiesConfigs !== undefined &&
                        citiesConfigs !== null &&
                        getCityById(row.city_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Điện thoại liên hệ: {row.phone}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Tên liên hệ: {row.contact_name}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Nhân viên chăm sóc:{' '}
                      {row.manage_by == 0 || row.manage_by == undefined
                        ? 'Không có'
                        : getUsernameById(row.manage_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái tin: {getStatus(row.status_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Lượt xem: {row.total_views}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian tạo:
                      {formatDateTime(row.created)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian sửa: {formatDateTime(row.updated)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian duyệt: {formatDateTime(row.processed_at)}
                    </Typography>
                  </Stack>
                </>
              ) : (
                <>
                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Mã tin: {row.id}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Chuyên mục: {row.category_name}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Dịch vụ: {getServices(row.service_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Tên liên hệ: {row.contact_name}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái: {getProcessState(row.process_state)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Giờ làm mới: {row.up_schedule_display}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người tạo: {getUsernameById(row.created_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người sửa: {getUsernameById(row.updated_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Người duyệt: {getUsernameById(row.processed_by)}
                    </Typography>
                  </Stack>

                  <Stack>
                    <Typography variant="subtitle1" color="gray">
                      Ngày hiển thị: {formatDateTime(row.publish_at)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Khu vực:{' '}
                      {citiesConfigs !== undefined &&
                        citiesConfigs !== null &&
                        getCityById(row.city_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Điện thoại liên hệ: {row.phone}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Nhân viên chăm sóc:{' '}
                      {row.manage_by == 0 || row.manage_by == undefined
                        ? 'Không có'
                        : getUsernameById(row.manage_by)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Trạng thái tin: {getStatus(row.status_id)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Lượt xem: {row.total_views}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian tạo:
                      {formatDateTime(row.created)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian sửa: {formatDateTime(row.updated)}
                    </Typography>

                    <Typography variant="subtitle2" color="gray">
                      Thời gian duyệt: {formatDateTime(row.processed_at)}
                    </Typography>
                  </Stack>
                </>
              )}
            </Stack>
          </>
        );
      }
    },
    {
      id: 'function',
      label: 'Thao tác',
      align: 'right',
      minWidth: 70,
      render: (row, index) => {
        const { id } = row;
        return (
          <Stack
            direction="column"
            spacing={2}
            alignItems="center"
            justifyContent="flex-end"
          >
            <CustomButton
              content="Duyệt tin"
              sx={{ background: '#0096FF' }}
              onClick={() => {
                router.push(
                  {
                    pathname: '/classifieds/review',
                    hash: stringify({ id })
                  },
                  null,
                  { shallow: true }
                );
              }}
            />

            <CustomButton
              sx={{ background: '#47B5FF' }}
              content={
                <Link href={`${MUABAN_URL}/dang-tin#id=${id}`}>
                  <a target="_blank">Sửa tin</a>
                </Link>
              }
            />

            <SimpleButtonGroup
              buttonGroup={buttonGroup(row, clickShowPostTime, onUpdateService)}
            />
          </Stack>
        );
      }
    }
  ];

  const titles = [
    {
      id: 'content',
      minWidth: 150,
      render: (row, index) => {
        const [isShow, setIsShow] = useState(false);
        function handleShow() {
          setIsShow(!isShow);
        }
        return (
          <>
            <Typography
              variant="h5"
              color="blue"
              sx={{ fontFamily: 'Times New Roman' }}
            >
              {row.title}
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              {row.content}
            </Typography>
            <Typography
              variant="subtitle1"
              color="gray"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              Giá: {row.price_display}
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontFamily: 'Times New Roman', fontSize: 14 }}
            >
              {isShow ? (
                <p>{row.body}</p>
              ) : (
                <Truncate line="5">
                  <p>{row.body}</p>
                </Truncate>
              )}
              <Button color="primary" type="submit" onClick={handleShow}>
                {isShow ? 'Thu gọn' : 'Xem thêm  '}
              </Button>
            </Typography>
          </>
        );
      }
    },
    {
      id: 'info',
      minWidth: 1000,
      render: (row, index) => {
        const [expanded, setExpanded] = useState(false);
        const handleExpandClick = () => {
          setExpanded(!expanded);
        };
        return (
          <>
            <div style={{ border: '1px dashed #DADCDF' }} />
            <Stack sx={{ mt: '12px' }}>
              <Stack sx={{ width: '100%' }}>
                <Typography variant="subtitle1" color="gray">
                  Mã tin: {row.id}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Ngày hiển thị: {formatDateTime(row.publish_at)}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Điện thoại liên hệ: {row.phone}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Chuyên mục: {row.category_name}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Khu vực:{' '}
                  {citiesConfigs !== undefined &&
                    citiesConfigs !== null &&
                    getCityById(row.city_id)}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Tên liên hệ: {row.contact_name}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Dịch vụ: {getServices(row.service_id)}
                </Typography>

                {row.service_id > 0 && (
                  <>
                    <Typography variant="subtitle1" color="gray">
                      Ngày dịch vụ từ {formatDateTime(row.service_start)}
                    </Typography>

                    <Typography variant="subtitle1" color="gray">
                      Ngày dịch vụ đến {formatDateTime(row.service_end)}
                    </Typography>
                  </>
                )}

                <Typography variant="subtitle1" color="gray">
                  Trạng thái: {getProcessState(row.process_state)}
                </Typography>

                <Typography variant="subtitle1" color="gray">
                  Trạng thái tin: {getStatus(row.status_id)}
                </Typography>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                  <Typography variant="subtitle1" color="gray">
                    Nhân viên chăm sóc:{' '}
                    {row.manage_by == 0 || row.manage_by == undefined
                      ? 'Không có'
                      : getUsernameById(row.manage_by)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Người tạo: {getUsernameById(row.created_by)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Thời gian tạo: {formatDateTime(row.created)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Giờ làm mới: {row.up_schedule_display}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Người sửa: {getUsernameById(row.updated_by)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Thời gian sửa: {formatDateTime(row.updated)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Lượt xem: {row.total_views}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Người duyệt: {getUsernameById(row.processed_by)}
                  </Typography>

                  <Typography variant="subtitle1" color="gray">
                    Thời gian duyệt: {formatDateTime(row.processed_at)}
                  </Typography>
                </Collapse>
              </Stack>
            </Stack>
            <Button color="primary" type="submit" onClick={handleExpandClick}>
              {expanded ? 'Thu gọn' : 'Xem thêm  '}
            </Button>
          </>
        );
      }
    },
    {
      id: 'function',
      minWidth: 150,
      render: (row, index) => {
        const { id } = row;
        return (
          <Stack direction="row" spacing={2} alignItems="center">
            <CustomButton
              content="Duyệt tin"
              sx={{ background: '#0096FF' }}
              onClick={() => {
                router.push(
                  {
                    pathname: '/classifieds/review',
                    hash: stringify({ id })
                  },
                  null,
                  { shallow: true }
                );
              }}
            />

            <CustomButton
              content={
                <Link href={`${MUABAN_URL}/dang-tin#id=${id}`}>
                  <a target="_blank">Sửa tin</a>
                </Link>
              }
              sx={{ background: '#47B5FF' }}
            />

            <SimpleButtonGroup
              buttonGroup={buttonGroup(row, clickShowPostTime, onUpdateService)}
            />
          </Stack>
        );
      }
    }
  ];

  const onPageChange = page => {
    const offset = (page - 1) * defaultLimit;
    const values = getValues();
    setValue('offset', offset);

    fetchClassifieds(values, offset, defaultLimit);
  };

  const onSubmit = e => {
    e.preventDefault();
    if (!rangeDate.error) {
      handleSubmit(onGetClassifieds)();
    }
  };

  const onGetClassifieds = values => {
    fetchClassifieds(values, 0, defaultLimit);
  };

  const fetchClassifieds = (params, offset, limit) => {
    if (!isClassifiedWaitForReview) {
      params.offset = offset;
      params.limit = limit;

      router.push(
        { pathname: '/classifieds', hash: stringify(params) },
        undefined,
        { shallow: true }
      );

      dispatch(classifiedAction.getClassifieds.request(params));
      localStorage.setItem(FilterKeys.Classifieds, JSON.stringify(params));
    } else {
      dispatch(
        classifiedAction.getClassifiedsWaitForReview.request({
          offset: offset ?? 0
        })
      );
    }
  };

  const onClickAdvancedFilter = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenAdvancedFilter(true);
  };

  const onClickCloseAdvancedFilter = () => {
    reset(oldFilter);
    setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOpenAdvancedFilter(false);
  };

  const resetAdvancedFilter = () => {
    setRangeDate(defaultRangeDate);
    reset({ ...defaultValues });
  };

  const applyAdvancedFilter = () => {
    const values = getValues();
    onGetClassifieds(values);
    setOpenAdvancedFilter(false);
  };

  const tableItems = isClassifiedWaitForReview
    ? getClassifiedsWaitForReview
    : getClassifieds;

  const renderAdvancedFilter = () => (
    <>
      <Stack
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems="center"
        justifyContent="center"
        marginTop={1}
      >
        <SelectFilter
          label="Loại ngày"
          value={watch('date_type')}
          onChange={v => setValue('date_type', v)}
          dataSource={dateTypes}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        {rangeDate !== undefined && (
          <DateFilterForm
            width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction="column"
            size={defaultSize}
            value={rangeDate}
            onChange={setRangeDate}
          />
        )}

        <SelectFilter
          label="Website"
          value={watch('source_id')}
          onChange={v => setValue('source_id', v)}
          dataSource={classified_source}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <SelectFilter
          label="Trạng thái"
          value={watch('process_state')}
          onChange={v => setValue('process_state', v)}
          dataSource={process_state_type}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <SelectFilter
          label="Trạng thái tin"
          value={watch('status_id')}
          onChange={v => setValue('status_id', v)}
          dataSource={status_type}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <SelectFilter
          label="Loại dịch vụ"
          value={watch('service_id')}
          onChange={v => setValue('service_id', v)}
          dataSource={[{ id: '0', name: 'Tất cả' }, ...serviceItems]}
          attribute={{ value: 'id', label: 'name' }}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <Autocomplete
          id="city_id"
          name="city_id"
          options={[...defaultCity, ...cityItems]}
          defaultValue={{
            id: 0,
            code: 0,
            code_url: '',
            name: 'Tất cả'
          }}
          renderInput={params => (
            <TextField {...params} label="Tỉnh thành" variant="outlined" />
          )}
          getOptionLabel={option => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          style={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
          onChange={(_event, newCity) => {
            if (newCity) {
              setValue('city_id', newCity.id);
            }
          }}
        />

        <SelectFilter
          label="Chuyên mục cấp 1"
          value={watch('category_id')}
          onChange={v => setValue('category_id', v)}
          dataSource={[{ id: '0', name: 'Tất cả' }, ...categories_1]}
          attribute={{ value: 'id', label: 'name' }}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <SelectFilter
          label="Loại nhân viên"
          value={watch('keyword_type_staff')}
          onChange={v => setValue('keyword_type_staff', v)}
          dataSource={keywordTypesStaff}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <Autocomplete
          id="keyword_staff_id"
          name="keyword_staff"
          options={[...defaultCompact, ...compactCpanels]}
          defaultValue={{ id: 0, user_name: 'Tất cả' }}
          renderInput={params => (
            <TextField {...params} label="Nhân viên" variant="outlined" />
          )}
          getOptionLabel={option => option.user_name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          style={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
          onChange={(_event, newCompactCpanels) => {
            if (newCompactCpanels) {
              setValue('keyword_staff', newCompactCpanels.id);
            }
          }}
        />
      </Stack>
    </>
  );

  const renderClassifiedManagementFilter = () => (
    <>
      <Stack mb={1}>
        <Dialog
          open={openAdvancedFilter}
          onClose={onClickCloseAdvancedFilter}
          fullWidth={isMobile ? false : true}
          fullScreen={isMobile ? true : false}
          scroll="body"
        >
          <Stack p="0 16px 0 16px">
            <DialogTitle sx={{ padding: '8px 16px' }}>
              <Stack
                spacing={2}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                {isMobile ? (
                  <ArrowBackIosIcon
                    onClick={onClickCloseAdvancedFilter}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : (
                  <div></div>
                )}

                <Typography
                  variant="h6"
                  sx={{ padding: '6px 8px' }}
                  fontWeight="bold"
                >
                  Bộ lọc
                </Typography>

                <Typography
                  component="span"
                  onClick={resetAdvancedFilter}
                  variant="subtitle1"
                  fontSize="16px"
                  sx={{
                    color: '#ff641e',
                    cursor: 'pointer'
                  }}
                >
                  Xóa bộ lọc
                </Typography>
              </Stack>
            </DialogTitle>

            <DialogContent sx={{ maxHeight: 450 }}>
              {renderAdvancedFilter()}
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center' }}>
              <CustomButton
                content="Áp dụng"
                width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
                onClick={applyAdvancedFilter}
                sx={{ borderRadius: '24px' }}
              />
            </DialogActions>
          </Stack>
        </Dialog>
        <form onSubmit={onSubmit}>
          <>
            <EachRowFilterWrapper isMobile={isMobile}>
              {!isMobile ? (
                <CustomButton
                  content="Lọc"
                  theme="buttonFilterSm"
                  onClick={onClickAdvancedFilter}
                  sx={{
                    background: 'white',
                    color: 'black',
                    border: '1px solid rgba(0, 0, 0, 0.23)',
                    width: '70px',
                    height: '37px',
                    ':hover': {
                      background: 'white',
                      color: 'black'
                    }
                  }}
                />
              ) : (
                ''
              )}

              <SelectFilter
                label="Loại từ khóa"
                value={watch('keyword_type')}
                onChange={v => setValue('keyword_type', v)}
                dataSource={keywordTypes}
                sx={defaultSx}
                size={defaultSize}
              />

              <FormControl sx={defaultSx}>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Số ĐT, Mã tin"
                      variant="outlined"
                      sx={defaultSx}
                      size={defaultSize}
                    />
                  )}
                />
              </FormControl>

              <ButtonFilterWrapper>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />

                {isMobile ? (
                  <CustomButton
                    content="Lọc"
                    theme="buttonFilterSm"
                    onClick={onClickAdvancedFilter}
                    sx={{
                      background: 'white',
                      color: '#ff641e',
                      border: '1px solid #ff641e',
                      width: '70px',
                      height: '37px',
                      ':hover': {
                        background: 'white',
                        color: '#ff641e'
                      }
                    }}
                  />
                ) : (
                  ''
                )}
              </ButtonFilterWrapper>
            </EachRowFilterWrapper>
          </>
        </form>
      </Stack>
    </>
  );

  const renderWaitForReviewFilter = () => (
    <Typography
      sx={{
        fontWeight: '600',
        fontSize: 14,
        marginTop: '8px'
      }}
    >
      Tổng kết quả: {formatOnlyNumber(getClassifieds.total)}
    </Typography>
  );

  const getLoading = () => getClassifiedLoading;

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={isClassifiedWaitForReview ? BC_WaitForReview_data : BC_data}
        />
      }
    >
      {isClassifiedWaitForReview
        ? renderWaitForReviewFilter()
        : renderClassifiedManagementFilter()}

      <BackdropLoading loading={getLoading()} />

      {!isMobile ? (
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={tableItems.items || []}
            page={tableItems.page}
            count={tableItems.pageCount}
            onPageChange={onPageChange}
            total={getClassifieds.total}
          />
        </Box>
      ) : (
        <RenderCardMobile
          values={tableItems.items || []}
          titles={titles}
          page={tableItems.page}
          count={tableItems.pageCount}
          onPageChange={onPageChange}
        />
      )}

      <PostTimeDialog
        open={openPostTimeDialog}
        classified={classified}
        onClose={onClosePostTime}
        onConfirmChangePostTime={onConfirmChangePostTime}
      />
    </Page>
  );
};
export default Classified;
