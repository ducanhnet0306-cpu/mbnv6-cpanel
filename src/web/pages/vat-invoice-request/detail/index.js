import { useCallback, useEffect, useMemo, useState } from 'react';
import { Stack, Typography, Button, TextField } from '@mui/material';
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
import { useFieldArray, useForm } from 'react-hook-form';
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
import { AddTransaction } from 'components/vat/modal';
import { useDispatch, useSelector } from 'react-redux';
import { taxInvoicesAction } from 'redux/actions';
import { fieldsProduct, InputFieldProduct } from 'components/vat/input-product';
import { deepEqualObject } from 'utils/object';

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
  tax_rate: '',
  tax_amount: '',
  issued_no: '',
  issued_code: '',
  issued_at: '',
  payment_method: '',
  url: '',
  amount: '',
  products: [],
  taxable_amount: ''
};

const InfoAccount = [
  {
    label: 'Mã tài khoản',
    field: 'user_id',
    is_disable: true,
    width: '35%'
  },
  {
    label: 'Số điện thoại',
    field: 'phone',
    is_disable: true,
    width: '65%'
  },
  {
    label: 'Mã NVCS',
    field: 'manage_id',
    is_disable: true,
    width: '35%'
  },
  {
    label: 'NVCS',
    field: 'user_name',
    is_disable: true,
    width: '65%'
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
    label: 'Tiền trước thuế ',
    field: 'taxable_amount',
    is_disable: true,
    type: 'number',
    isMoney: true,
    required: true
  },

  {
    label: 'Thuế (%)',
    field: 'tax_rate',
    is_disable: false,
    required: true,
    width: '17%',
    isPercent: true,
    type: 'number',
    isCalculator: true
  },
  {
    label: 'Tiền thuế',
    field: 'tax_amount',
    is_disable: true,
    required: true,
    width: '40%',
    type: 'number',
    isMoney: true
  },
  {
    label: 'Tiền sau thuế',
    field: 'amount',
    is_disable: true,
    required: true,
    type: 'number',
    isMoney: true,
    max_length: 150,
    width: '40%'
  }
];

