import { stringify } from 'query-string';
import { useApi } from './api';

// const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePublicApi = () => useApi(IDENTITY_API_URL, false);
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
export const userServices = {
  // User.
  getCpanels: params => usePrivateApi().get(`usercpanels?${stringify(params)}`),
  checkPhone: p => usePrivateApi().post('users/check-phone', p),
  compactCpanels: () => usePrivateApi().get(`users/compact-cpanels`),
  createUser: p => usePrivateApi().post('users/create', p),
  filterUsers: params => usePrivateApi().get(`users?${stringify(params)}`),
  getById: p => usePrivateApi().get(`users/${p.id}`),
  getUserTypes: () => usePrivateApi().get('users/user-types'),
  login: p => usePublicApi().post('users/login', p),
  logout: () => usePrivateApi().post('users/logout'),
  self: () => usePrivateApi().get('users/self'),
  validToken: () => usePrivateApi().get('users/valid-token'),
  requestDeposit: p => usePrivateApi().post('users/deposit', p),
  requestBankDeposit: p => usePrivateApi().post('users/bank-deposit', p),
  getByPhone: p => usePrivateApi().get(`users/by-phone?${stringify(p)}`),
  resetPassword: p => usePrivateApi().put(`users/${p.id}/reset-password`, p),
  changeManage: p => usePrivateApi().put(`users/${p.id}/change-manage`, p),

  changeUserName: p => usePrivateApi().put(`users/${p.id}/user-name`, p),
  changeUserEmail: p => usePrivateApi().put(`users/${p.id}/mail/by-cpanel`, p),

  updateLockState: p => usePrivateApi().put(`users/${p.id}/lock`, p),

  // User-Message.
  deleteMessage: p =>
    usePrivateApi().delete(`users/delete-message?${stringify(p)}`),
  getMessagses: p => usePrivateApi().get('users/get-notifications', p),
  readMessage: p => usePrivateApi().put(`users/read-message?${stringify(p)}`),
  readAllMessages: () => usePrivateApi().put(`users/read-all-messages`),
  updateInfo: p => usePrivateApi().put(`users/${p.id}/self`, p),

  // User-Phone.
  addUserPhone: p => usePrivateApi().post(`users/${p.id}/phones`, p),
  deleteUserPhone: p =>
    usePrivateApi().delete(`users/${p.id}/phones?phone=${p.phone}`),
  getUserPhones: p => usePrivateApi().get(`users/${p.id}/phones`),
  setDefaultPhone: p => usePrivateApi().put(`users/${p.id}/phones`, p),

  // User-Role.
  addUserRole: p => usePrivateApi().post(`users/${p.id}/role`, p),
  deleteUserRole: p =>
    usePrivateApi().delete(`users/${p.id}/role?role_id=${p.role_id}`, p),
  getRolesByUserId: p =>
    usePrivateApi().get(
      `users/${p.id}/roles?keyword=${p.keyword}&offset=${p.offset}&limit=${p.limit}`
    ),

  // User-Setting.
  getSetting: () => usePrivateApi().get('users/get-setting'),
  updateSetting: p => usePrivateApi().put('users/update-setting', p),

  // User-Verification.
  deleteVerificationById: p =>
    usePrivateApi().delete(`user/${p.id}/verification`, p),
  editVerificationById: p =>
    usePrivateApi().put(`users/${p.id}/verification`, p),
  getVerificationById: p => usePrivateApi().get(`users/${p.id}/verification`),
  lookupCustomer: p => usePrivateApi().post('users/lookup-customer', p),
  getUserAccount: p => usePrivateApi().get(`users/account?${stringify(p)}`),
  getChangeUserType: p =>
    usePrivateApi().get(`users/change-user-type/${p.user_id}?${stringify(p)}`),
  changeUserType: p =>
    usePrivateApi().put(`users/change-user-type/${p.user_id}?${stringify(p)}`),
  getStatisticTransactionListing: p =>
    getTotalWrapper('users/statistic-transaction', p, '/listing'),
  getStatisticDebtListing: p =>
    getTotalWrapper('users/statistic-debt', p, '/listing'),
  phoneValid: p => usePrivateApi().post('users/phone-valid', p),
  updateUserCpanelCrmRole: p =>
    usePrivateApi().put(`usercpanels/${p.user_id}/update-crm-role-id`, p),
  getUserCpanelsInCrmRole: p =>
    usePrivateApi().get(`usercpanels/cpanels-in-crm-role?${stringify(p)}`),
  getUserCpanelsExceptCrmRole: p =>
    usePrivateApi().get(
      `usercpanels/all-cpanels-except-crm-role?${stringify(p)}`
    ),
  changeManageMulti: p => usePrivateApi().put(`users/change-manage-multi`, p)
};

async function getTotalWrapper(uri, p, path = '') {
  let totalResponse = {};
  if (p.total_only) {
    const { response } = await usePrivateApi().get(
      `${uri}/total?${stringify(p)}`
    );
    totalResponse = response;
  }
  const newP = { ...p };
  delete newP.total_only;
  const ret = await usePrivateApi().get(`${uri}${path}?${stringify(newP)}`);
  ret.response = { ...totalResponse, ...ret.response };
  return ret;
}
