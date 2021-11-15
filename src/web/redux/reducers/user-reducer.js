import { userAction, cdn } from '../actions';
const initialState = {
  roles: [],
  setting: {},
  user_uid: null,
  id: 0,
  self: {},
  token: null,
  show_login: false,
  is_login: false,

  compactCpanels: [],
  getById: null
};
const user = userAction;
function userReducer(state = initialState, action) {
  var resp = action.response || {};

  switch (action.type) {
    case user.login.SUCCESS: {
      return { ...state, is_login: true, token: resp.access_token };
    }
    case user.logout.SUCCESS: {
      return { ...initialState };
    }
    case user.self.SUCCESS: {
      return { ...state, id: resp.id, user_uid: resp.user_uid, self: resp };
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
      return { ...state, compactCpanels: resp };
    }
    case user.getById.SUCCESS: {
      return { ...state, getById: resp };
    }

    default:
      return state;
  }
}

export default userReducer;
