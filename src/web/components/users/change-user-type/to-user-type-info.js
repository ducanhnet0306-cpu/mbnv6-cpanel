import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup
} from '@mui/material';
import { useEffect, useState } from 'react';
import { defaultDateFormat, formatDateTime, formatNumber } from 'utils';
import { ChangeUserTypeTable } from './styles';

const ToUserTypeInfo = ({ open, data, onClose, onConfirm }) => {
  const { from_type, to_type, fee, is_upgrade } = data || {};

  const [agreeChargeFee, setAgreeChargeFee] = useState(false);

  useEffect(() => {
    // Reset data.
    setAgreeChargeFee(false);
  }, [data]);

  return (
    <Dialog open={open} fullWidth onClose={onClose}>
      <DialogTitle>Thông tin đổi gói</DialogTitle>
      <DialogContent>
        <ChangeUserTypeTable>
          <table cellSpacing="0" cellPadding="0">
            <thead>
              <tr>
                <th align="left">Thông tin</th>
                <th align="left">Đang sử dụng</th>
                <th align="left">Gói mới</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tên thành viên</td>
                <td>{from_type?.name}</td>
                <td>{to_type?.name}</td>
              </tr>
              <tr>
                <td>Hạn sử dụng tiền</td>
                <td>
                  {formatDateTime(
                    from_type?.account_expired_at,
                    defaultDateFormat
                  )}
                </td>
                <td>
                  {formatDateTime(
                    to_type?.account_expired_at,
                    defaultDateFormat
                  )}
                </td>
              </tr>
              <tr>
                <td>Hạn sử dụng dịch vụ</td>
                <td>
                  {formatDateTime(
                    from_type?.service_expired_at,
                    defaultDateFormat
                  )}
                </td>
                <td>
                  {formatDateTime(
                    to_type?.service_expired_at,
                    defaultDateFormat
                  )}
                </td>
              </tr>
              <tr>
                <td>Phí chuyển đổi</td>
                <td></td>
                <td>
                  {fee > 0 && (
                    <span style={{ color: 'red' }}>
                      {formatNumber(fee || 0)}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td>Tài khoản chính</td>
                <td>{formatNumber(from_type?.amount || 0)}</td>
                <td>{formatNumber(to_type?.amount || 0)}</td>
              </tr>
              <tr>
                <td>Khuyến mãi</td>
                <td>{formatNumber(from_type?.bonus1 || 0)}</td>
                <td>{formatNumber(to_type?.bonus1 || 0)}</td>
              </tr>
            </tbody>
          </table>

          {!is_upgrade && (
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={agreeChargeFee}
                    onChange={e => setAgreeChargeFee(e.target.checked)}
                  />
                }
                label="Đồng ý mất phí chuyển đổi và hạ cấp thành viên"
              />
            </FormGroup>
          )}
        </ChangeUserTypeTable>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onConfirm}
          disabled={is_upgrade ? false : !agreeChargeFee}
        >
          Xác nhận
        </Button>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};

export { ToUserTypeInfo };
