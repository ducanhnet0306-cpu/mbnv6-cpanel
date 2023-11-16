import { crmRoleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  crmRoles: [],
  crmRolesByManageId: [],
  total: 0,
  loading: false,
  message: { ...DEFAULT_MSG },
  crmRoleConfig: {},
  addCrmRole: { id: null, loading: false, message: { ...DEFAULT_MSG } },
  updateCrmRole: { id: null, loading: false, message: { ...DEFAULT_MSG } },
  deleteCrmRole: { id: null, loading: false, message: { ...DEFAULT_MSG } },
  changeStatusCrmRole: {
    id: null,
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  modalState: {
    openAddCrmRoleMember: false,
    openUpdate: false,
    openDelete: false,
    selectedCrmRole: null,
    openAddGroup: false
  }
};

export default function crmRoleReducer(state = initialState, action) {
  let { type, response, error, p } = action;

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

    case crmRoleAction.PUSH_CRM_ROLE_CONFIG:
      return { ...state, crmRoleConfig: p };

    case crmRoleAction.RESET_STATE:
      return { ...initialState };

    // Add crm role.
    case crmRoleAction.addCrmRole.REQUEST:
      return {
        ...state,
        addCrmRole: {
          id: action.parent_id,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case crmRoleAction.addCrmRole.SUCCESS:
      return {
        ...state,
        addCrmRole: {
          ...state.addCrmRole,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case crmRoleAction.addCrmRole.FAILURE:
      return {
        ...state,
        addCrmRole: {
          ...state.addCrmRole,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Update crm role.
    case crmRoleAction.updateCrmRole.REQUEST:
      return {
        ...state,
        updateCrmRole: {
          id: action.id,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case crmRoleAction.updateCrmRole.SUCCESS:
      return {
        ...state,
        updateCrmRole: {
          ...state.updateCrmRole,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case crmRoleAction.updateCrmRole.FAILURE:
      return {
        ...state,
        updateCrmRole: {
          ...state.updateCrmRole,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Delete crm role.
    case crmRoleAction.deleteCrmRole.REQUEST:
      return {
        ...state,
        deleteCrmRole: {
          id: action.id,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case crmRoleAction.deleteCrmRole.SUCCESS:
      return {
        ...state,
        deleteCrmRole: {
          ...state.deleteCrmRole,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case crmRoleAction.deleteCrmRole.FAILURE:
      return {
        ...state,
        deleteCrmRole: {
          ...state.deleteCrmRole,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Change status crm role.
    case crmRoleAction.changeStatusCrmRole.REQUEST:
      return {
        ...state,
        changeStatusCrmRole: {
          id: action.id,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case crmRoleAction.changeStatusCrmRole.SUCCESS:
      return {
        ...state,
        changeStatusCrmRole: {
          ...state.changeStatusCrmRole,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    case crmRoleAction.changeStatusCrmRole.FAILURE:
      return {
        ...state,
        changeStatusCrmRole: {
          ...state.changeStatusCrmRole,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Toogle modal state.
    case crmRoleAction.TOGGLE_MODAL_ADD_CHILD: {
      const selectedCrmRole = action.open ? action.data : null;
      return {
        ...state,
        modalState: {
          ...state.modalState,
          selectedCrmRole,
          openAddCrmRoleMember: action.open
        }
      };
    }
    case crmRoleAction.TOGGLE_MODAL_DELETE: {
      const selectedCrmRole = action.open ? action.data : null;
      return {
        ...state,
        modalState: {
          ...state.modalState,
          selectedCrmRole,
          openDelete: action.open
        }
      };
    }
    case crmRoleAction.TOGGLE_MODAL_UPDATE: {
      const selectedCrmRole = action.open ? action.data : null;
      return {
        ...state,
        modalState: {
          ...state.modalState,
          selectedCrmRole,
          openUpdate: action.open
        }
      };
    }
    case crmRoleAction.TOGGLE_MODAL_ADD_GROUP: {
      const selectedCrmRole = action.open ? action.data : null;
      return {
        ...state,
        modalState: {
          ...state.modalState,
          selectedCrmRole,
          openAddGroup: action.open
        }
      };
    }

    default:
      return state;
  }
}
