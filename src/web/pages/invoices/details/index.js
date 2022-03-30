import React from 'react';
import { parse } from 'query-string';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { invoiceAction, userAction } from 'redux/actions';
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
import { formatDateTime } from 'utils/datetimeHelper';
import PaidInvoice from '../paid';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';

const InvoiceDetails = () => {
  const router = useRouter();
  const dispatch = useDispatch();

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
  const [refesh, setRefesh] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const { invoice, invoiceDetails, paidError } = useSelector(
    state => state.invoice
  );
  const { loading, message } = invoice;
  const { phones } = useSelector(state => state.user.getUserPhones);
  const { details, service, customerInfo } = invoiceDetails;
  const [phonesOfCustomer, setPhonesOfCustomer] = useState([]);

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });
    getInvoiceById(id);
  }, []);

  useEffect(() => {
    getPhoneOfCustomer(invoice.customer_id);
  }, [invoice.customer_id]);

  useEffect(() => {
    if (phones) {
      setPhonesOfCustomer(phones);
    }
  }, [phones]);

  useEffect(() => {
    if (refesh) {
      if (paidError !== undefined) {
        getInvoiceById(invoice.id);
      }
    }
    setRefesh(false);
    handleClose();
  }, [refesh]);

  useEffect(() => {
    if (message !== null && message.type === MSG_TYPES.ERROR) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (paidError !== undefined && paidError.type === MSG_TYPES.ERROR) {
      let { type, content } = paidError;
      toast(content, { type });
      dispatch(invoiceAction.cleanMessage());
    }
  }, [paidError]);
  const getInvoiceById = id => {
    dispatch(invoiceAction.getInvoiceById.request({ id }));
  };

  const getPhoneOfCustomer = id => {
    dispatch(userAction.getUserPhones.request({ id }));
  };

  const paidInvoice = (id, paygate_id, payment_date, tran_code) => {
    dispatch(
      invoiceAction.paidInvoice.request({
        id,
        paygate_id,
        payment_date,
        tran_code
      })
    );
    setRefesh(true);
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
    <Box m={4}>
      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="< Quay lại" onClick={() => router.back()} />
      </Breadcrumbs>
      <h1>Chi tiết hóa đơn</h1>

      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Stack direction="row" spacing="3%">
        <Item style={{ width: '100%', height: 460 }}>
          <h2>Thông tin hóa đơn:</h2>
          {details.map(item => (
            <Stack key={item.id} direction="row">
              <ItemCompact style={{ boxShadow: 0 }}>{item.name}:</ItemCompact>
              <ItemCompact>
                {item.typeName !== 'is_paid' && invoice[item.typeName]}
                {item.typeName === 'is_paid' &&
                  (invoice[item.typeName] == true ? (
                    <p style={{ color: 'green' }}>
                      Đã thanh toán - {formatDateTime(invoice['payment_date'])}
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
                <ItemCompact style={{ boxShadow: 0 }}>{item.name}:</ItemCompact>
                <ItemCompact>
                  {item.typeName != 'service_date' && invoice[item.typeName]}
                  {item.typeName == 'service_date' &&
                    formatDateTime(invoice[item.typeName])}
                </ItemCompact>
              </Stack>
            ))}
          </Item>
          <Item style={{ width: 400, height: 150 }}>
            <h2>Thông tin khách hàng:</h2>
            {customerInfo !== undefined &&
              customerInfo.map(item => (
                <Stack direction="row" key={item.id}>
                  <ItemCompact style={{ boxShadow: 0 }}>
                    {item.name}:
                  </ItemCompact>
                  <ItemCompact key={item.id}>
                    {item.typeName != 'phones' && invoice[item.typeName]}
                    {
                      <>
                        {item.typeName == 'phones' &&
                          invoice[item.typeName] != undefined &&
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
          >
            Thanh toán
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
                  payment_date={invoice.payment_date}
                  onClose={() => handleClose()}
                  onClick={() =>
                    paidInvoice(
                      invoice.id,
                      invoice.paygate_id,
                      invoice.payment_date,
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
  );
};

export default InvoiceDetails;
