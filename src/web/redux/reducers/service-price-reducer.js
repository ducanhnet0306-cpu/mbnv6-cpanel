import { servicePriceAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES } from 'utils';

const apiState = { loading: false, result: undefined };
const defaultMessage = { type: undefined, content: '' };

const initialState = {
  //state of get data
  servicePricesByServiceId: apiState,
  servicePrice: apiState,
  message: defaultMessage,
  loading: false,

  // state of update
  updateState: {
    message: defaultMessage,
    loading: false
  },
  refesh: false,
  serviceCacheInterval: apiState
};

export function servicePriceReducer(state = initialState, action) {
  const { error, response, type } = action;
  switch (type) {
    // Get service price by service id.
    case servicePriceAction.getServicePricesByServiceId.REQUEST: {
      return {
        ...state,
        servicePricesByServiceId: {
          ...initialState.servicePricesByServiceId,
          loading: true
        },
        refesh: false
      };
    }
    case servicePriceAction.getServicePricesByServiceId.SUCCESS: {
      return {
        ...state,
        servicePricesByServiceId: {
          ...initialState.servicePricesByServiceId,
          loading: false,
          result: response
        }
      };
    }
    case servicePriceAction.getServicePricesByServiceId.FAILURE: {
      return {
        ...state,
        servicePricesByServiceId: {
          ...initialState.servicePricesByServiceId,
          loading: false
        },
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message || resources.generalError
        }
      };
    }
    // Get service price by id.
    case servicePriceAction.getServicePriceById.REQUEST: {
      return {
        ...state,
        servicePrice: {
          ...initialState.servicePrice,
          loading: true
        }
      };
    }
    case servicePriceAction.getServicePriceById.SUCCESS: {
      return {
        ...state,
        servicePrice: {
          ...initialState.servicePrice,
          result: response
        }
      };
    }
    case servicePriceAction.getServicePriceById.FAILURE: {
      return {
        ...state,
        servicePrice: {
          ...initialState.servicePrice
        },
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message || resources.generalError
        }
      };
    }
    //Create service price.
    case servicePriceAction.createServicePrice.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case servicePriceAction.createServicePrice.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    }
    case servicePriceAction.createServicePrice.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message || resources.generalError
          }
        }
      };
    }
    //Update service price.
    case servicePriceAction.updateServicePrice.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case servicePriceAction.updateServicePrice.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    }
    case servicePriceAction.updateServicePrice.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message || resources.generalError
          }
        }
      };
    }
    //Delete service price.
    case servicePriceAction.deleteServicePrice.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case servicePriceAction.deleteServicePrice.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        refesh: true
      };
    }
    case servicePriceAction.deleteServicePrice.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }
    // clear cache
    case servicePriceAction.clearCacheServicePrice.REQUEST:
      return {
        ...state,
        loading: true
      };
    case servicePriceAction.clearCacheServicePrice.SUCCESS:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response?.message
        }
      };
    case servicePriceAction.clearCacheServicePrice.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Get service cache interval
    case servicePriceAction.getServiceCacheInterval.REQUEST:
      return {
        ...state,
        serviceCacheInterval: {
          ...state.serviceCacheInterval,
          loading: true
        }
      };
    case servicePriceAction.getServiceCacheInterval.SUCCESS:
      return {
        ...state,
        serviceCacheInterval: {
          ...state.serviceCacheInterval,
          loading: false,
          result: response
        }
      };
    case servicePriceAction.getServiceCacheInterval.FAILURE:
      return {
        ...state,
        serviceCacheInterval: {
          ...state.serviceCacheInterval,
          loading: false
        },
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    // Clear message.
    case servicePriceAction.CLEAR_ALL_MESSAGE: {
      return {
        ...state,
        message: defaultMessage,
        updateState: initialState.updateState
      };
    }
    default:
      return state;
  }
}
