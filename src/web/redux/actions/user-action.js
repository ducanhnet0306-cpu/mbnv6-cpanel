import { action, createRequestTypes, utilAction } from '.';
import { call, put, takeEvery } from '@redux-saga/core/effects';
import { api, menuServices, userServices } from 'services';
import { menuAction } from './menu-action';
import { resources } from 'resources';

export const userAction = {
  CLEAN_MESSAGE: 'USER_CLEAN_MESSAGE',
  cleanMessage: () => action(userAction.CLEAN_MESSAGE, {}),
  CLEAN_REQUEST_RESET_PASSWORD_MESSAGE:
    'USER_CLEAN_REQUEST_RESET_PASSWORD_MESSAGE',
  cleanRequestResetPasswordMessage: () =>
    action(userAction.CLEAN_REQUEST_RESET_PASSWORD_MESSAGE),

  CLEAN_CHANGE_MANAGE_MESSAGE: 'USER_CLEAN_CHANGE_MANAGE_MESSAGE',
  cleanMessageChangeManageMessage: () =>
    action(userAction.CLEAN_CHANGE_MANAGE_MESSAGE, {}),

  CLEAN_CHANGE_EMAIL_MESSAGE: 'USER_CLEAN_CHANGE_EMAIL_MESSAGE',
  cleanChangeEmailMessage: () =>
    action(userAction.CLEAN_CHANGE_EMAIL_MESSAGE, {}),

  CLEAN_UPDATE_INFO_MESSAGE: 'USER_CLEAN_UPDATE_INFO_MESSAGE',
  cleanUpdateInfoMessage: () =>
    action(userAction.CLEAN_UPDATE_INFO_MESSAGE, {}),

  CLOSE_DETAIL: 'USER_CLOSE_DETAIL',
  closeDetail: () => action(userAction.CLOSE_DETAIL, {}),

  OPEN_DETAIL: 'USER_OPEN_DETAIL',
  openDetail: () => action(userAction.OPEN_DETAIL, {}),

  TOGGLE_IMAGE: 'USER_TOGGLE_IMAGE',
  toggleImage: () => action(userAction.TOGGLE_IMAGE, {}),

  login: { ...createRequestTypes('USER_LOGIN') },
  logout: { ...createRequestTypes('USER_LOGOUT') },
  // SHOW_LOGIN: 'USER_SHOW_LOGIN',
  // showLogin: p => action(userAction.SHOW_LOGIN, { p, response: p }),
  NOTIFICATION: 'USER_NOTIFICATION',
  notification: (p, response) => action(user.NOTIFICATION, { p, response }),
  self: { ...createRequestTypes('USER_SELF') },
  savedFavorite: { ...createRequestTypes('USER_SAVED_FAVORITE') },
  removeFavorite: { ...createRequestTypes('USER_REMOVE_FAVORITE') },
  inboxes: {
    latest: { ...createRequestTypes('USER_INBOXES_LATEST') },
    markAsRead: { ...createRequestTypes('USER_INBOXES_MARK_AS_READ') },
    delete: { ...createRequestTypes('USER_INBOXES_DELETE') },
    deleteAll: { ...createRequestTypes('USER_INBOXES_DELETE_ALL') }
  },
  getSetting: { ...createRequestTypes('USER_GET_SETTING') },
  updateSetting: { ...createRequestTypes('USER_UPDATE_SETTING') },
  getById: { ...createRequestTypes('USER_GET_BY_ID') },
  updateInfo: { ...createRequestTypes('USER_UPDATE_INFO') },
  compactCpanels: { ...createRequestTypes('USER_COMPACT_CPANELS') },
  CLEAR_GET_BY_PHONE: 'USER_CLEAR_GET_BY_PHONE',
  clearGetByPhone: () => action(userAction.CLEAR_GET_BY_PHONE),
  getByPhone: { ...createRequestTypes('USER_GET_BY_PHONE') },
  resetPassword: { ...createRequestTypes('USER_RESET_PASSWORD') },
  changeManage: { ...createRequestTypes('USER_CHANGE_MANAGE') },

  changeUserName: { ...createRequestTypes('USER_CHANGE_USER_NAME') },
  changeUserEmail: { ...createRequestTypes('USER_CHANGE_USER_EMAIL') },

  // User management.
  filterUsers: { ...createRequestTypes('USER_FILTER_USERS') },
  getUserTypes: { ...createRequestTypes('USER_GET_USER_TYPES') },

  checkPhone: { ...createRequestTypes('USER_CHECK_PHONE') },
  CLEAR_CHECK_PHONE: 'USER_CLEAR_CHECK_PHONE',
  clearCheckPhone: () => action(userAction.CLEAR_CHECK_PHONE),
  createUser: { ...createRequestTypes('USER_CREATE_USER') },
  getCpanels: { ...createRequestTypes('USER_GET_CPANELS') },
  // User's phones.
  CLEAR_MESSAGE_UPDATE_PHONE: 'USER_CLEAR_MESSAGE_UPDATE_PHONE',
  clearUpdateMessagePhone: () => action(userAction.CLEAR_MESSAGE_UPDATE_PHONE),
  getUserPhones: { ...createRequestTypes('USER_GET_PHONES') },
  addUserPhone: { ...createRequestTypes('USER_ADD_PHONE') },
  setDefaultPhone: { ...createRequestTypes('USER_SET_DEFAULT_PHONE') },
  deleteUserPhone: { ...createRequestTypes('USER_DELETE_PHONE') },

  lookupCustomer: {
    ...createRequestTypes('USER_VERIFICATION_LOOKUP')
  },
  getVerificationById: {
    ...createRequestTypes('USER_VERIFICATION_GET_BY_ID')
  },
  editVerificationById: {
    ...createRequestTypes('USER_VERIFICATION_EDIT_BY_ID')
  },
  deleteVerificationById: {
    ...createRequestTypes('USER_VERIFICATION_DELETE_BY_ID')
  },
  requestDeposit: { ...createRequestTypes('USER_REQUEST_DEPOSIT') },
  CLEAR_REQUEST_DEPOSIT: 'USER_CLEAR_REQUEST_DEPOSIT',
  clearRequestDeposit: () => action(userAction.CLEAR_REQUEST_DEPOSIT),
  CLEAR_REQUEST_DEPOSIT_MESSAGE: 'USER_CLEAR_REQUEST_DEPOSIT_MESSAGE',
  clearRequestDepositMessage: () =>
    action(userAction.CLEAR_REQUEST_DEPOSIT_MESSAGE),

  requestBankDeposit: { ...createRequestTypes('USER_REQUEST_BANK_DEPOSIT') },
  CLEAR_REQUEST_BANK_DEPOSIT: 'USER_CLEAR_REQUEST_BANK_DEPOSIT',
  clearRequestBankDeposit: () => action(userAction.CLEAR_REQUEST_BANK_DEPOSIT),
  CLEAR_REQUEST_BANK_DEPOSIT_MESSAGE: 'USER_CLEAR_REQUEST_BANK_DEPOSIT_MESSAGE',
  clearRequestBankDepositMessage: () =>
    action(userAction.CLEAR_REQUEST_BANK_DEPOSIT_MESSAGE),

  clearMyState: { type: 'USER_CLEAR_MY_STATE' },

  getUserAccount: {
    ...createRequestTypes('GET_USER_ACCOUNT')
  },
  getChangeUserType: { ...createRequestTypes('USER_GET_CHANGE_USER_TYPE') },
  changeUserType: { ...createRequestTypes('USER_CHANGE_USER_TYPE') },
  CLEAR_CHANGE_USER_TYPE_MSG: 'USER_CLEAR_CHANGE_USER_TYPE_MSG',
  clearChangeUserTypeMsg: () => action(userAction.CLEAR_CHANGE_USER_TYPE_MSG),
  CLEAR_GET_CHANGE_USER_TYPE: 'USER_CLEAR_GET_CHANGE_USER_TYPE',
  clearGetChangeUserType: () => action(userAction.CLEAR_GET_CHANGE_USER_TYPE),

  getStatisticTransactionListing: {
    ...createRequestTypes('USER_GET_STATISTIC_TRANSACTION_LISTING')
  },
  getStatisticDebtListing: {
    ...createRequestTypes('USER_GET_STATISTIC_DEBT_LISTING')
  },

  resetState: { type: 'USER_INIT' },

  phoneValid: { ...createRequestTypes('USER_PHONE_VALID') },
  CLEAR_PHONE_VALID: 'USER_CLEAR_PHONE_VALID',
  clearPhoneValid: () => action(userAction.CLEAR_PHONE_VALID),

  updateLockState: {
    ...createRequestTypes('USER_UPDATE_LOCK_STATE')
  },

  changeManageMulti: {
    ...createRequestTypes('USER_CHANGE_MANAGE_MULTI')
  },

  CLEAR_UPDATE_LOCK_STATE_MSG: 'USER_CLEAR_UPDATE_LOCK_STATE_MSG',
  clearUpdateLockStateMsg: () => action(userAction.CLEAR_UPDATE_LOCK_STATE_MSG),
  updateUserCpanelCrmRole: {
    ...createRequestTypes('USER_UPDATE_USERCPANEL_CRM_ROLE')
  },
  CLEAN_UPDATE_CPANEL_CRM_ROLE_MESSAGE:
    'USER_CLEAN_UPDATE_CPANEL_CRM_ROLE_MESSAGE',
  cleanUpdateCpanelCrmRoleMessage: () =>
    action(userAction.CLEAN_UPDATE_CPANEL_CRM_ROLE_MESSAGE),

  CLEAR_MESSAGE_USER_FILTER_USERS: 'CLEAR_MESSAGE_USER_FILTER_USERS',
  clearMessageFilterUsers: () =>
    action(userAction.CLEAR_MESSAGE_USER_FILTER_USERS),

  SET_LOADING_SCREEN: 'SET_LOADING_SCREEN',
  setLoading: () => action(userAction.SET_LOADING_SCREEN),
  CLEAR_LOADING_SCREEN: 'CLEAR_LOADING_SCREEN',
  clearLoading: () => action(userAction.CLEAR_LOADING_SCREEN),

  saga: {
    *watchAll() {
      const saga = userAction.saga;
      const items = [
        saga.watchFilterUsers,
        saga.watchGetUserTypes,
        saga.watchGetCpanels,
        saga.watchCheckPhone,
        saga.watchCreateUser,
        saga.watchGetById,
        saga.updateInfo,
        saga.getUserPhones,
        saga.addUserPhone,
        saga.setDefaultPhone,
        saga.deleteUserPhone,
        saga.watchCreateUser,
        saga.watchLookupCustomer,
        saga.watchGetVerificationById,
        saga.watchEditVerificationById,
        saga.watchDeleteVerificationById,
        saga.watchRequestDeposit,
        saga.watchRequestBankDeposit,
        saga.watchGetByPhone,
        saga.watchResetPassword,
        saga.watchLogin,
        saga.watchLogout,
        saga.watchGetCompactCpanel,
        saga.watchChangeManage,
        saga.watchSelf,
        saga.watchChangeUserName,
        saga.watchGetUserAccount,
        saga.watchChangeUserEmail,
        saga.watchGetChangeUserType,
        saga.watchChangeUserType,
        saga.watchGetStatisticTransactionListing,
        saga.watchGetStatisticDebtListing,
        saga.watchPhoneValid,
        saga.watchUpdateLockState,
        saga.watchUpdateUserCpanelCrmRole,
        saga.watchChangeManageMulti
      ];
      yield utilAction.watchAll(items);
    },

    *watchFilterUsers() {
      yield takeEvery(userAction.filterUsers.REQUEST, filterUsers);
    },

    *watchGetUserTypes() {
      yield takeEvery(userAction.getUserTypes.REQUEST, getUserTypes);
    },

    *watchGetCpanels() {
      yield takeEvery(userAction.getCpanels.REQUEST, getCpanels);
    },

    *watchCheckPhone() {
      yield takeEvery(userAction.checkPhone.REQUEST, checkPhone);
    },

    *watchCreateUser() {
      yield takeEvery(userAction.createUser.REQUEST, createUser);
    },

    *watchGetById() {
      yield takeEvery(userAction.getById.REQUEST, getById);
    },

    *updateInfo() {
      yield takeEvery(userAction.updateInfo.REQUEST, updateInfo);
    },

    *getUserPhones() {
      yield takeEvery(userAction.getUserPhones.REQUEST, getUserPhones);
    },

    *addUserPhone() {
      yield takeEvery(userAction.addUserPhone.REQUEST, addUserPhone);
    },

    *setDefaultPhone() {
      yield takeEvery(userAction.setDefaultPhone.REQUEST, setDefaultPhone);
    },

    *deleteUserPhone() {
      yield takeEvery(userAction.deleteUserPhone.REQUEST, deleteUserPhone);
    },

    *watchLookupCustomer() {
      yield takeEvery(userAction.lookupCustomer.REQUEST, lookupCustomer);
    },

    *watchGetVerificationById() {
      yield takeEvery(
        userAction.getVerificationById.REQUEST,
        getVerificationById
      );
    },

    *watchEditVerificationById() {
      yield takeEvery(
        userAction.editVerificationById.REQUEST,
        editVerificationById
      );
    },

    *watchDeleteVerificationById() {
      yield takeEvery(
        userAction.deleteVerificationById.REQUEST,
        deleteVerificationById
      );
    },

    *watchRequestDeposit() {
      yield takeEvery(userAction.requestDeposit.REQUEST, requestDeposit);
    },

    *watchRequestBankDeposit() {
      yield takeEvery(
        userAction.requestBankDeposit.REQUEST,
        requestBankDeposit
      );
    },

    *watchGetByPhone() {
      yield takeEvery(userAction.getByPhone.REQUEST, getByPhone);
    },

    *watchResetPassword() {
      yield takeEvery(userAction.resetPassword.REQUEST, resetPassword);
    },

    *watchLogin() {
      yield takeEvery(userAction.login.REQUEST, login);
    },
    *watchLogout() {
      yield takeEvery(userAction.logout.REQUEST, logout);
    },
    *watchGetCompactCpanel() {
      yield takeEvery(userAction.compactCpanels.REQUEST, getCompactCpanels);
    },
    *watchChangeManage() {
      yield takeEvery(userAction.changeManage.REQUEST, changeManage);
    },
    *watchSelf() {
      yield takeEvery(userAction.self.REQUEST, self);
    },
    *watchChangeUserName() {
      yield takeEvery(userAction.changeUserName.REQUEST, changeUserName);
    },
    *watchGetUserAccount() {
      yield takeEvery(userAction.getUserAccount.REQUEST, getUserAccount);
    },
    *watchChangeUserEmail() {
      yield takeEvery(userAction.changeUserEmail.REQUEST, changeUserEmail);
    },
    *watchGetChangeUserType() {
      yield takeEvery(userAction.getChangeUserType.REQUEST, getChangeUserType);
    },
    *watchChangeUserType() {
      yield takeEvery(userAction.changeUserType.REQUEST, changeUserType);
    },
    *watchGetStatisticTransactionListing() {
      yield takeEvery(
        userAction.getStatisticTransactionListing.REQUEST,
        getStatisticTransactionListing
      );
    },
    *watchGetStatisticDebtListing() {
      yield takeEvery(
        userAction.getStatisticDebtListing.REQUEST,
        getStatisticDebtListing
      );
    },
    *watchPhoneValid() {
      yield takeEvery(userAction.phoneValid.REQUEST, phoneValid);
    },
    *watchUpdateLockState() {
      yield takeEvery(userAction.updateLockState.REQUEST, updateLockState);
    },

    *watchUpdateUserCpanelCrmRole() {
      yield takeEvery(
        userAction.updateUserCpanelCrmRole.REQUEST,
        updateUserCpanelCrmRole
      );
    },
    *watchChangeManageMulti() {
      yield takeEvery(userAction.changeManageMulti.REQUEST, changeManageMulti);
    }
  }
};

