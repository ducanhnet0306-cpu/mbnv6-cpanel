import { couponAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  getCoupons: { ...apiState },
  getRewards: { ...apiState },
  getRewardTypes: { ...apiState },
  activeCoupon: { ...apiState }
};

export default function couponReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case couponAction.resetState.type: {
      return initialState;
    }

    // getCoupons
    case couponAction.getCoupons.REQUEST: {
      return {
        ...state,
        getCoupons: { ...apiState, loading: true }
      };
    }

    case couponAction.getCoupons.SUCCESS: {
      return {
        ...state,
        getCoupons: { ...apiState, result: response }
      };
    }

    case couponAction.getCoupons.FAILURE: {
      return {
        ...state,
        getCoupons: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getRewards
    case couponAction.getRewards.REQUEST: {
      return {
        ...state,
        getRewards: { ...apiState, loading: true }
      };
    }

    case couponAction.getRewards.SUCCESS: {
      return {
        ...state,
        getRewards: {
          ...apiState,
          result: [{ id: 0, name: 'Tất cả' }, ...response]
        }
      };
    }

    case couponAction.getRewards.FAILURE: {
      return {
        ...state,
        getRewards: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getRewardTypes
    case couponAction.getRewardTypes.REQUEST: {
      return {
        ...state,
        getRewardTypes: { ...apiState, loading: true }
      };
    }

    case couponAction.getRewardTypes.SUCCESS: {
      return {
        ...state,
        getRewardTypes: {
          ...apiState,
          result: [{ id: 0, name: 'Tất cả' }, ...response]
        }
      };
    }

    case couponAction.getRewardTypes.FAILURE: {
      return {
        ...state,
        getRewardTypes: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // activeCoupon
    case couponAction.activeCoupon.REQUEST: {
      return {
        ...state,
        activeCoupon: {
          ...apiState,
          loading: true
        }
      };
    }

    case couponAction.activeCoupon.SUCCESS: {
      return {
        ...state,
        activeCoupon: {
          ...apiState,
          result: { message: 'Thành công' }
        }
      };
    }

    case couponAction.activeCoupon.FAILURE: {
      return {
        ...state,
        activeCoupon: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    default:
      return state;
  }
}
