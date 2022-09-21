import { Alert, Stack, Step, StepContent, Stepper } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { paymentsStaffAction } from 'redux/actions';
import { paymentsStaffServices } from 'services';
import { v4 } from 'uuid';
import { formatNumber, phonePattern } from 'utils';
import { CustomButton, PhoneInput } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import CustomStepLabel from 'components/common/custom-steplabel';
import { useIsMobile } from 'hooks';
import { parse } from 'query-string';
import { resources } from 'resources';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const buttonSx = { width: 'fit-content' };

// Main
export default function PaymentsStaff() {
  // state
  const dispatch = useDispatch();
  const { step } = useSelector(state => state.paymentsStaff);

  // effect
  useEffect(() => {
    return () => dispatch(paymentsStaffAction.resetState);
  }, []);

  const handleReset = () => dispatch(paymentsStaffAction.resetState);

  return (
    <Page
      BreadcrumbRender={<BreadCrumb options={[{ label: 'Thanh toán hộ' }]} />}
    >
      <Head>
        <title>Thanh toán hộ</title>
      </Head>
      <Stack gap={2}>
        <CustomButton
          content="Nhập lại thông tin"
          sx={buttonSx}
          onClick={handleReset}
        />
        {/* Wizard */}
        <Stepper activeStep={step} orientation="vertical">
          <Step>
            <CustomStepLabel content="Lấy danh sách hoá đơn theo số điện thoại" />
            <StepContent>
              <PhoneBox />
            </StepContent>
          </Step>
          <Step>
            <CustomStepLabel content="Lựa chọn hóa đơn để thanh toán hộ" />
            <StepContent>
              <TableBox />
            </StepContent>
          </Step>
          <Step>
            <CustomStepLabel content="Xác nhận" />
            <StepContent>
              <ConfirmBox />
            </StepContent>
          </Step>
        </Stepper>

        {/* Notice */}
        {step >= 3 && <FinalResult />}
      </Stack>
    </Page>
  );
}

function PhoneBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getInvoicesByPhone, step, getUserByPhone } = useSelector(
    state => state.paymentsStaff
  );

  const currentUserId = useSelector(state => state.user).self.id;

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const currentParams = useRef({});

  // Handle error of getInvoicesByPhone action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getInvoicesByPhone;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getInvoicesByPhone.loading]);

  // Handle error of getUserByPhone action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getUserByPhone;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getUserByPhone.loading]);

  // Handle success of getInvoicesByPhone action
  useEffect(() => {
    const { result } = getInvoicesByPhone;
    if (result) {
      dispatch(
        paymentsStaffAction.getUserByPhone.request({ ...currentParams.current })
      );
    }
  }, [getInvoicesByPhone.result]);

  // Handle success of getUserByPhone action
  useEffect(() => {
    const { result } = getUserByPhone;
    if (result && step === 0) {
      dispatch(paymentsStaffAction.setStep.run(step + 1));
    }
  }, [getUserByPhone.result]);

  // Đọc sđt từ hash.
  useEffect(() => {
    const { phone } = parse(location.hash);
    if (phone) {
      setPhone(phone);
      onCheckPhone(phone);
    }
  }, [location.hash]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      const now = new Date();
      const pre30days = new Date(now);
      pre30days.setDate(pre30days.getDate() - 30);

      const buildParams = {
        keyword_type: 'phone',
        keyword: phone,
        manage_by: currentUserId,
        status: 1,
        date_type: 'created',
        start_date: pre30days.toJSON(),
        end_date: now.toJSON(),
        offset: 0,
        limit: 100
      };
      currentParams.current = { phone };
      dispatch(paymentsStaffAction.getInvoicesByPhone.request(buildParams));
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  return (
    <Stack direction={!isMobile ? 'row' : 'column'} spacing={defaultSpacing}>
      <PhoneInput
        label="Số điện thoại"
        placeholder="Nhập vào số điện thoại"
        sx={!isMobile ? defaultSx : defaultMaxSx}
        size={defaultSize}
        error={!!phoneError}
        helperText={phoneError}
        value={phone}
        onChange={e => setPhone(e.target.value)}
        onEnter={() => onCheckPhone(phone)}
      />
      <CustomButton
        content="Kiểm tra"
        loading={getInvoicesByPhone.loading}
        onClick={() => onCheckPhone(phone)}
      />
    </Stack>
  );
}

const getOrdinary = p => p.api.getRowIndex(p.row.id) + 1;
const columns = [
  {
    field: 'id',
    headerName: 'STT',
    width: 70,
    valueGetter: getOrdinary,
    sortable: false,
    filterable: false
  },
  { field: 'code', headerName: 'Mã hóa đơn', width: 130 },
  {
    field: 'amount',
    headerName: 'Số tiền',
    width: 150,
    valueFormatter: p => formatNumber(p.value, 0, true)
  },
  {
    field: 'service',
    headerName: 'Dịch vụ',
    width: 230,
    valueGetter: p => `${p.row.service_code}-${p.row.service_name}`
  },
  { field: 'quantity', headerName: 'Số ngày', width: 130 },
  { field: 'classified_id', headerName: 'Mã tin', width: 100 },
  { field: 'classified_title', headerName: 'Title Mã tin', minWidth: 300 }
];

function TableBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const [totalAmount, setTotalAmount] = useState(0);
  const { getInvoicesByPhone, step, selectionList } = useSelector(
    state => state.paymentsStaff
  );

  const [selectionModel, setSelectionModel] = useState([]);

  useEffect(() => setSelectionModel(selectionList), [selectionList]);

  const handleClick = () => {
    dispatch(paymentsStaffAction.setSelectionList.run(selectionModel));
    dispatch(paymentsStaffAction.setStep.run(step + 1));
  };

  const handleBack = () => dispatch(paymentsStaffAction.resetState);

  const isNext = selectionModel.length > 0;

  if (!getInvoicesByPhone.result) return '';
  return (
    <Stack spacing={defaultSpacing}>
      <div style={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={getInvoicesByPhone.result}
          columns={columns}
          checkboxSelection
          onSelectionModelChange={newSelectionModel => {
            if (newSelectionModel.length == 0) {
              setTotalAmount(0);
            } else {
              let rowsSelected = getInvoicesByPhone.result.filter(item =>
                newSelectionModel.includes(item.id)
              );
              let total = rowsSelected.reduce(
                (total, invoice) => (total += invoice.amount),
                0
              );
              setTotalAmount(total);
            }

            setSelectionModel(newSelectionModel);
          }}
          selectionModel={selectionModel}
        />
      </div>
      <p>Tổng tiền sẽ thanh toán: {formatNumber(totalAmount, 0, true)}</p>
      <Stack
        direction="row"
        spacing={defaultSpacing}
        justifyContent={!isMobile ? 'flex-start' : 'space-between'}
      >
        <CustomButton
          content="Trở lại"
          theme="buttonBackSm"
          onClick={handleBack}
        />
        <CustomButton
          content="Tiếp tục"
          disabled={!isNext}
          onClick={handleClick}
        />
      </Stack>
    </Stack>
  );
}

const site_id = +process.env.SITE_ID || 1;

async function ProcessInvoice(invoiceList, userInfo) {
  const builderParams = {
    request_id: v4(),
    site_id,
    agent_user_id: userInfo.agent_user_id,
    phone: userInfo.phone,
    user_id: userInfo.id
  };
  const result = { message: null, success: [] };
  try {
    for (const invoice of invoiceList) {
      const params = {
        ...builderParams,
        invoice_amount: invoice.amount,
        invoice_code: invoice.code,
        invoice_id: invoice.id,
        description: invoice.description
      };
      const { response, success } = await paymentsStaffServices.paymentsStaff(
        params
      );
      if (success) result.success.push(invoice.id);
      else throw response;
    }
  } catch (response) {
    result.message = response.message;
  } finally {
    return result;
  }
}

function ConfirmBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    selectionList,
    step,
    getInvoicesByPhone: { result },
    getUserByPhone
  } = useSelector(x => x.paymentsStaff);

  const { result: userInfo } = getUserByPhone;

  const [loading, setLoading] = useState(false);

  const rows = useMemo(
    () => result.filter(x => selectionList.includes(x.id)),
    []
  );

  const handleBack = () => dispatch(paymentsStaffAction.setStep.run(step - 1));

  function handleSubmit() {
    setLoading(true);
    ProcessInvoice(rows, userInfo).then(p => {
      if (p.message) {
        toast.error(p.message);
      }
      dispatch(paymentsStaffAction.setSuccessList.run(p.success));
      dispatch(paymentsStaffAction.setStep.run(step + 1));
    });
  }

  return (
    <Stack sx={{ m: 2 }} gap={2}>
      <div style={{ height: 400, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} />
      </div>
      <Stack
        direction="row"
        spacing={defaultSpacing}
        justifyContent={!isMobile ? 'flex-start' : 'space-between'}
      >
        <CustomButton content="Trở lại" onClick={handleBack} />
        <CustomButton
          content="Xác nhận giao dịch"
          disabled={loading}
          onClick={handleSubmit}
          sx={buttonSx}
        />
      </Stack>
    </Stack>
  );
}

function FinalResult() {
  const dispatch = useDispatch();
  const { getInvoicesByPhone, successList, selectionList } = useSelector(
    x => x.paymentsStaff
  );

  const result = getInvoicesByPhone.result || [];

  const rows = useMemo(
    () => result.filter(x => successList.includes(x.id)),
    []
  );

  return (
    <Stack sx={{ m: 2 }} gap={2}>
      <Alert severity="info">
        Bạn đã thanh toán thành công {rows.length}/{selectionList.length} hóa
        đơn
      </Alert>

      {rows.length > 0 && (
        <div style={{ height: 400, width: '100%' }}>
          <DataGrid rows={rows} columns={columns} />
        </div>
      )}
    </Stack>
  );
}