const filterUsers = utilAction.bind(
  userAction.filterUsers,
  userServices.filterUsers
);

const getUserTypes = utilAction.bind(
  userAction.getUserTypes,
  userServices.getUserTypes
);

const getCpanels = utilAction.bind(
  userAction.getCpanels,
  userServices.getCpanels
);

const checkPhone = utilAction.bind(
  userAction.checkPhone,
  userServices.checkPhone
);

const createUser = utilAction.bind(
  userAction.createUser,
  userServices.createUser
);

const getById = utilAction.bind(userAction.getById, userServices.getById);

const updateInfo = utilAction.bind(
  userAction.updateInfo,
  userServices.updateInfo
);

const getUserPhones = utilAction.bind(
  userAction.getUserPhones,
  userServices.getUserPhones
);

const addUserPhone = utilAction.bind(
  userAction.addUserPhone,
  userServices.addUserPhone
);

const setDefaultPhone = utilAction.bind(
  userAction.setDefaultPhone,
  userServices.setDefaultPhone
);

const deleteUserPhone = utilAction.bind(
  userAction.deleteUserPhone,
  userServices.deleteUserPhone
);

const lookupCustomer = utilAction.bind(
  userAction.lookupCustomer,
  userServices.lookupCustomer
);

const getVerificationById = utilAction.bind(
  userAction.getVerificationById,
  userServices.getVerificationById
);

