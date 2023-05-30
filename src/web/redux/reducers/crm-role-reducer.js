import { crmRoleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  crmRoles: [],
  crmRolesByManageId: [],
  total: 0,
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function crmRoleReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    case crmRoleAction.getCrmRoles.REQUEST:
      return {
        ...state,
        crmRoles: [],
        message: { ...DEFAULT_MSG }
      };

    case crmRoleAction.getCrmRoles.SUCCESS:
      return {
        ...state,
        crmRoles: response
      };

    case crmRoleAction.getCrmRoles.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case crmRoleAction.getCrmRolesByManageId.REQUEST:
      return {
        ...state,
        crmRolesByManageId: [],
        message: { ...DEFAULT_MSG }
      };

    case crmRoleAction.getCrmRolesByManageId.SUCCESS:
      return {
        ...state,
        crmRolesByManageId: response
      };

    case crmRoleAction.getCrmRolesByManageId.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case crmRoleAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
