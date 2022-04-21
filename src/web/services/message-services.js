import { usePickerState } from '@mui/lab/internal/pickers/hooks/usePickerState';
import { stringify } from 'query-string';
import useApi from './api';

const MAIL_API_URL = process.env.MAIL_API_URL + '/mail/v1/';
const usePrivateApi = useApi(MAIL_API_URL, true);

export const messageServices = {
  getMessages: p => usePrivateApi().get(`messages?${stringify(p)}`),
  enableMessage: p =>
    usePrivateApi().put(`messages/${p.id}/enabled`, {
      is_enabled: p.is_enabled
    }),
  deleteMessage: p => usePickerState().delete(`messages/${p.id}`)
};
