import { RenderIsActive } from 'components/common';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { formatCurrency, formatDateTime } from 'utils';
import { getSourceName, getTranTypesName } from 'utils/util';
import { paygateAction } from 'redux/actions';

const site_id = Number.parseInt(process.env.SITE_ID) || 1;

export const TranResult = tran => {
  const dispatch = useDispatch();
  const {
    getWalletPaygate: { result }
  } = useSelector(state => state.paygate);

  useEffect(() => {
    dispatch(paygateAction.getWalletPaygate.request({ id: tran.paygate_id }));
  }, [tran]);

  return (
    <table cellSpacing={20}>
      <tbody>
        <tr>
          <td>Id</td>
          <td>{tran.id}</td>
        </tr>
        <tr>
          <td>Mã giao dịch</td>
          <td>{tran.code}</td>
        </tr>
        <tr>
          <td>Trang</td>
          <td>{tran.site_id === site_id ? 'muaban.net' : 'mogi.vn'}</td>
        </tr>
        <tr>
          <td>parent_id</td>
          <td>{tran.parent_id}</td>
        </tr>
        <tr>
          <td>refund_id</td>
          <td>{tran.refund_id}</td>
        </tr>
        <tr>
          <td>Mã nguồn (source_id)</td>
          <td>{getSourceName(tran.source_id)}</td>
        </tr>
        <tr>
          <td>Mã cổng thanh toán</td>
          <td>{result.name}</td>
        </tr>
        <tr>
          <td>Mã loại giao dịch</td>
          <td>{getTranTypesName(tran.tran_type_id)}</td>
        </tr>
        <tr>
          <td>Thời gian giao dịch</td>
          <td>{formatDateTime(tran.tran_date)}</td>
        </tr>
        <tr>
          <td>Mã tài khoản nguồn</td>
          <td>{tran.from_account_id}</td>
        </tr>
        <tr>
          <td>Số tài khoản nguồn</td>
          <td>{tran.from_account_no}</td>
        </tr>
        <tr>
          <td>Mã tài khoản đích</td>
          <td>{tran.to_account_id}</td>
        </tr>
        <tr>
          <td>Số tài khoản đích</td>
          <td>{tran.to_account_no}</td>
        </tr>
        <tr>
          <td>Mã hóa đơn</td>
          <td>{tran.invoice_code}</td>
        </tr>
        <tr>
          <td>Tổng</td>
          <td>{formatCurrency(tran.total)}</td>
        </tr>
        <tr>
          <td>Số tiền</td>
          <td>{formatCurrency(tran.amount)}</td>
        </tr>
        <tr>
          <td>Khuyến mãi</td>
          <td>{formatCurrency(tran.bonus)}</td>
        </tr>
        <tr>
          <td>Số dư của tài khoản nguồn</td>
          <td>{formatCurrency(tran.from_balance_amount)}</td>
        </tr>
        <tr>
          <td>Khuyến mãi của tài khoản nguồn</td>
          <td>{formatCurrency(tran.from_balance_bonus)}</td>
        </tr>
        <tr>
          <td>Số dư của tài khoản đích</td>
          <td>{formatCurrency(tran.to_balance_amount)}</td>
        </tr>
        <tr>
          <td>Khuyến mãi của tài khoản đích</td>
          <td>{formatCurrency(tran.to_balance_bonus)}</td>
        </tr>
        <tr>
          <td>Mô tả</td>
          <td>{tran.description}</td>
        </tr>
        <tr>
          <td>Trạng thái</td>
          <td>{tran.status}</td>
        </tr>
        <tr>
          <td>Hoàn thành</td>
          <td>
            <RenderIsActive cell={{ value: tran.is_completed }} />
          </td>
        </tr>
        <tr>
          <td>Xác thực giao dịch</td>
          <td>
            <RenderIsActive cell={{ value: tran.is_validated }} />
          </td>
        </tr>
        <tr>
          <td>Hủy giao dịch</td>
          <td>
            <RenderIsActive cell={{ value: tran.is_refunded }} />
          </td>
        </tr>
        <tr>
          <td>Đã xuất hóa đơn GTGT (VAT)</td>
          <td>
            <RenderIsActive cell={{ value: tran.is_vat }} />
          </td>
        </tr>
        <tr>
          <td>Người thực hiện</td>
          <td>{tran.created_by}</td>
        </tr>
        <tr>
          <td>Thời gian tạo</td>
          <td>{formatDateTime(tran.created)}</td>
        </tr>
        <tr>
          <td>Thời gian cập nhật</td>
          <td>{formatDateTime(tran.updated)}</td>
        </tr>
      </tbody>
    </table>
  );
};
