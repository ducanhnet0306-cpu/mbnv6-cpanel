import React from 'react';
import { parse } from 'query-string';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { invoiceAction, paygateAction, userAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import {
  Paper,
  Box,
  Button,
  Stack,
  Backdrop,
  Fade,
  Modal,
  CircularProgress,
  Breadcrumbs,
  Chip
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { formatDateTime, formatNumber } from 'utils';
import PaidInvoice from '../paid';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import Head from 'next/head';
import { MainContent } from 'components/layout/common';
import { Title } from 'components/common';
import useGetUsernameById from 'hooks/useGetUsernameById';
const InvoiceDetails = ({ isModal = false, invoiceId = 0 }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const getUsernameById = useGetUsernameById();

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4
  };

  // handle modal PaidInvoice
  const [open, setOpen] = useState(false);
  const [paymentDate, setPaymentDate] = useState(new Date());
  const handleOpen = () => {
    setOpen(true);
    setPaymentDate(new Date());
  };
  const handleClose = () => setOpen(false);

  const { invoice, invoiceDetails, paidInvoice } = useSelector(
    state => state.invoice
  );
  const { paygates } = useSelector(state => state.paygate);

  const { loading: paidLoading, message: paidMessage, refesh } = paidInvoice;
  const { loading, message } = invoice;
  const { phones } = useSelector(state => state.user.getUserPhones);
  const { getById } = useSelector(state => state.user);
  const { details, service, customerInfo } = invoiceDetails;
  const [phonesOfCustomer, setPhonesOfCustomer] = useState([]);

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });

    getInvoiceById(isModal ? invoiceId : id);
    dispatch(paygateAction.getPaygates.request());
  }, []);

  useEffect(() => {
    if (invoice.user_id) {
      getPhoneOfCustomer(invoice.user_id);
      getUserInfo(invoice.user_id);
    }
  }, [invoice.user_id]);

  useEffect(() => {
    if (phones) {
      setPhonesOfCustomer(phones);
    }
  }, [phones]);

  useEffect(() => {
    if (refesh) {
      getInvoiceById(invoice.id);
    }
    handleClose();
  }, [refesh]);

  useEffect(() => {
    if (message !== null && message.type === MSG_TYPES.ERROR) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
    if (paidMessage !== null) {
      let { type, content } = paidMessage;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
  }, [message, paidMessage]);

  useEffect(() => {
    if (
      paidMessage !== null &&
      paidMessage.type === MSG_TYPES.ERROR &&
      paidMessage.type === MSG_TYPES.SUCCESS
    ) {
      let { type, content } = paidMessage;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
  }, [paidMessage]);
  const getInvoiceById = id => {
    dispatch(invoiceAction.getInvoiceById.request({ id }));
  };

  const getPhoneOfCustomer = id => {
    dispatch(userAction.getUserPhones.request({ id }));
  };

  const getUserInfo = id => {
    dispatch(userAction.getById.request({ id }));
  };

  const handlePaidInvoice = (id, paygate_id, payment_date, tran_code) => {
    dispatch(
      invoiceAction.paidInvoice.request({
        id,
        paygate_id,
        payment_date,
        tran_code
      })
    );
  };

  const Item = styled(Paper)(({ theme }) => ({
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: 'left',
    color: theme.palette.text.secondary
  }));

  const ItemCompact = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(0.5),
    textAlign: 'left',
    color: theme.palette.text.secondary,
    boxShadow: theme.shadows[0]
  }));

  return (
    <>
      {!isModal && (
        <Head>
          <title>Chi tiết hóa đơn</title>
        </Head>
      )}
      <MainContent>
        <Box m={4}>
          {!isModal && <Title name="Chi tiết hóa đơn" />}
          <Backdrop
            open={loading || paidLoading}
            sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
          >
            <CircularProgress />
          </Backdrop>
          <Stack direction="row" spacing="3%">
            <Item style={{ width: '100%', height: 460 }}>
              <h2>Thông tin hóa đơn:</h2>
              {details.map(item => (
                <Stack key={item.id} direction="row">
                  <ItemCompact style={{ boxShadow: 0 }}>
                    {item.name}:
                  </ItemCompact>
                  <ItemCompact>
                    {item.displayNormal === true && invoice[item.typeName]}

                    {item.typeName === 'manage_by'
                      ? invoice[item.typeName] > 0
                        ? getUsernameById(invoice[item.typeName])
                        : ''
                      : ''}
                    {item.typeName === 'paygate_id' &&
                    paygates.find(p => p.id == invoice[item.typeName]) !==
                      undefined
                      ? paygates.find(p => p.id == invoice[item.typeName]).name
                      : ''}

                    {item.isMoney !== undefined &&
                      item.isMoney === true &&
                      (invoice[item.typeName] !== undefined &&
                      invoice[item.typeName] !== null &&
                      invoice[item.typeName] !== 0
                        ? formatNumber(invoice[item.typeName], 0, true)
                        : formatNumber(0, 0, true))}

                    {item.typeName === 'created' &&
                      formatDateTime(invoice['created'])}

                    {item.typeName === 'is_paid' &&
                      (invoice[item.typeName] == true ? (
                        <p style={{ color: 'green' }}>
                          Đã thanh toán -{' '}
                          {formatDateTime(invoice['payment_date'])}
                        </p>
                      ) : (
                        <p style={{ color: 'red' }}>Chưa thanh toán</p>
                      ))}
                  </ItemCompact>
                </Stack>
              ))}
            </Item>

            <Stack spacing="5%">
              <Item style={{ width: 400, height: 230 }}>
                <h2>Dịch vụ:</h2>
                {service.map(item => (
                  <Stack direction="row" key={item.id}>
                    <ItemCompact style={{ boxShadow: 0 }}>
                      {item.name}:
                    </ItemCompact>
                    <ItemCompact>
                      {item.typeName != 'service_date' &&
                        invoice[item.typeName]}
                      {item.typeName == 'service_date' &&
                        formatDateTime(invoice[item.typeName])}
                    </ItemCompact>
                  </Stack>
                ))}
              </Item>
              <Item style={{ width: 400, height: 210 }}>
                <h2>Thông tin khách hàng:</h2>
                {customerInfo !== undefined &&
                  customerInfo.map(item => (
                    <Stack direction="row" key={item.id}>
                      <ItemCompact style={{ boxShadow: 0 }}>
                        {item.name}:
                      </ItemCompact>
                      <ItemCompact key={item.id}>
                        {item.typeName != 'phones' &&
                          item.typeName != 'user_name' &&
                          invoice[item.typeName]}
                        {
                          <>
                            {item.typeName == 'user_name' &&
                            getById.user !== undefined
                              ? getById.user.full_name
                              : ''}
                          </>
                        }
                        {
                          <>
                            {item.typeName == 'phones' &&
                              invoice != undefined &&
                              phonesOfCustomer !== undefined &&
                              phonesOfCustomer.map(item => (
                                <p key={item.phone}>{item.phone}</p>
                              ))}
                          </>
                        }
                      </ItemCompact>
                    </Stack>
                  ))}
              </Item>
              <Button
                variant="contained"
                disabled={invoice.is_paid || invoice?.id === undefined}
                onClick={handleOpen}
                style={{
                  display: isModal ? 'none' : undefined
                }}
              >
                Thanh toán
              </Button>
              <Button
                variant="contained"
                onClick={() => router.back()}
                style={{
                  display: isModal ? 'none' : undefined
                }}
              >
                Quay lại
              </Button>
              <Modal
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={open}
                onClose={handleClose}
                closeAfterTransition
                BackdropComponent={Backdrop}
                BackdropProps={{
                  timeout: 500
                }}
              >
                <Fade in={open}>
                  <Box sx={style}>
                    <PaidInvoice
                      id={invoice.id}
                      code={invoice.code}
                      paygate_id={invoice.paygate_id}
                      tran_code={invoice.tran_code}
                      payment_date={paymentDate}
                      onClose={() => handleClose()}
                      onClick={() =>
                        handlePaidInvoice(
                          invoice.id,
                          invoice.paygate_id,
                          paymentDate,
                          invoice.tran_code
                        )
                      }
                    ></PaidInvoice>
                  </Box>
                </Fade>
              </Modal>
            </Stack>
          </Stack>
        </Box>
      </MainContent>
    </>
  );
};

export default InvoiceDetails;
