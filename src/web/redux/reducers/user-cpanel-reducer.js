import { userCpanelAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  step: 0,
  getRoles: { ...apiState },
  getCpanels: { ...apiState },
  deleteCpanel: { ...apiState },
  addCpanel: { ...apiState },
  getCpanel: { ...apiState },
  putCpanel: { ...apiState },
  checkPhone: { ...apiState },
  manageTransfer: { ...apiState }
};

function userCpanelReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case userCpanelAction.resetState.type: {
      return initialState;
    }

    case userCpanelAction.setStep.type: {
      return { ...state, step: p };
    }

    // getRoles
    case userCpanelAction.getRoles.REQUEST: {
      return {
        ...state,
        getRoles: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.getRoles.SUCCESS: {
      // convert int to string before save to state
      const newReponse = response.map(x => ({
        ...x,
        id: '' + x.id
      }));
      newReponse.unshift({ id: '0', name: 'Tất cả' });
      return {
        ...state,
        getRoles: { ...apiState, result: newReponse }
      };
    }

    case userCpanelAction.getRoles.FAILURE: {
      return {
        ...state,
        getRoles: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getCpanels
    case userCpanelAction.getCpanels.REQUEST: {
      return {
        ...state,
        getCpanels: {
          ...apiState,
          loading: true
        }
      };
    }

    case userCpanelAction.getCpanels.SUCCESS: {
      return {
        ...state,
        getCpanels: {
          ...apiState,
          result: response
        }
      };
    }

    case userCpanelAction.getCpanels.FAILURE: {
      return {
        ...state,
        getCpanels: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // deleteCpanel
    case userCpanelAction.deleteCpanel.REQUEST: {
      return {
        ...state,
        deleteCpanel: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.deleteCpanel.SUCCESS: {
      return {
        ...state,
        deleteCpanel: { ...apiState, result: response }
      };
    }

    case userCpanelAction.deleteCpanel.FAILURE: {
      return {
        ...state,
        deleteCpanel: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // addCpanel
    case userCpanelAction.addCpanel.REQUEST: {
      return {
        ...state,
        addCpanel: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.addCpanel.SUCCESS: {
      return {
        ...state,
        addCpanel: { ...apiState, result: response }
      };
    }

    case userCpanelAction.addCpanel.FAILURE: {
      return {
        ...state,
        addCpanel: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getCpanel
    case userCpanelAction.getCpanel.REQUEST: {
      return {
        ...state,
        getCpanel: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.getCpanel.SUCCESS: {
      return {
        ...state,
        getCpanel: { ...apiState, result: response }
      };
    }

    case userCpanelAction.getCpanel.FAILURE: {
      return {
        ...state,
        getCpanel: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // putCpanel
    case userCpanelAction.putCpanel.REQUEST: {
      return {
        ...state,
        putCpanel: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.putCpanel.SUCCESS: {
      return {
        ...state,
        putCpanel: { ...apiState, result: response }
      };
    }

    case userCpanelAction.putCpanel.FAILURE: {
      return {
        ...state,
        putCpanel: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // checkPhone
    case userCpanelAction.checkPhone.REQUEST: {
      return {
        ...state,
        checkPhone: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.checkPhone.SUCCESS: {
      return {
        ...state,
        checkPhone: { ...apiState, result: response }
      };
    }

    case userCpanelAction.checkPhone.FAILURE: {
      return {
        ...state,
        checkPhone: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    case userCpanelAction.manageTransfer.REQUEST: {
      return {
        ...state,
        manageTransfer: { ...apiState, loading: true }
      };
    }

    case userCpanelAction.manageTransfer.SUCCESS: {
      return {
        ...state,
        manageTransfer: { ...apiState, result: response, loading: false }
      };
    }

    case userCpanelAction.manageTransfer.FAILURE: {
      return {
        ...state,
        manageTransfer: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            message: error.message,
            loading: false
          }
        }
      };
    }

    default:
      return state;
  }
}

export default userCpanelReducer;
