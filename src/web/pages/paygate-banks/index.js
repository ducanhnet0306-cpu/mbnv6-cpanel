import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  CdrRole,
  ComboBox,
  Confirmation,
  CustomButton,
  DateFilterForm,
  Modal,
  SelectFilter,
  SimpleButtonGroup,
  SimpleTable
} from 'components/common';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { depositAction, paygateBankAction } from 'redux/actions';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  MSG_TYPES,
  dateOnlyFormat,
  formatDateTime,
  formatOnlyNumber
} from 'utils';

import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import CloseIcon from '@mui/icons-material/Close';
import RequestCaptcha from 'components/paygate-banks/captcha';
import LinkCustom from 'components/common/link-custom';
import DetailTrans from 'components/paygate-banks/detail-trans';
import { device } from 'styles/break-points';

const defaultLimit = 100;
const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };
const defaultSxKeyWord = { width: 515, background: 'white' };
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const websites = [
  { label: 'Tất cả', value: 0 },
  { label: 'Muaban', value: 1 },
  { label: 'Mogi', value: 2 }
];

const keywordTypes = [
  {
    value: 0,
    label: 'Mã ngân hàng'
  },
  {
    value: 1,
    label: 'Điện thoại'
  },
  {
    value: 2,
    label: 'Mã hóa đơn'
  },
  {
    value: 3,
    label: 'Mã giao dịch'
  }
];

const dateTypes = [
  {
    value: 0,
    label: 'Ngày cập nhật'
  },
  {
    value: 1,
    label: 'Ngày giao dịch'
  }
];

const statusApproved = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Đã duyệt'
  },
  {
    value: 2,
    label: 'Chưa duyệt'
  }
];

const statusPaid = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Đã nạp'
  },
  {
    value: 2,
    label: 'Chưa nạp'
  }
];

const statusDisplay = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Hiển thị'
  },
  {
    value: 2,
    label: 'Đã xóa'
  }
];

const defaultValues = {
  site_id: websites[0].value,
  paygate_id: 0,
  status_approved: 0,
  status_display: 0,
  status_paid: 0,
  keyword: '',
  keyword_type: keywordTypes[0].value,
  date_type: dateTypes[0].value,
  manage_data: { type: 0, ext_user_id: NaN, ext_group_id: NaN },
  start_date: formatDateTime(tenDaysAgo, dateOnlyFormat),
  end_date: formatDateTime(Date.now(), dateOnlyFormat),
  offset: 0,
  limit: defaultLimit,
  key_date: 1
};