const editVerificationById = utilAction.bind(
  userAction.editVerificationById,
  userServices.editVerificationById
);

const deleteVerificationById = utilAction.bind(
  userAction.deleteVerificationById,
  userServices.deleteVerificationById
);

const requestDeposit = utilAction.bind(
  userAction.requestDeposit,
  userServices.requestDeposit
);

const requestBankDeposit = utilAction.bind(
  userAction.requestBankDeposit,
  userServices.requestBankDeposit
);

const getByPhone = utilAction.bind(
  userAction.getByPhone,
  userServices.getByPhone
);

const resetPassword = utilAction.bind(
  userAction.resetPassword,
  userServices.resetPassword
);

const getUserAccount = utilAction.bind(
  userAction.getUserAccount,
  userServices.getUserAccount
);

function* login(p) {
  const { response, success } = yield call(userServices.login, p);
  if (success) {
    const token = response.access_token;
    api.addCache('token', token);

    const validToken = yield call(userServices.validToken);

    if (validToken.success && validToken.response?.is_cpanel) {
      yield put(userAction.login.success(p, { token, reloadAfterLogin: true }));
    } else if (validToken.response?.is_cpanel === false) {
      yield put(
        userAction.login.failure(p, { message: resources.auth.forbidden })
      );
    } else {
      yield put(userAction.login.failure(p, response));
    }
  } else {
    yield put(userAction.login.failure(p, response));
  }
}