const InfoInvoice = [
  {
    label: 'Số hóa đơn',
    field: 'issued_no',
    is_disable: true,
    type: 'number',
    max_length: 20
  },
  {
    label: 'Mã tra cứu phát hành hóa đơn',
    field: 'issued_code',
    is_disable: true,
    max_length: 20
  },
  {
    label: 'Thời gian phát hành',
    field: 'issued_at',
    is_disable: true,
    isDate: true
  },
  {
    label: 'Phương thức thanh toán',
    field: 'payment_method',
    is_disable: true,
    max_length: 255
  },
  {
    label: 'Link tra cứu',
    field: 'url',
    is_disable: true,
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
  const dispatch = useDispatch();
  const { products } = useSelector(state => state.taxInvoice);

  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState({});

  const [processStatusUpdate, setProcessStatusUpdate] = useState(null);
  const [confirmDeleTransaction, setConfirmDeleTransaction] = useState(false);
  const [transactionDelete, setTransactionDelete] = useState(null);
  const [idInvoice, setIdInvoice] = useState(0);

  const [isOpenAddTransaction, setIsOpenAddTransaction] = useState(false);
  const [isLoadTransaction, setIsLoadTransaction] = useState(false);
  const [listInvoiceDetail, setListInvoiceDetail] = useState([]);

  const [productDelete, setProductDelete] = useState(null);
  const [confirmDeleProduct, setConfirmDeleProduct] = useState(false);

  const [openConfirmInvoice, setOpenConfirmInvoice] = useState(false);
  const [userId, setUserId] = useState('');
  const [typeRelease, setTypeRelease] = useState('');

  const { compactCpanels } = useSelector(state => state.user);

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

  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray(
    {
      control,
      name: 'products'
    }
  );
  const { id } = parse(location.hash);

  /**
   * Hóa đơn đã phát hành
   */
  const hadExport = useMemo(
    () => detail?.invoice_info?.status === processStatuses[3].value || false,
    [detail]
  );

  useEffect(() => {
    getListProductDefault();
  }, []);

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

      const productsCustom = productCustomCheck(detail?.products);

      const params = {
        ...detailTemp,
        ...detail.invoice_request_info,
        ...detail.invoice_info,
        tax_amount:
          formatMoneyExactlyComma(detail?.invoice_request_info?.tax_amount) ||
          '',
        amount:
          formatMoneyExactlyComma(detail?.invoice_request_info?.amount) || '',
        taxable_amount:
          formatMoneyExactlyComma(
            detail?.invoice_request_info?.taxable_amount
          ) || '',
        products: productsCustom
      };

      reset({ ...params });
      setProcessStatusUpdate(
        detail?.invoice_info?.status === processStatuses[3].value
          ? processStatuses[3].value
          : null
      );
    }
  }, [detail, products]);

  useEffect(() => {
    if (detail?.id && compactCpanels?.length > 0) {
      const userName =
        compactCpanels.find(i => i.id === detail?.manage_id)?.user_name || '';
      setValue('user_name', userName);
    }
  }, [detail, compactCpanels]);

  /**
   *
   * @param {*} list <0 set giá trị default: quantity: 1, unit_price: taxable_amount
   * @returns
   */
  const productCustomCheck = useCallback(
    list => {
      let listCurrent = products?.list || [];

      if (listCurrent.length > 0) {
        if (list?.length > 0) {
          listCurrent = listCurrent.map((item, index) =>
            list[index] ? { ...list[index] } : item
          );
        } else {
          listCurrent[0] = {
            ...listCurrent[0],
            quantity: 1,
            unit_price: detail?.invoice_request_info?.taxable_amount || 0
          };
        }
      }

      const productsCustom = listCurrent?.map(i => ({
        ...i,
        unit_price: formatMoneyExactlyComma(i?.unit_price) || ''
      }));

      return productsCustom;
    },
    [detail, products]
  );

  const getStatusInfoInvoice = useMemo(() => {
    return (
      processStatuses.find(i => i.value == detail?.invoice_info?.status)
        ?.label || 'Chưa xác định'
    );
  }, [detail]);

  const getListProductDefault = () => {
    if (products?.list?.length <= 0) {
      dispatch(taxInvoicesAction.getProducts.request());
    }
  };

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
      is_products: false,
      status: processStatuses.find(i => i.processStatus == processStatusUpdate)
        .value,
      tax_id: [detail.id]
    };

    //Thông tin hóa đơn
    const taxInfor = {
      tax_code: values.tax_code ?? '',
      company: values.company ?? '',
      address: values.address ?? '',
      email: values.email ?? '',
      business_registration: values.business_registration ?? '',
      buyer: values.buyer ?? '',
      cccd: values.cccd ?? '',
      invoice_purpose: values.invoice_purpose ?? '',
      taxable_amount: +formatMoneyToNumber(values.taxable_amount) ?? '',
      tax_rate: +values.tax_rate ?? '',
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

    //Thông tin sản phẩm

    const productValues = values.products.filter(
      i => i.unit_price && i.quantity
    );

    const productsInfo = productValues.map(i => ({
      ...i,
      unit_price: +formatMoneyToNumber(i.unit_price) ?? ''
    }));

    if (detail?.products?.length <= 0) {
      params = {
        ...params,
        is_products: true,
        products: productsInfo
      };
    } else {
      if (
        !deepEqualArray(detail?.products, productsInfo) ||
        detail?.products?.length != productsInfo?.length
      ) {
        params = {
          ...params,
          is_products: true,
          products: productsInfo
        };
      }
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
      let valueCurrent = value;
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
            valueCurrent = formatted;
            setValue(item.field, formatted);
          } else {
            setValue(item.field, value);
          }
        }
      } else {
        const cleanValue = value.trim().replace(/\,/g, '');
        if (cleanValue === '' || onlyNumeric.test(cleanValue)) {
          valueCurrent = cleanValue;
          setValue(item.field, cleanValue);
        }
      }
      if (item?.isCalculator) {
        //Cập nhật số tiên liên quan
        updateValuesCalculator(item, valueCurrent);
      }
    } else {
      setValue(item.field, value);
    }
  };

  /**
   *
   * @param {*} item
   * @param {*} valueLast value input change
   */
  const updateValuesCalculator = (item, valueLast) => {
    const values = getValues();
    const { amount } = values;
    // Tiền sau thuế
    const amountNum = +formatMoneyToNumber(amount);
    const valueLastNum = +formatMoneyToNumber(valueLast);

    switch (item.field) {
      // Thay đổi Thuế
      case 'tax_rate': {
        const taxableAmountNew = +amountNum / (1 + valueLastNum / 100);
        const taxableAmountFloor = Math.round(taxableAmountNew);
        const taxAmountNew = amountNum - taxableAmountFloor;
        setValue('taxable_amount', formatMoneyExactlyComma(taxableAmountFloor));
        setValue('tax_amount', formatMoneyExactlyComma(taxAmountNew));
        break;
      }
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
    const { invoice_request_info } = detail;
    let detailObject = {};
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
        taxable_amount: invoice_request_info?.taxable_amount ?? '',
        tax_rate: invoice_request_info?.tax_rate ?? '',
        tax_amount: invoice_request_info?.tax_amount ?? '',
        amount: invoice_request_info?.amount ?? ''
      };
    }

    return deepEqualObject(object, detailObject);
  };

  const deepEqualArray = (array1 = [], array2 = []) => {
    for (let i = 0; i < array1.length; i++) {
      if (!deepEqualObject(array1[i], array2[i])) {
        return false;
      }
    }
    return true;
  };

  // delete Transaction
  const onDeleteProduct = item => {
    const itemCurrent = watch('products').find(i => i.id === item.id);
    setProductDelete(itemCurrent);
    setConfirmDeleProduct(true);
  };

  const onConfirmDeleteProduct = async () => {
    setLoading(true);
    const resp = await taxInvoicesServices.deleteProduct({
      tax_id: detail.id,
      id: productDelete.id
    });
    if (resp.success) {
      await getDetailInvoice(idInvoice);
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setConfirmDeleProduct(false);
    setProductDelete(null);
    setLoading(false);
  };

  const onCancelDeleteProduct = () => {
    setProductDelete(null);
    setConfirmDeleProduct(false);
  };

  /**
   *
   * @param {*} type
   * Phát hành hóa đơn
   * type= 'preview': Xem trước thông tin phát hành
   */
  const onConfirmInvoiced = async (type = '') => {
    if (detail.user_id !== +userId) {
      toast('Mã tài khoản chưa đúng', { type: MSG_TYPES.ERROR });
      return;
    }

    const params = {
      tax_id: detail.id,
      user_id_confirm: +userId
    };
    if (type == 'preview') {
      params.preview = true;
    }
    const resp = await taxInvoicesServices.releaseInvoice(params);
    if (resp.success) {
      if (type == 'preview') {
        window.open(resp.response?.message, '_blank');
      } else {
        await getDetailInvoice(idInvoice);
        toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
      }
      setUserId('');
      setTypeRelease('');
      setOpenConfirmInvoice(false);
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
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

  const columnsProduct = [
    {
      label: 'Mã',
      id: fieldsProduct.code,
      minWidth: 120,
      width: 120
    },
    {
      label: 'Tên',
      id: fieldsProduct.name,
      minWidth: 300,
      render: (row, index) => (
        <InputFieldProduct
          fieldName={fieldsProduct.name}
          index={index}
          control={control}
          onChangeInput={onChangeInput}
          isDisableAll={hadExport}
        />
      )
    },

    {
      label: 'Số lượng',
      id: fieldsProduct.quantity,
      minWidth: 100,
      width: 100,
      render: (row, index) => (
        <InputFieldProduct
          fieldName={fieldsProduct.quantity}
          index={index}
          control={control}
          onChangeInput={onChangeInput}
          isDisableAll={hadExport}
        />
      )
    },
    {
      label: 'Đơn giá',
      id: fieldsProduct.unit_price,
      align: 'left',
      minWidth: 200,
      width: 200,
      type: CellTypes.Money,
      render: (row, index) => (
        <InputFieldProduct
          fieldName={fieldsProduct.unit_price}
          index={index}
          control={control}
          onChangeInput={onChangeInput}
          isDisableAll={hadExport}
        />
      )
    },
    {
      label: 'Đơn vị tính',
      id: fieldsProduct.unit_name,
      minWidth: 150,
      width: 150,
      render: (row, index) => (
        <InputFieldProduct
          fieldName={fieldsProduct.unit_name}
          index={index}
          control={control}
          onChangeInput={onChangeInput}
          isDisableAll={hadExport}
        />
      )
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      minWidth: 100,
      width: 100,
      render: (row, index) => {
        const disabled =
          detail?.products?.length <= 0 && index == 0
            ? true
            : !detail?.products?.at(index);

        return (
          <IconButton
            aria-label="delete"
            onClick={() => onDeleteProduct(row)}
            disabled={hadExport || disabled}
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
            Danh sách giao dịch
          </Typography>
          <Button
            variant="text"
            startIcon={<AddIcon />}
            onClick={() => detail?.trans?.length > 0 && onOpenAddTransaction()}
            disabled={hadExport || isLoadTransaction}
          >
            Giao dịch
          </Button>
        </Stack>

        {detail?.trans?.length > 0 && (
          <Stack sx={{ overflow: 'auto' }}>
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

  const renderProducts = () => {
    return (
      <Box fullWidth align="left" cssBox="margin-top: 24px; padding: 10px;">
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
            Chi tiết hóa đơn
          </Typography>
        </Stack>
        <Stack sx={{ overflow: 'auto' }}>
          <SimpleTable
            columns={columnsProduct}
            rows={watch('products')}
            page={0}
            count={3}
            total={30}
          />
        </Stack>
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
              getStatusInfoInvoice={getStatusInfoInvoice}
            />
            <RenderInfoInputs
              title="Thông tin hóa đơn"
              inputs={InfoTaxInvoice}
              key="info-vat"
              control={control}
              onChangeInput={onChangeInput}
              getStatusInfoInvoice={getStatusInfoInvoice}
              isDisableAll={hadExport}
              renderProducts={renderProducts}
            />

            {renderTransactionInfo()}
            <RenderInfoInputs
              title="Thông tin hóa đơn"
              inputs={InfoInvoice}
              isExport={true}
              key="info-invoice"
              control={control}
              onChangeInput={onChangeInput}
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
          options={
            hadExport
              ? [{ ...processStatuses[3] }]
              : detail?.trans?.length <= 0
              ? [{ ...processStatusesUpdate[2] }]
              : processStatusesUpdate.slice(0, 2)
          }
          label={hadExport ? processStatuses[3].label : 'Trạng thái'}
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
              width: 100,
              backgroundColor: '#D14200',
              '&:hover': {
                backgroundColor: '#BB3C01FF'
              }
            }}
            disabled={isSubmitting || hadExport}
          >
            Lưu
          </Button>
          {processStatuses[2].value == detail?.invoice_info?.status && (
            <Button
              variant="contained"
              form="form-update"
              disabled={isSubmitting}
              onClick={() => setOpenConfirmInvoice(true)}
            >
              Phát hành
            </Button>
          )}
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

          <Button
            variant="contained"
            disabled={isSubmitting}
            onClick={() => {
              setTypeRelease('preview');
              setOpenConfirmInvoice(true);
            }}
            sx={{
              width: 112,
              backgroundColor: '#D14200',
              '&:hover': {
                backgroundColor: '#BB3C01FF'
              }
            }}
          >
            Xem trước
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

      {confirmDeleProduct && (
        <Confirmation
          content={
            <div>
              <p>{`Bạn có chắc muốn xóa sản phẩm?`}</p>
              <Stack style={{ paddingLeft: '10px' }}>
                <p>{`- Mã: ${productDelete.code} `}</p>
                <p>{`- Tên: ${productDelete.name} `}</p>
              </Stack>
            </div>
          }
          open={confirmDeleProduct}
          onConfirm={() => onConfirmDeleteProduct()}
          onCancel={() => onCancelDeleteProduct()}
        />
      )}

      {openConfirmInvoice && (
        <Confirmation
          content={
            <Stack direction="column" gap={2} sx={{ width: '300px' }}>
              <Typography variant="subtitle1">
                Nhập <b style={{ 'font-style': 'italic' }}> Mã tài khoản</b> của
                hóa đơn
              </Typography>
              <TextField
                required
                size="small"
                variant="outlined"
                label=""
                color="primary"
                value={userId}
                onChange={e => {
                  e.preventDefault();
                  const value = e.target.value;
                  if (onlyNumeric.test(value)) {
                    setUserId(value);
                  }
                }}
                error={false}
                helperText={''}
              />
            </Stack>
          }
          open={openConfirmInvoice}
          onConfirm={() => onConfirmInvoiced(typeRelease)}
          onCancel={() => {
            setUserId('');
            setTypeRelease('');
            setOpenConfirmInvoice(false);
          }}
        />
      )}
    </V2Page>
  );
};

export default MigrateWardMapping;
