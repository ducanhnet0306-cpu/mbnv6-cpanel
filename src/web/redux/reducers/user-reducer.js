import {
  addIndex,
  genderBinder,
  nameBinder,
  DEFAULT_MSG,
  MSG_TYPES
} from 'utils';
import { cdn, userAction } from 'redux/actions';
import { resources } from 'resources';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  getStatisticTransactionListing: { ...apiState },
  getStatisticDebtListing: { ...apiState },
  changeManageMulti: { ...apiState },

  isFirstLoad: true,
  isReload: false,
  loading: false,
  open: false,
  message: { type: null, content: null },
  roles: [],
  setting: {},
  user_uid: null,
  id: 0,
  self: {},
  token: null,
  show_login: false,
  is_login: false,
  phone: '',

  compactCpanelIds: [],
  compactCpanels: [],
  getById: { loading: false, user: undefined, forbidden: false },
  updateInfo: { loading: false, message: { type: null, content: '' } },

  filteredUser: {
    users: [],
    hasNext: false,
    loading: false,
    error: undefined
  },

  userType: {
    userTypes: [],
    error: undefined
  },

  cpanel: {
    cpanels: [],
    total: 0
  },

  lookupCustomer: {
    items: [],

    // POST /users/lookup-customer's params
    code: '',
    code_type: 'idcard'
  },

  verificationDetail: {
    open: false,
    toggleImages: false,
    detail: {}
  },

  checkPhone: { loading: false, response: undefined, error: undefined },
  createUser: { loading: false, user: undefined, error: undefined },

  getUserPhones: { loading: false, phones: [], message: { ...DEFAULT_MSG } },
  setDefaultPhone: { loading: false, message: { ...DEFAULT_MSG } },
  deleteUserPhone: { loading: false, message: { ...DEFAULT_MSG } },
  addUserPhone: { loading: false, message: { ...DEFAULT_MSG } },

  requestDeposit: {
    response: undefined,
    message: { ...DEFAULT_MSG }
  },
  requestBankDeposit: {
    response: undefined,
    message: { ...DEFAULT_MSG }
  },
  getByPhone: {
    loading: false,
    user: undefined,
    message: { ...DEFAULT_MSG }
  },

  resetPassword: {
    loading: false,
    response: undefined,
    message: { type: null, content: null }
  },
  changeManage: {
    loading: false,
    response: undefined,
    message: { type: null, content: null }
  },

  getUserAccount: {
    message: { ...DEFAULT_MSG },
    userAccount: {}
  },

  changeUserName: { ...apiState },
  changeUserEmail: { ...apiState },
  getChangeUserType: { resp: null, message: { ...DEFAULT_MSG } },
  changeUserType: { loading: false, message: { ...DEFAULT_MSG } },
  phoneValid: { loading: false, message: { ...DEFAULT_MSG } },

  updateLockState: { loading: false, message: { ...DEFAULT_MSG } },
  updateUserCpanelCrmRole: { loading: false, message: { ...DEFAULT_MSG } },
  reloadAfterLogin: false
};
const user = userAction;

