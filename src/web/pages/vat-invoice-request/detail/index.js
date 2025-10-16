import { useEffect, useMemo, useState } from 'react';
import { Stack, Typography, Button } from '@mui/material';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
  BackdropLoading,
  SimpleTable,
  Confirmation,
  ComboBox
} from 'components/common';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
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

import { useRouter } from 'next/router';

import RenderInfoInputs from './input';
import { AddTransaction, SendMailModal } from 'components/vat/modal';

const BC = [
  { label: 'Yêu cầu xuất VAT', uri: '/vat-invoice-request' },
  { label: 'Chi tiết thông tin xuất hoá đơn' }
];

const defaultSize = 'small';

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
  tax_amount: '',
  issued_no: '',
  issued_code: '',
  issued_at: '',
  payment_method: '',
  url: '',
  amount: ''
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
    required: false,
    max_length: 255
  },
  {
    label: 'Địa chỉ công ty',
    field: 'address',
    is_disable: false,
    required: false,
    max_length: 500
  },
  {
    label: 'Tên người mua hàng',
    field: 'buyer',
    is_disable: false,
    required: false,
    width: '50%',
    max_length: 150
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
    width: '50%',
    max_length: 150
  },
  {
    label: 'Mã số ĐVQHNS',
    field: 'business_registration',
    is_disable: false,
    required: false,
    width: '50%',
    max_length: 7
  },

  {
    label: 'Nội dung xuất hóa đơn',
    field: 'invoice_purpose',
    is_disable: false,
    required: false,
    type: 'textarea',
    max_length: 500
  },
  {
    label: 'Tổng tiền tính thuế',
    field: 'amount',
    is_disable: false,
    required: true,
    type: 'number',
    isMoney: true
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
    is_disable: true,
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
    is_disable: false,
    type: 'number',
    max_length: 20
  },
  {
    label: 'Mã tra cứu phát hành hóa đơn',
    field: 'issued_code',
    is_disable: false,
    max_length: 20
  },
  {
    label: 'Thời gian phát hành',
    field: 'issued_at',
    is_disable: false,
    isDate: true
  },
  {
    label: 'Phương thức thanh toán',
    field: 'payment_method',
    is_disable: false,
    max_length: 255
  },
  {
    label: 'Link tra cứu',
    field: 'url',
    is_disable: false,
    max_length: 500
  }
];

const columnDefault = [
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
    label: 'Cổng thanh toán',
    id: 'paygate_name',
    align: 'left',
    minWidth: 80
  }
];

