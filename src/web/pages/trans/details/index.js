import { useEffect } from 'react';
import {
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { MainContent } from 'components/layout/common';
import { transAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

const columns = [
  {
    Header: 'Mã GD',
    accessor: 'tran_code',
    width: 50
  },
  {
    Header: 'Ngày GD',
    accessor: 'tran_date',
    width: 50
  },
  {
    Header: 'Ngày NH',
    accessor: 'bank_date',
    width: 50
  },
  {
    Header: 'Mã ngân hàng',
    accessor: 'bank_code',
    width: 50
  },
  {
    Header: 'Loại GD',
    accessor: 'tran_type',
    width: 50
  },
  {
    Header: 'Từ TK',
    accessor: 'from_account_no',
    width: 50
  },
  {
    Header: 'Đến TK',
    accessor: 'to_account_no',
    width: 50
  },
  {
    Header: 'Mã HĐ',
    accessor: 'invoice_code',
    width: 50
  },
  {
    Header: 'Kênh GD',
    accessor: 'paygate_name',
    width: 50
  },
  {
    Header: 'Số tiền',
    accessor: 'total',
    width: 50
  },
  {
    Header: 'TKC',
    accessor: 'amount',
    width: 50
  },
  {
    Header: 'Khuyến mãi',
    accessor: 'bonus',
    width: 50
  },
  {
    Header: 'Diễn giải',
    accessor: 'description',
    width: 50
  },
  {
    Header: 'Đã xuất VAT',
    accessor: 'is_vat',
    width: 50
  },
  {
    Header: 'Đã hoàn tiền',
    accessor: 'is_refunded',
    width: 50
  },
  {
    Header: 'Số dư từ TK',
    accessor: 'from_balance_amount',
    width: 50
  },
  {
    Header: 'Số dư đến TK',
    accessor: 'to_balance_amount',
    width: 50
  },
  {
    Header: 'Ngày tạo',
    accessor: 'created',
    width: 50
  },
  {
    Header: 'Người tạo',
    accessor: 'created_by',
    width: 50
  }
];

const GetTransaction = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getTransaction: { result, message }
  } = useSelector(state => state.trans);

  // Effects.
  useEffect(() => {
    // First load/Redirect to/Refresh page, hash is available for routing.
    const id = parse(location.hash, { parseNumbers: true });

    GetTransaction(id);
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const GetTransaction = id => {
    dispatch(transAction.getTransaction.request(id));
  };

  // Render.
  return (
    <MainContent>
      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <h1>Chi tiết giao dịch</h1>

        <Button variant="contained" onClick={() => router.back()}>
          Back
        </Button>
      </Stack>

      <br />

      {result && (
        <Table>
          <TableBody>
            {columns.map(x => (
              <TableRow key={x.accessor}>
                <TableCell>{x.Header}</TableCell>
                <TableCell>
                  <>{result[`${x.accessor}`]}</>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </MainContent>
  );
};

export default GetTransaction;
