import { useEffect } from 'react';
import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { paygateAction, transAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { formatCurrency, formatDateTime } from 'utils';
import { getTranTypes } from 'utils/util';
import RowDetailTrans from 'components/trans/row-detail';
import { CustomButton } from 'components/common';

//Chờ yêu cầu
const InvoiceWaitingRequest = 7;

const GetTransaction = ({ isOpen = false, id = 0, handleOpenVAT }) => {
  const dispatch = useDispatch();

  const {
    getTransaction: { result, message }
  } = useSelector(state => state.trans);

  const {
    getWalletPaygate: { result: walletPaygate }
  } = useSelector(state => state.paygate);

  // Effects.
  useEffect(() => {
    GetTransaction({ id });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  useEffect(() => {
    if (result) {
      dispatch(
        paygateAction.getWalletPaygate.request({ id: result.paygate_id })
      );
    }
  }, [result]);

  // Functions.
  const GetTransaction = id => {
    dispatch(transAction.getTransaction.request(id));
  };

  const leftItems = [
    { title: 'Mã GD', content: result?.code },
    {
      title: 'Ngày GD',
      content: result?.tran_date && formatDateTime(result.tran_date)
    },
    {
      title: 'Ngày NH',
      content: result?.bank_date && formatDateTime(result.bank_date)
    },
    { title: 'Mã ngân hàng', content: result?.bank_code },
    {
      title: 'Mã HĐ',
      content: result?.invoice_code ? result.invoice_code : ''
    },
    {
      title: 'Số tiền',
      content: result?.total && formatCurrency(result.total)
    },
    { title: 'Diễn giải', content: result?.description, bigText: true },
    { title: 'Đã xuất VAT', content: result?.is_vat },
    { title: 'Đã hoàn tiền', content: result?.is_refunded },
    { title: 'Điểm thưởng', content: result?.points },
    { title: 'TK nhận điểm', content: result?.user_get_point_id }
  ];

  const RightTopItems = [
    {
      title: 'Loại GD',
      content: result?.tran_type_id ? getTranTypes(result.tran_type_id) : ''
    },
    { title: 'Cổng thanh toán', content: walletPaygate?.name ?? '' },
    {
      title: 'TKC',
      content: result?.amount ? formatCurrency(result.amount) : ''
    },
    { title: 'KM', content: result?.bonus ? formatCurrency(result.bonus) : '' }
  ];

  const RightCenterItems = [
    { title: 'Từ TK', content: result?.from_account_no },
    { title: 'Đến TK', content: result?.to_account_no }
  ];

  const balanceAmounts = [
    {
      title: 'Số dư',
      content:
        result?.from_balance_amount &&
        formatCurrency(result.from_balance_amount)
    },
    {
      title: 'Số dư',
      content:
        result?.to_balance_amount && formatCurrency(result.to_balance_amount)
    }
  ];

  const creates = [
    {
      title: 'Ngày tạo',
      content: result?.created && formatDateTime(result.created)
    },
    { title: 'Người tạo', content: result?.created_by ? result.created_by : '' }
  ];

  // Render.
  return (
    <>
      {isOpen && (
        <MainContent>
          {result && (
            <Stack direction="row" spacing="3%">
              <Stack width={'50%'}>
                <RowDetailTrans items={leftItems} />
              </Stack>

              <Stack direction="column" spacing={2} width={'50%'}>
                <Stack>
                  <RowDetailTrans items={RightTopItems} />
                </Stack>

                <TableContainer component={Paper}>
                  <Stack direction="row">
                    <Stack>
                      <RowDetailTrans items={RightCenterItems} isBody={true} />
                    </Stack>
                    <Stack>
                      <RowDetailTrans items={balanceAmounts} isBody={true} />
                    </Stack>
                  </Stack>
                </TableContainer>

                <Stack>
                  <TableContainer component={Paper}>
                    <Table>
                      <RowDetailTrans items={creates} isBody={true} />
                    </Table>
                  </TableContainer>
                </Stack>

                <Stack>
                  <TableContainer component={Paper}>
                    <Table>
                      <TableBody>
                        <TableCell align="let" sx={{ verticalAlign: 'top' }}>
                          Trạng thái xuất hóa đơn
                        </TableCell>
                        <TableCell align="right" sx={{ paddingLeft: '0px' }}>
                          <Stack gap={2}>
                            <span> {result?.invoice_status_display || ''}</span>
                            <Stack alignItems="flex-end">
                              <CustomButton
                                content="Xuất hóa đơn"
                                onClick={() => handleOpenVAT({ ...result })}
                                sx={{ width: 115 }}
                                disabled={
                                  result?.invoice_status !=
                                  InvoiceWaitingRequest
                                }
                              />
                            </Stack>
                          </Stack>
                        </TableCell>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Stack>
              </Stack>
            </Stack>
          )}
        </MainContent>
      )}
    </>
  );
};

export default GetTransaction;