function* logout() {
  const { response, success } = yield call(userServices.logout);
  if (success) {
    api.removeCache('token');
    yield put(userAction.logout.success());
  } else {
    yield put(userAction.logout.failure({}, response));
  }
}

// Generator gọi các api cần thiết cho user đang đăng nhập.
function* actionsAfterLogin() {
  yield call(getSelf);
  yield call(getCompactCpanels);
  yield call(getMenu);
}

const getSelf = utilAction.bind(userAction.self, userServices.self);

const getCompactCpanels = utilAction.bind(
  userAction.compactCpanels,
  userServices.compactCpanels
);

const getMenu = utilAction.bind(
  menuAction.getMenuCpanelSelf,
  menuServices.getMenuCpanelSelf
);

const changeManage = utilAction.bind(
  userAction.changeManage,
  userServices.changeManage
);

const self = utilAction.bind(userAction.self, userServices.self);

const changeUserName = utilAction.bind(
  userAction.changeUserName,
  userServices.changeUserName
);

const changeUserEmail = utilAction.bind(
  userAction.changeUserEmail,
  userServices.changeUserEmail
);

const getChangeUserType = utilAction.bind(
  userAction.getChangeUserType,
  userServices.getChangeUserType
);

const changeUserType = utilAction.bind(
  userAction.changeUserType,
  userServices.changeUserType
);

const getStatisticTransactionListing = utilAction.bind(
  userAction.getStatisticTransactionListing,
  userServices.getStatisticTransactionListing
);

const getStatisticDebtListing = utilAction.bind(
  userAction.getStatisticDebtListing,
  userServices.getStatisticDebtListing
);

const phoneValid = utilAction.bind(
  userAction.phoneValid,
  userServices.phoneValid
);

const updateLockState = utilAction.bind(
  userAction.updateLockState,
  userServices.updateLockState
);

const updateUserCpanelCrmRole = utilAction.bind(
  userAction.updateUserCpanelCrmRole,
  userServices.updateUserCpanelCrmRole
);

const changeManageMulti = utilAction.bind(
  userAction.changeManageMulti,
  userServices.changeManageMulti
);
