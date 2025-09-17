import { useEffect, useMemo, useState } from 'react';
import { Stack, Typography, TextField, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation,
  ComboBox,
  Textarea
} from 'components/common';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { Controller, useForm, useFormState } from 'react-hook-form';
import { V2Page } from 'components/v2/layout';
import { processStatuses, processStatusesUpdate } from '..';
import { taxInvoicesServices } from 'services';
import {
  CellTypes,
  defaultDateFormat,
  formatDateTime,
  formatMoneyExactlyComma,
  MSG_TYPES,
  onlyNumeric
} from 'utils';
import { AddTransaction, SendMailModal } from './modal';
import { useRouter } from 'next/router';

const BC = [
  { label: 'Yêu cầu xuất VAT', uri: '/vat-invoice-request' },
  { label: 'Chi tiết thông tin xuất hoá đơn' }
];

const defaultLimit = 20;
const defaultSx = { background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', background: 'white' };

const defaultValues = {
  user_id: '',
  phone: '',
  tax_code: '',
  company: '',
  address: '',
  buyer: '',
  cccd: '',
  email: '',
  business_registration: '',
  invoice_purpose: '',
  tax_rate_display: '',
  tax_amount: ''
};

const InfoAccount = [
  {
    label: 'Mã tài khoản',
    field: 'user_id',
    is_disable: true
  },
  {
    label: 'Số điện thoại',
    field: 'phone',
    is_disable: true
  }
];

const InfoTaxInvoice = [
  {
    label: 'Mã số thuế',
    field: 'tax_code',
    is_disable: false,
    required: true,
    max_length: 20
  },
  {
    label: 'Tên công ty',
    field: 'company',
    is_disable: false,
    required: false
  },
  {
    label: 'Địa chỉ công ty',
    field: 'address',
    is_disable: false,
    required: false
  },
  {
    label: 'Tên người mua hàng',
    field: 'buyer',
    is_disable: false,
    required: false,
    width: '50%'
  },
  {
    label: 'CCCD',
    field: 'cccd',
    is_disable: false,
    required: false,
    width: '50%',
    type: 'number',
    max_length: 12
  },
  {
    label: 'Email nhận hóa đơn',
    field: 'email',
    is_disable: false,
    required: false,
    width: '50%'
  },
  {
    label: 'Mã số ĐVQHNS',
    field: 'business_registration',
    is_disable: false,
    required: false,
    width: '50%'
  },

  {
    label: 'Nội dung xuất hóa đơn',
    field: 'invoice_purpose',
    is_disable: false,
    required: false,
    type: 'textarea'
  },
  {
    label: 'Thuế xuất',
    field: 'tax_rate_display',
    is_disable: true,
    required: true,
    width: '50%',
    isPercent: true
  },
  {
    label: 'Số tiền thuế',
    field: 'tax_amount',
    is_disable: false,
    required: true,
    width: '50%',
    type: 'number',
    isMoney: true
  }
];

const InfoInvoice = [
  {
    label: 'Mã hóa đơn',
    field: 'issued_no',
    is_disable: true
  },
  {
    label: 'Mã tra cứu phát hành hóa đơn',
    field: 'issued_code',
    is_disable: true
  },
  {
    label: 'Thời gian phát hành',
    field: 'issue_at_display',
    is_disable: true
  },
  {
    label: 'Hình thức thanh toán',
    field: 'payment_method_display',
    is_disable: true
  }
];

export const columnDefault = [
  { label: 'Mã giao dịch', id: 'code', minWidth: 50 },
  {
    label: 'Ngày phát sinh',
    id: 'tran_date',
    align: 'left',
    minWidth: 80,
    render: row => (
      <div>{formatDateTime(row?.tran_date, defaultDateFormat)}</div>
    )
  },
  {
    label: 'Số tiền',
    id: 'amount',
    align: 'left',
    minWidth: 80,
    type: CellTypes.Money
  },
  {
    label: 'Hình thức thanh toán',
    id: 'bank_code',
    align: 'left',
    minWidth: 80
  }
];

const MigrateWardMapping = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState({});

  const [processStatusUpdate, setProcessStatusUpdate] = useState(null);
  const [confirmDeleTransaction, setConfirmDeleTransaction] = useState(false);
  const [transactionDelete, setTransactionDelete] = useState(null);
  const [idInvoice, setIdInvoice] = useState(0);

  const [isOpenAddTransaction, setIsOpenAddTransaction] = useState(false);
  const [isLoadTransaction, setIsLoadTransaction] = useState(false);
  const [listInvoiceDetail, setListInvoiceDetail] = useState([]);

  const [isOpenSendMail, setIsOpenSendMail] = useState(false);

  const {
    setValue,
    getValues,
    watch,
    reset,
    control,
    handleSubmit,
    trigger,
    formState: { isDirty }
  } = useForm({
    mode: 'onSubmit',
    defaultValues
  });

  const { id } = parse(location.hash);
  const { self } = useSelector(state => state.user);

  /**
   * Hóa đơn đã phát hành
   */
  const hadExport = useMemo(
    () => detail?.invoice_info?.status === processStatuses[3].value || false,
    [detail]
  );

  // Admin, Operator, Wallet
  const allowView = useMemo(() => self?.is_operator || self?.is_wallet, [self]);

  // Wallet
  const allowHandle = useMemo(() => self?.is_wallet, [self]);

  useEffect(() => {
    if (self?.id && !allowView) {
      messageNotification();
      router.push(
        {
          pathname: '/vat-invoice-request'
        },
        undefined,
        {
          shallow: true
        }
      );
    }
  }, [self]);

  useEffect(() => {
    if (self?.id && allowView) {
      if (id != idInvoice) {
        setIdInvoice(id);
        getDetailInvoice(id);
      }
    }
  }, [self, allowView, id, idInvoice]);

  useEffect(() => {
    if (Object.keys(detail)?.length > 0) {
      const detailTemp = { ...detail };
      delete detailTemp?.invoice_request_info;
      delete detailTemp?.trans;
      delete detailTemp?.invoice_info;
      const params = {
        ...detailTemp,
        ...detail.invoice_request_info,
        ...detail.invoice_info
      };

      reset({ ...params });
      setProcessStatusUpdate(null);
    }
  }, [detail]);

  const getStatusInfoInvoice = useMemo(() => {
    return (
      processStatuses.find(i => i.value == detail?.status)?.label ||
      'Chưa xác định'
    );
  }, [detail]);

  /**
   *
   * @param {*} id
   * Lấy thông tin chi tiết hóa đơn VAT
   */
  const getDetailInvoice = async id => {
    const resp = await taxInvoicesServices.getDetailInvoice({
      id
    });
    if (resp.success) {
      setDetail(resp.response);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
  };

  const onSubmit = async values => {
    if (!allowHandle) {
      messageNotification();
      return;
    }

    if (hadExport) {
      return;
    }

    if (!processStatusUpdate) {
      toast('Bạn chưa chọn trạng thái', { type: MSG_TYPES.ERROR });
      return;
    }

    let params = {
      is_tax_infor: false,
      is_trans: false,
      status: processStatusUpdate
    };

    if (isDirty) {
      params = {
        ...params,
        is_tax_infor: true,
        tax_infor: {
          tax_code: values.tax_code,
          company: values.company,
          address: values.address,
          email: values.email,
          business_registration: values.business_registration,
          buyer: values.buyer,
          cccd: values.cccd,
          invoice_purpose: values.invoice_purpose,
          tax_amount: values.tax_amount
        }
      };
    }

    const resp = await taxInvoicesServices.updateDetailInvoice(params);
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
      await getDetailInvoice(idInvoice);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
  };

  // delete Transaction
  const onDeleteTransaction = item => {
    setTransactionDelete(item);
    setConfirmDeleTransaction(true);
  };

  const onConfirmDeleteTransaction = async () => {
    setLoading(true);
    const resp = await taxInvoicesServices.deleteTransaction({
      tax_id: detail.id,
      id: transactionDelete.id
    });
    if (resp.success) {
      await getDetailInvoice(idInvoice);
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setConfirmDeleTransaction(false);
    setTransactionDelete(null);
    setLoading(false);
  };

  const onCancelDeleteTransaction = () => {
    setTransactionDelete(null);
    setConfirmDeleTransaction(false);
  };

  const onChangeInput = (e, item) => {
    e.preventDefault();
    const value = e.target.value;
    if (item?.type === 'number') {
      const cleanValue = value.trim().replace(/\,/g, '');
      if (cleanValue === '' || onlyNumeric.test(cleanValue)) {
        setValue(item.field, cleanValue);
      }
    } else {
      setValue(item.field, value);
    }
  };

  const onOpenAddTransaction = async () => {
    setIsLoadTransaction(true);
    const transactions = detail?.trans || [];
    const params = {
      exculde_ids: transactions.map(i => id),
      account_id: detail.user_id,
      tran_type_id: detail?.tran_type_id,
      request_date: detail?.request_date,
      tran_date: transactions[0].tran_date
    };

    const resp = await taxInvoicesServices.getListInvoiceDetail(params);

    if (resp.success) {
      setListInvoiceDetail(resp.response);
      setIsOpenAddTransaction(true);
    } else {
      setListInvoiceDetail([]);
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }

    setIsOpenAddTransaction(true);
    setIsLoadTransaction(false);
  };

  // Thêm Giao dịch thành công
  const addTransactionSuccess = async () => {
    await getDetailInvoice(idInvoice);
    setIsOpenAddTransaction(false);
  };

  const messageNotification = () => {
    toast('Bạn không có quyền thực hiện thao tác này!', {
      type: MSG_TYPES.ERROR
    });
    return;
  };

  const getNextInvoice = async () => {
    setLoading(true);
    const resp = await taxInvoicesServices.getNextInvoiceDetail();
    if (resp.success) {
      setDetail(resp.response);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }

    router.push(
      {
        pathname: '/vat-invoice-request/detail',
        hash: stringify({ id: 2222 })
      },
      undefined,
      {
        shallow: true
      }
    );
    setIdInvoice(2222);
    setLoading(false);
  };

  const RenderInfo = ({ title, inputs, isExport = false, id }) => {
    return (
      <Box key={id} fullWidth align="left" cssBox="padding: 24px;">
        <Stack gap={2}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction="row" gap={1}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {title}
              </Typography>

              {isExport && (
                <Typography
                  sx={{
                    backgroundColor: '#ECF6FE',
                    color: '#0B74E5',
                    padding: '4px 8px',
                    borderRadius: '16px'
                  }}
                  align="center"
                >
                  {getStatusInfoInvoice}
                </Typography>
              )}
            </Stack>
            {isExport && (
              <CustomButton
                content="Gửi email"
                size="small"
                onClick={() => setIsOpenSendMail(true)}
                disabled={!hadExport}
                sx={{
                  backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  color: '#212325',
                  fontWeight: '700',
                  fontSize: '15px',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    boxShadow: 'none'
                  },
                  '&.Mui-disabled': {
                    opacity: 0.9,
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    cursor: 'not-allowed'
                  }
                }}
              />
            )}
          </Stack>

          <Stack gap={2} direction="row" flexWrap="wrap" width="100%">
            {inputs.map((item, index) => (
              <Stack
                key={index}
                direction="column"
                gap="4px"
                width={item?.width ? `calc(${item?.width} - 8px)` : `100%`}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold' }}
                >
                  {item.label}{' '}
                  {item?.required && (
                    <span style={{ color: 'red' }} variant="body1">
                      *
                    </span>
                  )}
                </Typography>
                {item?.type === 'textarea' ? (
                  <Controller
                    name={item.field}
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        label=""
                        variant="outlined"
                        width={'100%'}
                        sx={{ background: 'white' }}
                        onBlur={() => {}}
                      />
                    )}
                  />
                ) : (
                  <Controller
                    name={item.field}
                    rules={{
                      required: item?.required
                        ? `${item.label} là bắt buộc`
                        : false,
                      maxLength: item?.max_length
                        ? {
                            value: item.max_length,
                            message: `${item.label} không được vượt quá ${item.max_length} ký tự`
                          }
                        : undefined,
                      pattern:
                        item.field === 'cccd'
                          ? {
                              value: /^\d{9}$|^\d{12}$/,
                              message: 'CCCD không hợp lệ'
                            }
                          : item?.field === 'email'
                          ? {
                              value:
                                /^([a-zA-Z0-9_\-\.]+)@([a-zA-Z0-9_\-\.]+)\.([a-zA-Z]{2,5})$/,
                              message: 'Địa chỉ email không hợp lệ'
                            }
                          : undefined,
                      shouldUnregister: false
                    }}
                    control={control}
                    render={({ field, fieldState: { error }, invalid }) => (
                      <TextField
                        {...field}
                        disabled={item?.is_disable || false}
                        InputProps={{
                          readOnly: item?.is_disable || false
                        }}
                        inputProps={{
                          maxLength: item?.max_length || undefined
                        }}
                        onChange={e => {
                          onChangeInput(e, item);
                        }}
                        aria-invalid={item?.required ? !!error : false}
                        value={(() => {
                          if (item?.isMoney) {
                            return formatMoneyExactlyComma(field.value);
                          }
                          if (item?.isPercent) {
                            return `${field.value}%`;
                          }
                          return field.value || '';
                        })()}
                        error={!!error}
                        helperText={error?.message}
                        label=""
                        size="small"
                        autoComplete="off"
                        sx={{
                          '& .MuiInputBase-root': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent',

                            '&.Mui-error': {
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#d32f2f',
                                borderWidth: '2px'
                              }
                            }
                          },
                          '& .MuiInputBase-input': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent'
                          },

                          '& .MuiInputBase-root.Mui-error.Mui-focused': {
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d32f2f'
                            }
                          }
                        }}
                      />
                    )}
                  />
                )}
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Box>
    );
  };

  const columnsTransaction = [
    ...columnDefault,
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: (item, index) => {
        return (
          <IconButton
            aria-label="delete"
            onClick={() => allowHandle && onDeleteTransaction(item)}
            disabled={
              hadExport ||
              !allowHandle ||
              (detail?.trans?.length === 1 && index == 0)
            }
          >
            <DeleteIcon />
          </IconButton>
        );
      }
    }
  ];

  const renderTransactionInfo = () => {
    return (
      <Box fullWidth align="left">
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Thông tin giao dịch
          </Typography>
          <Button
            variant="text"
            startIcon={<AddIcon />}
            onClick={() => detail?.trans?.length > 0 && onOpenAddTransaction()}
            disabled={hadExport || isLoadTransaction || !allowHandle}
          >
            Thêm giao dịch
          </Button>
        </Stack>

        {detail?.trans?.length > 0 && (
          <Stack sx={{ maxHeight: '300px', overflow: 'auto' }}>
            <SimpleTable
              columns={columnsTransaction}
              rows={detail?.trans}
              page={0}
              count={3}
              total={30}
            />
          </Stack>
        )}
      </Box>
    );
  };

  return (
    <V2Page title={BC[1].label}>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {/* {migrateWardById && ( */}
        <form onSubmit={handleSubmit(onSubmit)} id="form-update">
          <Stack gap="6px" width={isMobile ? '100%' : '674px'}>
            <RenderInfo
              title="Thông tin tài khoản"
              inputs={InfoAccount}
              id="info-user"
            />
            <RenderInfo
              title="Thông tin yêu cầu xuất hóa đơn"
              inputs={InfoTaxInvoice}
              key="info-vat"
            />
            {renderTransactionInfo()}
            <RenderInfo
              title="Thông tin hóa đơn"
              inputs={InfoInvoice}
              isExport={true}
              key="info-invoice"
            />
          </Stack>
        </form>
        {/* )} */}
      </Page>
      <Stack width="100%" minHeight={isMobile ? '120px' : '90px'} />
      <Stack
        direction={isMobile ? 'column' : 'row'}
        gap={2}
        sx={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          zIndex: 99,
          position: 'fixed',
          bottom: 10,
          left: isMobile ? '0' : '35%',
          backgroundColor: '#F2F2F2',
          border: '1px solid #ddd',
          borderRadius: '12px',
          padding: '8px 16px',
          width: isMobile ? '100%' : 'auto'
        }}
      >
        <ComboBox
          options={processStatusesUpdate}
          label={hadExport ? processStatusesUpdate[2].label : 'Trạng thái'}
          onChange={v => setProcessStatusUpdate(v)}
          value={processStatusUpdate}
          sx={{ width: 230, background: 'white' }}
          size={defaultSize}
          disabled={hadExport}
        />
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Button
            variant="contained"
            type="submit"
            form="form-update"
            sx={{
              width: 170,
              backgroundColor: '#D14200',
              '&:hover': {
                backgroundColor: '#BB3C01FF'
              }
            }}
            disabled={hadExport}
          >
            Lưu
          </Button>
          <Button
            variant="contained"
            sx={{
              width: 100,
              backgroundColor: '#0000001A',
              color: '#212325',
              '&:hover': {
                backgroundColor: '#0000002D' // Giữ nguyên màu khi hover
              }
            }}
            onClick={getNextInvoice}
          >
            Kế tiếp
          </Button>
        </Stack>
      </Stack>

      {confirmDeleTransaction && (
        <Confirmation
          content={
            <div>{`Bạn có chắc muốn xóa thông tin giao dịch, Mã giao dịch ${transactionDelete.id} ?`}</div>
          }
          open={confirmDeleTransaction}
          onConfirm={() => onConfirmDeleteTransaction()}
          onCancel={() => onCancelDeleteTransaction()}
        />
      )}

      {isOpenAddTransaction && (
        <AddTransaction
          open={isOpenAddTransaction}
          setModal={setIsOpenAddTransaction}
          list={listInvoiceDetail}
          onSuccess={() => addTransactionSuccess()}
          detail={detail}
        />
      )}

      {isOpenSendMail && (
        <SendMailModal
          open={isOpenSendMail}
          setModal={setIsOpenSendMail}
          detail={detail}
        />
      )}
    </V2Page>
  );
};

export default MigrateWardMapping;