function userReducer(state = initialState, action) {
  const p = action.p || {};
  const resp = action.response || {};
  const error = action.error || resources.generalError;

  let { type, response } = action;

  switch (type) {
    // Login.
    case user.login.REQUEST: {
      return {
        ...state,
        is_login: false,
        token: null,
        message: { ...DEFAULT_MSG },
        reloadAfterLogin: false
      };
    }
    case user.login.SUCCESS: {
      const { token } = resp;
      return {
        ...state,
        is_login: true,
        token,
        reloadAfterLogin: resp.reloadAfterLogin
      };
    }
    case user.login.FAILURE: {
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error.message }
      };
    }

    // Logout.
    case user.logout.SUCCESS: {
      return { ...initialState };
    }

    // Self.
    case user.self.SUCCESS: {
      const { id, user_uid, phone } = resp;
      return { ...state, id, user_uid, phone, self: resp };
    }

    case user.self.REQUEST: {
      return { ...state, ...{ loading: true } };
    }
    case user.self.FAILURE: {
      return { ...state, ...{ loading: false } };
    }

    case user.SHOW_LOGIN: {
      return { ...state, show_login: resp };
    }

    // upload:begin
    case cdn.uploadAvatar.REQUEST: {
      return { ...state, ...{ loading: true } };
    }
    case cdn.uploadAvatar.SUCCESS: {
      return { ...state, ...{ loading: false } };
    }
    case cdn.uploadAvatar.FAILURE: {
      return { ...state, ...{ loading: false } };
    }
    // upload:end

    // setting:begin
    case user.getSetting.REQUEST: {
      return { ...state, loading: true };
    }
    case user.getSetting.SUCCESS: {
      return { ...state, loading: false, setting: resp || {} };
    }
    case user.getSetting.FAILURE: {
      return { ...state, loading: false, setting: { error: action.error } };
    }
    case user.updateSetting.REQUEST: {
      let setting = { ...state.setting, ...action.p };
      return { ...state, setting };
    }
    // setting:end

    case user.compactCpanels.SUCCESS: {
      let ids = {};
      resp.forEach(x => (ids[x.id] = x));
      return { ...state, compactCpanels: resp, compactCpanelIds: ids };
    }
    // lock/ unlock user
    case user.updateLockState.REQUEST: {
      return {
        ...state,
        updateLockState: {
          ...initialState.updateLockState,
          loading: true
        }
      };
    }
    case user.updateLockState.SUCCESS: {
      return {
        ...state,
        updateLockState: {
          message: {
            content: resp.message,
            type: MSG_TYPES.SUCCESS
          },
          loading: false
        }
      };
    }
    case user.updateLockState.FAILURE: {
      return {
        ...state,
        updateLockState: {
          message: {
            content: error.message,
            type: MSG_TYPES.ERROR
          },
          loading: false
        }
      };
    }
    // Get user info.
    case user.getById.REQUEST:
      return {
        ...state,
        getById: {
          ...state.getById,
          loading: true,
          user: undefined,
          forbidden: false
        },
        refesh: false
      };
    case user.getById.SUCCESS: {
      return {
        ...state,
        getById: {
          ...state.getById,
          loading: false,
          user: resp,
          forbidden: false
        }
      };
    }
    case user.getById.FAILURE:
      let { code } = error;
      return {
        ...state,
        getById: {
          ...state.getById,
          loading: false,
          forbidden: code === 'forbidden' ? true : false
        }
      };

    // Update user info.
    case user.updateInfo.REQUEST:
      return {
        ...state,
        updateInfo: {
          ...state.updateInfo,
          loading: true,
          message: { type: null, content: '' }
        }
      };
    case user.updateInfo.SUCCESS:
      return {
        ...state,
        updateInfo: {
          ...state.updateInfo,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case user.updateInfo.FAILURE:
      return {
        ...state,
        updateInfo: {
          ...state.updateInfo,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    case user.CLEAN_UPDATE_INFO_MESSAGE: {
      return {
        ...state,
        updateInfo: {
          ...initialState.updateInfo
        }
      };
    }

    // cpanels.
    case user.filterUsers.REQUEST:
      return {
        ...state,
        filteredUser: {
          ...state.filteredUser,
          users: [],
          loading: true,
          error: undefined
        }
      };
    case user.filterUsers.SUCCESS: {
      // Add 'index' property.
      const { p } = action;
      const users = resp.cpanels.map((user, index) => ({
        ...user,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        filteredUser: {
          ...state.filteredUser,
          users,
          hasNext: resp.has_next,
          loading: false,
          error: undefined
        }
      };
    }
    case user.filterUsers.FAILURE:
      return {
        ...state,
        filteredUser: {
          ...state.filteredUser,
          users: [],
          loading: false,
          error: action.error
        }
      };

    // Cpanels
    case user.getCpanels.REQUEST:
      return {
        ...state
      };

    case user.getCpanels.SUCCESS:
      return {
        ...state,
        cpanel: {
          ...state.cpanel,
          cpanels: resp.cpanels,
          total: resp.total
        }
      };

    case user.getCpanels.FAILURE:
      return {
        ...state,
        cpanel: {
          ...state.cpanel,
          cpanels: [],
          total: 0
        }
      };

    // User types.
    case user.getUserTypes.REQUEST:
      return { ...state };
    case user.getUserTypes.SUCCESS: {
      // Mapping giá trị cho component.
      const userTypes = resp.map(item => ({
        id: item.user_types.id,
        name: item.user_types.name
      }));
      return { ...state, userType: { userTypes, error: undefined } };
    }
    case user.getUserTypes.FAILURE:
      return {
        ...state,
        userType: { ...state.userType, error: action.error }
      };

    // Check phone.
    case user.checkPhone.REQUEST:
      return {
        ...state,
        checkPhone: { ...state.checkPhone, loading: true, error: undefined }
      };

    case user.checkPhone.SUCCESS:
      return {
        ...state,
        checkPhone: {
          ...state.checkPhone,
          response: resp,
          loading: false,
          error: undefined
        }
      };

    case user.checkPhone.FAILURE:
      return {
        ...state,
        checkPhone: { ...state.checkPhone, loading: false, error: action.error }
      };

    // Clear check phone.
    case user.CLEAR_CHECK_PHONE:
      return {
        ...state,
        checkPhone: { loading: false, response: undefined, error: undefined }
      };

    // Create user.
    case user.createUser.REQUEST:
      return {
        ...state,
        createUser: {
          ...state.createUser,
          loading: true,
          user: undefined,
          error: undefined
        }
      };

    case user.createUser.SUCCESS:
      return {
        ...state,
        createUser: { ...state.createUser, loading: false, user: resp }
      };

    case user.createUser.FAILURE:
      return {
        ...state,
        createUser: { ...state.createUser, loading: false, error: action.error }
      };

    // LOOKUP CUSTOMER
    case user.lookupCustomer.REQUEST: {
      return {
        ...state,
        message: null,
        open: false,
        loading: true
      };
    }

    case user.lookupCustomer.SUCCESS: {
      // Transform Object to Array
      const newItems = [];
      const { images, customer_id, user_id, gender } = resp;

      delete resp['images'];
      delete resp['customer_id'];
      delete resp['user_id'];

      resp['gender'] = genderBinder({ gender });

      for (const key in Object(resp)) {
        newItems.push({
          column_name: nameBinder({ name: key }),
          column_value: resp[key]
        });
      }

      newItems[0].images = images;
      newItems[0].customer_id = customer_id;
      newItems[0].user_id = user_id;

      addIndex(newItems, 0);
      return {
        ...state,
        lookupCustomer: { items: newItems, ...action.p },
        loading: false,
        message: null,
        isFirstLoad: false
      };
    }

    case user.lookupCustomer.FAILURE: {
      return {
        ...state,
        lookupCustomer: { ...initialState.lookupCustomer },
        loading: false,
        open: true,
        message: { type: 'error', content: error.message },
        isFirstLoad: false
      };
    }

    // GET VERIFICATION BY ID
    case user.getVerificationById.REQUEST: {
      return {
        ...state,
        loading: true
      };
    }

    case user.getVerificationById.SUCCESS: {
      return {
        ...state,
        loading: false,
        verificationDetail: {
          ...state.verificationDetail,
          open: true,
          detail: {
            ...resp,
            id: p.id
          }
        }
      };
    }

    case user.getVerificationById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message },
        verificationDetail: {
          ...state.verificationDetail,
          open: false,
          detail: null
        }
      };
    }

    // EDIT VERIFICATION BY ID
    case user.editVerificationById.REQUEST: {
      return {
        ...state,
        loading: true,
        open: false,
        message: null
      };
    }

    case user.editVerificationById.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: resp.message }
      };
    }

    case user.editVerificationById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // DELETE VERIFICATION BY ID
    case user.deleteVerificationById.REQUEST: {
      return {
        ...state,
        loading: true,
        open: false,
        message: null
      };
    }

    case user.deleteVerificationById.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: resp.message },
        isReload: !state.isReload,
        verificationDetail: {
          ...initialState.verificationDetail
        }
      };
    }

    case user.deleteVerificationById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // CLEAN MESSAGE
    case user.CLEAN_MESSAGE: {
      return {
        ...state,
        open: false,
        message: null
      };
    }

    // TEST OPEN
    case user.OPEN_DETAIL: {
      return {
        ...state,
        verificationDetail: {
          ...state.verificationDetail,
          open: true
        }
      };
    }

    // CLOSE DETAIL
    case user.CLOSE_DETAIL: {
      return {
        ...state,
        verificationDetail: {
          ...state.verificationDetail,
          open: false
        }
      };
    }

    // TOGGLE IMAGES
    case user.TOGGLE_IMAGE: {
      return {
        ...state,
        verificationDetail: {
          ...state.verificationDetail,
          toggleImages: !state.verificationDetail.toggleImages
        }
      };
    }

    // Get user phones.
    case user.getUserPhones.REQUEST:
      return {
        ...state,
        getUserPhones: {
          loading: true,
          phones: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case user.getUserPhones.SUCCESS: {
      const phones = resp.map((item, index) => ({ ...item, index: index + 1 }));
      return {
        ...state,
        getUserPhones: { ...state.getUserPhones, loading: false, phones }
      };
    }
    case user.getUserPhones.FAILURE:
      return {
        ...state,
        getUserPhones: {
          ...state.getUserPhones,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Set default phone.
    case user.setDefaultPhone.REQUEST:
      return {
        ...state,
        setDefaultPhone: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.setDefaultPhone.SUCCESS:
      return {
        ...state,
        setDefaultPhone: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case user.setDefaultPhone.FAILURE:
      return {
        ...state,
        setDefaultPhone: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Delete user phone.
    case user.deleteUserPhone.REQUEST:
      return {
        ...state,
        deleteUserPhone: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.deleteUserPhone.SUCCESS:
      return {
        ...state,
        deleteUserPhone: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case user.deleteUserPhone.FAILURE:
      return {
        ...state,
        deleteUserPhone: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Add user phone
    case user.addUserPhone.REQUEST:
      return {
        ...state,
        addUserPhone: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.addUserPhone.SUCCESS:
      return {
        ...state,
        addUserPhone: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case user.addUserPhone.FAILURE:
      return {
        ...state,
        addUserPhone: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Clear update message.
    case user.CLEAR_MESSAGE_UPDATE_PHONE: {
      return {
        ...state,
        addUserPhone: {
          ...initialState.addUserPhone
        },
        setDefaultPhone: {
          ...initialState.setDefaultPhone
        },
        deleteUserPhone: {
          ...initialState.deleteUserPhone
        }
      };
    }
    // Clear request deposit message.
    case user.CLEAR_REQUEST_DEPOSIT_MESSAGE:
      return {
        ...state,
        requestDeposit: {
          ...state.requestDeposit,
          message: { ...DEFAULT_MSG }
        }
      };

    // Clear request deposit.
    case user.CLEAR_REQUEST_DEPOSIT:
      return {
        ...state,
        requestDeposit: { message: { ...DEFAULT_MSG }, response: undefined }
      };

    // Request deposit.
    case user.requestDeposit.REQUEST:
      return {
        ...state,
        requestDeposit: {
          response: undefined,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.requestDeposit.SUCCESS:
      return {
        ...state,
        requestDeposit: {
          ...state.requestDeposit,
          response: resp
        }
      };
    case user.requestDeposit.FAILURE:
      return {
        ...state,
        requestDeposit: {
          ...state.requestDeposit,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };

    // Clear request bank deposit message.
    case user.CLEAR_REQUEST_BANK_DEPOSIT_MESSAGE:
      return {
        ...state,
        requestBankDeposit: {
          ...state.requestBankDeposit,
          message: { ...DEFAULT_MSG }
        }
      };

    // Clear request bank deposit.
    case user.CLEAR_REQUEST_BANK_DEPOSIT:
      return {
        ...state,
        requestBankDeposit: { message: { ...DEFAULT_MSG }, response: undefined }
      };

    // Request bank deposit.
    case user.requestBankDeposit.REQUEST:
      return {
        ...state,
        requestBankDeposit: {
          response: undefined,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.requestBankDeposit.SUCCESS:
      return {
        ...state,
        requestBankDeposit: {
          ...state.requestBankDeposit,
          response: resp
        }
      };
    case user.requestBankDeposit.FAILURE:
      return {
        ...state,
        requestBankDeposit: {
          ...state.requestBankDeposit,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };

    // Clear get by phone.
    case user.CLEAR_GET_BY_PHONE:
      return {
        ...state,
        getByPhone: {
          loading: false,
          user: undefined,
          message: { ...DEFAULT_MSG }
        }
      };

    // Get info by phone.
    case user.getByPhone.REQUEST:
      return {
        ...state,
        getByPhone: {
          loading: true,
          user: undefined,
          message: { ...DEFAULT_MSG }
        }
      };
    case user.getByPhone.SUCCESS:
      return {
        ...state,
        getByPhone: {
          ...state.getByPhone,
          loading: false,
          user: resp
        }
      };
    case user.getByPhone.FAILURE:
      return {
        ...state,
        getByPhone: {
          ...state.getByPhone,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };

    // Reset password.
    case user.resetPassword.REQUEST:
      return {
        ...state,
        resetPassword: {
          loading: true,
          response: undefined
        }
      };

    case user.resetPassword.SUCCESS:
      return {
        ...state,
        resetPassword: {
          ...state.resetPassword,
          loading: false,
          response: resp,
          message: {
            type: 'success',
            content: resp.message
          }
        }
      };

    case user.resetPassword.FAILURE:
      return {
        ...state,
        resetPassword: {
          ...state.resetPassword,
          loading: false,
          message: {
            type: 'error',
            content: error.message
          }
        }
      };

    // Clean request reset password.
    case user.CLEAN_REQUEST_RESET_PASSWORD_MESSAGE:
      return {
        ...state,
        resetPassword: {
          response: undefined,
          message: {
            type: null,
            content: null
          }
        }
      };

    //changeManage
    case user.changeManage.REQUEST:
      return {
        ...state,
        changeManage: {
          loading: true,
          response: undefined
        }
      };

    case user.changeManage.SUCCESS:
      return {
        ...state,
        changeManage: {
          ...state.changeManage,
          loading: false,
          response: resp,
          message: {
            type: 'success',
            content: resp.message
          }
        },
        refesh: true
      };

    case user.changeManage.FAILURE:
      return {
        ...state,
        changeManage: {
          ...state.changeManage,
          loading: false,
          message: {
            type: 'error',
            content: error.message
          }
        }
      };

    case user.CLEAN_CHANGE_MANAGE_MESSAGE:
      return {
        ...state,
        changeManage: {
          response: undefined,
          message: {
            type: null,
            content: null
          }
        }
      };

    // changeUserName
    case user.changeUserName.REQUEST: {
      return {
        ...state,
        changeUserName: { ...apiState, loading: true }
      };
    }

    case user.changeUserName.SUCCESS: {
      return {
        ...state,
        changeUserName: { ...apiState, result: action.response }
      };
    }

    case user.changeUserName.FAILURE: {
      return {
        ...state,
        changeUserName: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: action.error.message }
        }
      };
    }

    //Get UserAccount
    case userAction.getUserAccount.REQUEST:
      return {
        ...state,
        getUserAccount: {
          userAccount: {},
          message: { ...DEFAULT_MSG }
        }
      };

    case userAction.getUserAccount.SUCCESS:
      return {
        ...state,
        getUserAccount: {
          ...state.getUserAccount,
          userAccount: resp
        }
      };

    case userAction.getUserAccount.FAILURE:
      return {
        ...state,
        getUserAccount: {
          ...state.getUserAccount,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // clearMyMessage
    case user.clearMyState.type:
      return {
        ...state,
        changeUserName: { ...apiState }
      };

    case userAction.CLEAN_CHANGE_MANAGE_MESSAGE:
      return {
        ...state,
        changeManage: {
          ...state.changeManage,
          message: { type: null, content: null }
        }
      };
    // Change user email.
    case userAction.changeUserEmail.REQUEST: {
      return {
        ...state,
        changeUserEmail: {
          ...initialState.changeUserEmail,
          loading: true
        }
      };
    }
    case userAction.changeUserEmail.SUCCESS: {
      return {
        ...state,
        changeUserEmail: {
          ...initialState.changeUserEmail,
          loading: false,
          result: {
            type: MSG_TYPES.SUCCESS,
            content: resp.message
          }
        }
      };
    }
    case userAction.changeUserEmail.FAILURE: {
      return {
        ...state,
        changeUserEmail: {
          ...initialState.changeUserEmail,
          loading: false,
          result: null,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }
    case userAction.CLEAN_CHANGE_EMAIL_MESSAGE: {
      return {
        ...state,
        changeUserEmail: {
          ...initialState.changeUserEmail
        }
      };
    }

    // Lấy thông tin chuyển đổi gói thành viên.
    case userAction.getChangeUserType.REQUEST:
      return {
        ...state,
        getChangeUserType: { resp: null, message: { ...DEFAULT_MSG } }
      };
    case userAction.getChangeUserType.SUCCESS:
      return {
        ...state,
        getChangeUserType: { ...state.getChangeUserType, resp: resp }
      };
    case userAction.getChangeUserType.FAILURE:
      return {
        ...state,
        getChangeUserType: {
          ...state.getChangeUserType,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };

    // Chuyển đổi gói thành viên.
    case userAction.changeUserType.REQUEST:
      return {
        ...state,
        changeUserType: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case userAction.changeUserType.SUCCESS:
      return {
        ...state,
        changeUserType: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case userAction.changeUserType.FAILURE:
      return {
        ...state,
        changeUserType: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };

    // Clear change user type message.
    case userAction.CLEAR_CHANGE_USER_TYPE_MSG:
      return {
        ...state,
        changeUserType: {
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    // Clear data of get change user type info.
    case userAction.CLEAR_GET_CHANGE_USER_TYPE:
      return {
        ...state,
        getChangeUserType: { resp: null, message: { ...DEFAULT_MSG } }
      };

    case userAction.resetState.type: {
      return {
        ...state,
        getStatisticTransactionListing:
          initialState.getStatisticTransactionListing
      };
    }

    // getStatisticTransactionListing
    case userAction.getStatisticTransactionListing.REQUEST: {
      return {
        ...state,
        getStatisticTransactionListing: {
          ...state.getStatisticTransactionListing,
          loading: true
        }
      };
    }

    case userAction.getStatisticTransactionListing.SUCCESS: {
      if (!p.total_only) {
        let oldResp = { ...state.getStatisticTransactionListing.result };
        delete oldResp.items; // hard-code fields
        response = { ...oldResp, ...response };
      }
      return {
        ...state,
        getStatisticTransactionListing: { ...apiState, result: response }
      };
    }

    case userAction.getStatisticTransactionListing.FAILURE: {
      return {
        ...state,
        getStatisticTransactionListing: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getStatisticDebtListing
    case userAction.getStatisticDebtListing.REQUEST: {
      return {
        ...state,
        getStatisticDebtListing: {
          ...state.getStatisticDebtListing,
          loading: true
        }
      };
    }

    case userAction.getStatisticDebtListing.SUCCESS: {
      if (!p.total_only) {
        let oldResp = { ...state.getStatisticDebtListing.result };
        delete oldResp.items; // hard-code fields
        response = { ...oldResp, ...response };
      }
      return {
        ...state,
        getStatisticDebtListing: { ...apiState, result: response }
      };
    }

    case userAction.getStatisticDebtListing.FAILURE: {
      return {
        ...state,
        getStatisticDebtListing: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // Update user cpanel crm role.
    case userAction.updateUserCpanelCrmRole.REQUEST:
      return {
        ...state,
        updateUserCpanelCrmRole: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case userAction.updateUserCpanelCrmRole.SUCCESS:
      return {
        ...state,
        updateUserCpanelCrmRole: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case userAction.updateUserCpanelCrmRole.FAILURE:
      return {
        ...state,
        updateUserCpanelCrmRole: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case userAction.changeManageMulti.REQUEST: {
      return {
        ...state,
        changeManageMulti: { ...apiState, loading: true }
      };
    }

    case userAction.changeManageMulti.SUCCESS: {
      return {
        ...state,
        changeManageMulti: { ...apiState, result: response, loading: false }
      };
    }

    case userAction.changeManageMulti.FAILURE: {
      return {
        ...state,
        changeManageMulti: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            message: error.message,
            loading: false
          }
        }
      };
    }

    // Clean message of update user cpanel crm role.
    case userAction.CLEAN_UPDATE_CPANEL_CRM_ROLE_MESSAGE:
      return {
        ...state,
        updateUserCpanelCrmRole: {
          ...state.updateUserCpanelCrmRole,
          message: { ...DEFAULT_MSG }
        }
      };

    // Clear message filterUsers.
    case userAction.CLEAR_MESSAGE_USER_FILTER_USERS:
      return {
        ...state,
        filteredUser: {
          ...state.filteredUser,
          error: undefined
        }
      };

    // set loading
    case userAction.SET_LOADING_SCREEN:
      return {
        ...state,
        loading: true
      };
    // Clear loading
    case userAction.CLEAR_LOADING_SCREEN:
      return {
        ...state,
        loading: false
      };

    default:
      return state;
  }
}

export default userReducer;