const MigrateWardMapping = () => {
  const router = useRouter();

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
    formState: { isSubmitting }
  } = useForm({
    mode: 'onSubmit',
    defaultValues
  });

  const { id } = parse(location.hash);

  /**
   * Hóa đơn đã phát hành
   */
  const hadExport = useMemo(
    () => detail?.invoice_info?.status === processStatuses[3].value || false,
    [detail]
  );

  useEffect(() => {
    if (id != idInvoice) {
      setIdInvoice(id);
      getDetailInvoice(id);
    }
  }, [id, idInvoice]);

  useEffect(() => {
    if (Object.keys(detail)?.length > 0) {
      const detailTemp = { ...detail };
      delete detailTemp?.invoice_request_info;
      delete detailTemp?.trans;
      delete detailTemp?.invoice_info;
      const params = {
        ...detailTemp,
        ...detail.invoice_request_info,
        ...detail.invoice_info,
        tax_amount:
          formatMoneyExactlyComma(detail?.invoice_request_info?.tax_amount) ||
          '',
        amount:
          formatMoneyExactlyComma(detail?.invoice_request_info?.amount) || ''
      };

      reset({ ...params });
      setProcessStatusUpdate(
        detail?.invoice_info?.status === processStatuses[3].value
          ? processStatuses[3].value
          : null
      );
    }
  }, [detail]);

  const getStatusInfoInvoice = useMemo(() => {
    return (
      processStatuses.find(i => i.value == detail?.invoice_info?.status)
        ?.label || 'Chưa xác định'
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

  const formatMoneyToNumber = value => {
    if (!value || value === '') return '';
    const cleanValue = value
      .toString()
      .trim()
      .replace(/\./g, '')
      .replace(/,/g, '.');
    return cleanValue;
  };

  const onSubmit = async values => {
    if (!processStatusUpdate) {
      toast('Bạn chưa chọn trạng thái', { type: MSG_TYPES.ERROR });
      return;
    }

    let params = {
      is_tax_infor: false,
      is_trans: false,
      is_invoice: false,
      status: processStatuses.find(i => i.processStatus == processStatusUpdate)
        .value,
      tax_id: [detail.id]
    };

    const taxInfor = {
      tax_code: values.tax_code ?? '',
      company: values.company ?? '',
      address: values.address ?? '',
      email: values.email ?? '',
      business_registration: values.business_registration ?? '',
      buyer: values.buyer ?? '',
      cccd: values.cccd ?? '',
      invoice_purpose: values.invoice_purpose ?? '',
      tax_amount: +formatMoneyToNumber(values.tax_amount) ?? '',
      amount: +formatMoneyToNumber(values.amount) ?? ''
    };

    if (!isSameObject(taxInfor, 'tax_infor')) {
      params = {
        ...params,
        is_tax_infor: true,
        tax_infor: { ...taxInfor }
      };
    }

    const invoiceInfor = {
      issued_no: +values?.issued_no ?? '',
      issued_code: values?.issued_code ?? '',
      issued_at: values?.issued_at ?? '',
      payment_method: values?.payment_method ?? '',
      url: values?.url ?? ''
    };

    if (!isSameObject(invoiceInfor, 'invoice_infor')) {
      params = {
        ...params,
        is_invoice: true,
        invoice_infor: {
          ...invoiceInfor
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
    const value = e.target.value;

    if (item?.type === 'number') {
      if (item?.isMoney) {
        if (value.trim() === '') {
          setValue(item.field, '');
          return;
        }

        if (value.split(',').length > 2) {
          return;
        }

        if (value.endsWith(',')) {
          setValue(item.field, value);
          return;
        }

        const normalized = value.replace(/\./g, '').replace(',', '.');

        if (/^\d*(\.\d{0,3})?$/.test(normalized)) {
          const numericValue = parseFloat(normalized);

          if (!isNaN(numericValue)) {
            const formatted = numericValue.toLocaleString('de-DE', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 3
            });
            setValue(item.field, formatted);
          } else {
            setValue(item.field, value);
          }
        }
      } else {
        const cleanValue = value.trim().replace(/\,/g, '');
        if (cleanValue === '' || onlyNumeric.test(cleanValue)) {
          setValue(item.field, cleanValue);
        }
      }
    } else {
      setValue(item.field, value);
    }
  };

  const onOpenAddTransaction = async () => {
    setIsLoadTransaction(true);
    const transactions = detail?.trans || [];
    const params = {
      exculde_ids: transactions.map(i => i.id),
      account_id: detail.account_id,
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
    const resp = await taxInvoicesServices.getNextInvoiceDetail({
      id: idInvoice
    });
    if (resp.success) {
      router.push(
        {
          pathname: '/vat-invoice-request/detail',
          hash: stringify({ id: resp?.response?.id })
        },
        undefined,
        {
          shallow: true
        }
      );
      setDetail(resp.response);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setLoading(false);
  };

  const isSameObject = (object, type = '') => {
    const { invoice_request_info, invoice_info } = detail;

    let detailObject = {};

    if (type == 'invoice_infor') {
      detailObject = {
        issued_no: +invoice_info?.issued_no ?? '',
        issued_code: invoice_info?.issued_code ?? '',
        issued_at: invoice_info?.issued_at ?? '',
        payment_method: invoice_info?.payment_method ?? '',
        url: invoice_info?.url ?? ''
      };
    }
    if (type == 'tax_infor') {
      detailObject = {
        tax_code: invoice_request_info.tax_code ?? '',
        company: invoice_request_info?.company ?? '',
        address: invoice_request_info?.address ?? '',
        email: invoice_request_info?.email ?? '',
        business_registration:
          invoice_request_info?.business_registration ?? '',
        buyer: invoice_request_info?.buyer ?? '',
        cccd: invoice_request_info?.cccd ?? '',
        invoice_purpose: invoice_request_info?.invoice_purpose ?? '',
        tax_amount: invoice_request_info?.tax_amount ?? '',
        amount: invoice_request_info?.amount ?? ''
      };
    }

    return deepEqual(object, detailObject);
  };

  const deepEqual = (obj1, obj2) => {
    if (obj1 === obj2) return true;

    if (
      typeof obj1 !== 'object' ||
      obj1 === null ||
      typeof obj2 !== 'object' ||
      obj2 === null
    ) {
      return false;
    }

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) return false;

    for (const key of keys1) {
      if (!deepEqual(obj1[key], obj2[key])) {
        return false;
      }
    }

    return true;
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
            onClick={() => onDeleteTransaction(item)}
            disabled={hadExport || (detail?.trans?.length === 1 && index == 0)}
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
            disabled={hadExport || isLoadTransaction}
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
            <RenderInfoInputs
              title="Thông tin tài khoản"
              inputs={InfoAccount}
              id="info-user"
              control={control}
              onChangeInput={onChangeInput}
              setIsOpenSendMail={setIsOpenSendMail}
              hadExport={hadExport}
              getStatusInfoInvoice={getStatusInfoInvoice}
            />
            <RenderInfoInputs
              title="Thông tin yêu cầu xuất hóa đơn"
              inputs={InfoTaxInvoice}
              key="info-vat"
              control={control}
              onChangeInput={onChangeInput}
              setIsOpenSendMail={setIsOpenSendMail}
              hadExport={hadExport}
              getStatusInfoInvoice={getStatusInfoInvoice}
              isDisableAll={
                detail?.invoice_info?.status === processStatuses[3].value
              }
            />

            {renderTransactionInfo()}

            <RenderInfoInputs
              title="Thông tin hóa đơn"
              inputs={InfoInvoice}
              isExport={true}
              key="info-invoice"
              control={control}
              onChangeInput={onChangeInput}
              setIsOpenSendMail={setIsOpenSendMail}
              hadExport={hadExport}
              getStatusInfoInvoice={getStatusInfoInvoice}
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
            disabled={isSubmitting}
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
            <div>{`Bạn có chắc muốn xóa thông tin giao dịch, Mã giao dịch ${transactionDelete.code} ?`}</div>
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
