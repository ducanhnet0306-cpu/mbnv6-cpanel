import { useEffect } from 'react';
import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { paygateAction, transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { formatCurrency, formatDateTime } from 'utils';
import { getTranTypes } from 'utils/util';

const GetTransaction = ({ isOpen = false, id = 0 }) => {
  // Init.
  const router = useRouter();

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

  // Render.
  return (
    <>
      {isOpen && (
        <MainContent>
          {result && (
            <Stack direction="column" justifyContent="space-around">
              <Stack direction="row" justifyContent="space-around">
                <Stack>
                  <TableContainer component={Paper}>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell>Mã GD</TableCell>
                          <TableCell>{result.code}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Ngày GD</TableCell>
                          <TableCell>
                            {formatDateTime(result.tran_date)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Ngày NH</TableCell>
                          <TableCell>
                            {formatDateTime(result.bank_date)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Mã ngân hàng</TableCell>
                          <TableCell>{result.bank_code}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Mã HĐ</TableCell>
                          <TableCell>{result.invoice_code}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Số tiền</TableCell>
                          <TableCell>{formatCurrency(result.total)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Diễn giải</TableCell>
                          <TableCell>{result.description}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Đã xuất VAT</TableCell>
                          <TableCell>{result.is_vat}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Đã hoàn tiền</TableCell>
                          <TableCell>{result.is_refunded}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Stack>

                <Stack direction="column" spacing={2}>
                  <Stack>
                    <TableContainer component={Paper}>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell>Loại GD</TableCell>
                            <TableCell>
                              {getTranTypes(result.tran_type_id)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Cổng thanh toán</TableCell>
                            <TableCell>{walletPaygate?.name ?? ''}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>TKC</TableCell>
                            <TableCell>
                              {formatCurrency(result.amount)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>KM</TableCell>
                            <TableCell>
                              {formatCurrency(result.bonus)}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Stack>

                  <TableContainer component={Paper}>
                    <Stack direction="row">
                      <Stack>
                        <Table>
                          <TableBody>
                            <TableRow>
                              <TableCell>Từ TK</TableCell>
                              <TableCell>{result.from_account_no}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Đến TK</TableCell>
                              <TableCell>{result.to_account_no}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </Stack>

                      <Stack>
                        <Table>
                          <TableBody>
                            <TableRow>
                              <TableCell>Số dư</TableCell>
                              <TableCell>
                                {formatCurrency(result.from_balance_amount)}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Số dư</TableCell>
                              <TableCell>
                                {formatCurrency(result.to_balance_amount)}
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </Stack>
                    </Stack>
                  </TableContainer>

                  <Stack>
                    <TableContainer component={Paper}>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell>Ngày tạo</TableCell>
                            <TableCell>
                              {formatDateTime(result.created)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Người tạo</TableCell>
                            <TableCell>{result.created_by}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Stack>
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