export default function PaygateBanks() {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const router = useRouter();
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const { getPaygates } = useSelector(x => x.deposit);
  const {
    total,
    filterPaygateBanks,
    refresh,
    deletePaygateBank,
    updateApproved: { loading: isUpdateApproved, message: messageApproved }
  } = useSelector(x => x.paygateBanks);
  const { result } = filterPaygateBanks;
  const [openCaptcha, setOpenCaptcha] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [idDelete, setIdDelete] = useState();
  const [openDetail, setOpenDetail] = useState();
  const [detailById, setDetailById] = useState(0);

  const { control, reset, getValues, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    return () => dispatch(paygateBankAction.clearMessage());
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    const source_id = 6;
    dispatch(depositAction.getPaygates.request({ source_id }));
  }, []);

  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = deletePaygateBank;
    if (!loading && type === 'success') {
      toast.success(content);
    }
    setOpenConfirmDelete(false);
    if (refresh) {
      dispatch(paygateBankAction.filterPaygateBank.request(getValues()));
    }
  }, [deletePaygateBank.message, refresh]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PaygateBanks)
    );

    const data = getValues();
    const paramsData = {
      ...data,
      manage_id: data.manage_data?.ext_user_id,
      manage_group_id: data.manage_data?.ext_group_id
    };

    if (dataFilter) {
      reset({ ...dataFilter });
      handleFilterData(dataFilter);
      setRangeDate({
        ...defaultRangeDate,
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
    } else {
      setRangeDate(defaultRangeDate);
      handleFilterData(paramsData);
    }
  }, []);

  // Update is_approved
  useEffect(() => {
    if (messageApproved?.content) {
      const { type, content } = messageApproved;
      const onClose = () =>
        dispatch(paygateBankAction.cleanMessageUpdateApproved());
      toast(content, { type, onClose });
      if (messageApproved.type === MSG_TYPES.SUCCESS) {
        const dataFilter = JSON.parse(
          localStorage.getItem(FilterKeys.PaygateBanks)
        );
        setRangeDate({
          ...defaultRangeDate,
          keyDate: dataFilter.key_date,
          beginDate: dataFilter.start_date,
          endDate: dataFilter.end_date
        });
        handleFilterData(dataFilter);
      }
    }
  }, [messageApproved]);

  function handlePageChange() {
    const data = getValues();
    return v => handleFilterData({ ...data, offset: (v - 1) * defaultLimit });
  }

  const handleFilterData = data => {
    setValue('offset', data.offset);
    let params = {
      ...data,
      keyword: getValues('keyword'),
      manage_group_id: data.manage_data?.ext_group_id,
      manage_id: data.manage_data?.ext_user_id
    };

    dispatch(paygateBankAction.filterPaygateBank.request(params));
    dispatch(paygateBankAction.getTotalPaygateBank.request(params));

    localStorage.setItem(FilterKeys.PaygateBanks, JSON.stringify(params));
    router.push('#' + stringify(params), undefined, { shallow: true });
  };

  const handleDeletePaygateBank = id => {
    setOpenConfirmDelete(true);
    setIdDelete(id);
  };

  const onOpenCaptcha = () => {
    setOpenCaptcha(true);
  };

  const onCloseCaptcha = () => {
    setOpenCaptcha(false);
  };

  // update is_approved
  const handleApproved = id => {
    dispatch(paygateBankAction.updateApproved.request({ id }));
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PaygateBanks)
    );
    handleFilterData(dataFilter);
  };

  const onConfirmDelete = () => {
    const param = { id: idDelete };
    dispatch(paygateBankAction.deletePaygateBank.request(param));
  };
  const onCancelDelete = () => {
    setOpenConfirmDelete(false);
  };

  const PhoneView = ({ phone }) => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PaygateBanks)
    );
    const params = {
      ...dataFilter,
      phone
    };

    const ref = '/trans#' + stringify(params);
    return <LinkCustom url={ref} name={phone} />;
  };

  // modal detail by tran_id

  const handelOpenTrans = id => {
    setOpenDetail(true);
    setDetailById(id);
  };
  const openCloseDetail = () => {
    setOpenDetail(false);
  };

  const buttonGroup = row => {
    const { id, is_approved, is_deleted, is_paid } = row;
    const button = [];

    if (!is_deleted && !is_paid) {
      button.push({
        nameButton: 'Xóa',
        onClick: () => handleDeletePaygateBank(id)
      });
    }
    if (!is_approved) {
      button.unshift({
        nameButton: 'Chi tiết',
        onClick: () => router.push(router.pathname + '/edit#id=' + id)
      });
    }
    return button;
  };

  const columns = [
    {
      id: 'index',
      type: 'index',
      label: 'STT',
      width: 5,
      align: 'center'
    },
    {
      id: 'phone',
      label: 'Số điện thoại',
      width: 110,
      render: row => {
        return <>{row?.phone && <PhoneView phone={row.phone} />}</>;
      }
    },
    {
      id: 'paygate_name',
      label: 'Ngân hàng',
      minWidth: 120,
      render: row => {
        const { paygate_id } = row;
        const { paygates } = getPaygates;
        const paygate = paygates.find(item => item.id === paygate_id);
        return paygate?.name;
      }
    },
    {
      id: 'code',
      label: 'Mã ngân hàng',
      width: 185
    },
    {
      id: 'bank_date',
      label: 'Ngày ngân hàng',
      width: 150,
      render: row => {
        const { bank_date } = row;
        return formatDateTime(bank_date);
      }
    },
    {
      id: 'amount',
      label: 'Số tiền',
      width: 100,
      align: 'right',
      render: row => {
        const { amount } = row;
        return formatOnlyNumber(amount);
      }
    },
    {
      id: 'invoice_code',
      label: 'Mã hóa đơn',
      width: 120
    },
    {
      id: 'tran_id',
      label: 'Mã giao dịch',
      width: 120,
      align: 'center',
      render: row => {
        const { tran_id } = row;
        return (
          <>
            {tran_id && (
              <Button
                disableElevation
                disableRipple
                sx={{
                  backgroundColor: 'transparent',
                  '&:hover': {
                    backgroundColor: 'transparent'
                  }
                }}
                focusRipple
                onClick={() => handelOpenTrans(tran_id)}
              >
                {tran_id}
              </Button>
            )}
          </>
        );
      }
    },
    {
      id: 'content',
      label: 'Diễn giải',
      minWidth: 170,
      render: row => {
        const { content } = row;
        return (
          <Typography
            sx={{ wordWrap: 'break-word', maxWidth: 450, fontSize: 12 }}
          >
            {content}
          </Typography>
        );
      }
    },
    {
      id: 'created_display',
      label: 'Ngày tạo',
      minWidth: 150,
      align: 'center'
    },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      align: 'right',
      render: row => {
        const { is_paid, id, is_deleted, is_approved } = row;
        return (
          <Stack spacing={2} direction="row" justifyContent="flex-end">
            {!is_approved ? (
              <CustomButton
                content="Duyệt"
                onClick={() => handleApproved(id)}
              />
            ) : (
              <CustomButton
                content="Chi tiết"
                onClick={() => router.push(router.pathname + '/edit#id=' + id)}
              />
            )}
            {(!is_approved || (!is_deleted && !is_paid)) && (
              <SimpleButtonGroup buttonGroup={buttonGroup(row)} />
            )}
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <Head>
        <title>Danh sách ngân hàng</title>
      </Head>

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Cập nhật ngân hàng' }]} />
        }
      >
        <Box fullWidth>
          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={{ xs: 1, sm: 2, md: 2 }}
          >
            <SelectFilter
              label="Website"
              value={watch('site_id')}
              onChange={v => setValue('site_id', v || 0)}
              dataSource={websites}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <ComboBox
              label="Ngân hàng"
              options={getPaygates.paygates}
              labelAttribute="name"
              valueAttribute="id"
              size={defaultSize}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              value={watch('paygate_id')}
              onChange={v => {
                setValue('paygate_id', v || 0);
              }}
            />
            <FormControl>
              <CdrRole
                value={watch('manage_data')}
                onChange={v => setValue('manage_data', v)}
                size={defaultSize}
                direction={!isMobile ? 'row' : 'column'}
                managerSx={!isMobile ? defaultSxFilter : defaultSx}
                managerTypeSx={!isMobile ? defaultSxFilter : defaultSx}
                managerGroupSx={!isMobile ? defaultSxFilter : defaultSx}
                spacing={2}
              />
            </FormControl>
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={{ xs: 1, sm: 2, md: 2 }}
          >
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => setValue('keyword_type', v || 0)}
              dataSource={keywordTypes}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <FormControl sx={!isMobile ? defaultSxKeyWord : defaultSx}>
              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size={defaultSize}
                    label="Từ khóa"
                    id="keyword"
                  />
                )}
              />
            </FormControl>
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={{ xs: 1, sm: 2, md: 2 }}
          >
            <SelectFilter
              label="Trạng thái duyệt"
              value={watch('status_approved')}
              onChange={v => setValue('status_approved', v || 0)}
              dataSource={statusApproved}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <SelectFilter
              label="Trạng thái nạp"
              value={watch('status_paid')}
              onChange={v => setValue('status_paid', v || 0)}
              dataSource={statusPaid}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <SelectFilter
              label="Trạng thái xóa"
              value={watch('status_display')}
              onChange={v => setValue('status_display', v || 0)}
              dataSource={statusDisplay}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={{ xs: 1, sm: 2, md: 2 }}
          >
            <SelectFilter
              label="Loại ngày"
              value={watch('date_type')}
              onChange={v => setValue('date_type', v || 0)}
              dataSource={dateTypes}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />
            <FormControl>
              <DateFilterForm
                spacing={{ xs: 1, sm: 2, md: 2 }}
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                width={250}
                size={defaultSize}
                value={rangeDate}
                onChange={setRangeDate}
              />
            </FormControl>
          </Stack>

          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
            mb={{ xs: 1, sm: 2, md: 2 }}
          >
            <CustomButton
              sx={{ minWidth: 100 }}
              onClick={() => handleFilterData(getValues())}
              theme="buttonSearchSm"
              content="Tìm kiếm"
            />
            <CustomButton
              content="Đăng nhập ngân hàng"
              onClick={onOpenCaptcha}
            />
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={result?.items}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            onPageChange={handlePageChange()}
            total={total}
          />
        </Box>
      </Page>

      {openCaptcha && (
        <>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openCaptcha}
            onClose={onCloseCaptcha}
            sx={{
              '& .MuiDialog-container': {
                '& .MuiPaper-root': {
                  width: '100%',
                  maxWidth: !isMobile ? '475px' : '100%'
                }
              }
            }}
          >
            <Stack>
              <DialogTitle>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {isMobile ? (
                    <ArrowBackIosIcon
                      onClick={onCloseCaptcha}
                      sx={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div></div>
                  )}

                  <Typography variant="h6" fontWeight="bold">
                    Yêu cầu ngân hàng
                  </Typography>

                  <CloseIcon
                    onClick={onCloseCaptcha}
                    sx={{ cursor: 'pointer' }}
                  />
                </Stack>
              </DialogTitle>

              <DialogContent sx={{ maxHeight: 400 }}>
                <RequestCaptcha onClose={onCloseCaptcha} />
              </DialogContent>
            </Stack>
          </Dialog>
        </>
      )}

      {openConfirmDelete && (
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      )}

      {openDetail && (
        <Modal
          isVisible={openDetail}
          isShowButtonClose={true}
          renderHeader={() => (
            <BreadCrumb
              options={[
                { label: 'Cập nhật ngân hàng' },
                { label: 'Chi tiết mã giao dịch' }
              ]}
            />
          )}
          onClose={openCloseDetail}
          cssBody={`
              ${device.down.sm`
                max-width: px;
              `}
              max-width: 750px;
            `}
          renderContent={() => (
            <DetailTrans isOpen={openDetail} id={detailById} />
          )}
        />
      )}
    </>
  );
}
