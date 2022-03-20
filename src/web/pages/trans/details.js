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

const data = [
  {
    Header: 'Mã GD',
    accessor: 'code'
  },
  {
    Header: 'Ngày GD',
    accessor: 'tran_date'
  },
  {
    Header: 'Ngày NH',
    accessor: 'bank_date'
  },
  {
    Header: 'Mã ngân hàng',
    accessor: 'bank_code'
  },
  {
    Header: 'Loại GD',
    accessor: 'tran_type_id'
  },
  {
    Header: 'Từ TK',
    accessor: 'from_account_no'
  },
  {
    Header: 'Đến TK',
    accessor: 'to_account_no'
  },
  {
    Header: 'Mã HĐ',
    accessor: 'invoice_code'
  },
  {
    Header: 'Kênh GD',
    accessor: 'paygate_id'
  },
  {
    Header: 'Số tiền',
    accessor: 'total'
  },
  {
    Header: 'TKC',
    accessor: 'amount'
  },
  {
    Header: 'Khuyến mãi',
    accessor: 'bonus'
  },
  {
    Header: 'Diễn giải',
    accessor: 'description'
  },
  {
    Header: 'Đã xuất VAT',
    accessor: 'is_vat'
  },
  {
    Header: 'Đã hoàn tiền',
    accessor: 'is_refunded'
  },
  {
    Header: 'Số dư từ TK',
    accessor: 'from_balance_amount'
  },
  {
    Header: 'Số dư đến TK',
    accessor: 'to_balance_amount'
  },
  {
    Header: 'Ngày tạo',
    accessor: 'created'
  },
  {
    Header: 'Người tạo',
    accessor: 'created_by'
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
            {data.map(x => (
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
