import { couponAction } from 'redux/actions';
import { addIndex, DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  getCoupons: { ...apiState },
  getTotalCoupons: { total: 0 },
  getRewards: { ...apiState, rewards: [] },
  getRewardsBySite: [],
  getRewardRulesBySite: [],
  getRewardTypes: { ...apiState },
  activeCoupon: { ...apiState },
  getRewardRules: { rewardRules: null, message: { ...DEFAULT_MSG } },
  getCoupon: { coupon: undefined, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyCoupon: { id: undefined, loading: false, message: { ...DEFAULT_MSG } }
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
      let { items } = response;
      addIndex(items, parseInt(p.offset));

      return {
        ...state,
        getCoupons: { ...apiState, result: items }
      };
    }

    case couponAction.getCoupons.FAILURE: {
      return {
        ...state,
        getCoupons: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // get total coupons

    case couponAction.getTotalCoupons.REQUEST: {
      return {
        ...state,
        getTotalCoupons: { ...initialState.getTotalCoupons }
      };
    }

    case couponAction.getTotalCoupons.SUCCESS: {
      let { total } = response;

      return {
        ...state,
        getTotalCoupons: {
          total: total
        }
      };
    }

    case couponAction.getTotalCoupons.FAILURE: {
      return {
        ...state,
        getTotalCoupons: { ...initialState.getTotalCoupons }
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
          result: [{ id: 0, name: 'Tất cả' }, ...response],
          rewards: [{ id: 0, name: 'Tất cả' }, ...response]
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

    //get reward by site
    case couponAction.getRewardsBySite.REQUEST:
      return {
        ...state,
        getRewardsBySite: []
      };

    case couponAction.getRewardsBySite.SUCCESS:
      return {
        ...state,
        getRewardsBySite: resp
      };

    case couponAction.getRewardsBySite.FAILURE:
      return {
        ...state,
        getRewardsBySite: []
      };

    //get reward rule by site
    case couponAction.getRewardRulesBySite.REQUEST:
      return {
        ...state,
        getRewardRulesBySite: []
      };

    case couponAction.getRewardRulesBySite.SUCCESS:
      return {
        ...state,
        getRewardRulesBySite: resp
      };

    case couponAction.getRewardRulesBySite.FAILURE:
      return {
        ...state,
        getRewardRulesBySite: []
      };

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
          message: { type: MSG_TYPES.SUCCESS, content: 'Thành công' }
        }
      };
    }

    case couponAction.activeCoupon.FAILURE: {
      return {
        ...state,
        activeCoupon: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // Get coupon.
    case couponAction.getCoupon.REQUEST:
      return {
        ...state,
        getCoupon: { coupon: undefined, message: { ...DEFAULT_MSG } }
      };
    case couponAction.getCoupon.SUCCESS:
      return {
        ...state,
        getCoupon: { ...state.getCoupon, coupon: response }
      };
    case couponAction.getCoupon.FAILURE:
      return {
        ...state,
        getCoupon: {
          ...state.getCoupon,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify (Add/Update).
    case couponAction.addCoupon.REQUEST:
    case couponAction.updateCoupon.REQUEST:
      return {
        ...state,
        modifyCoupon: { id: null, loading: true, message: { ...DEFAULT_MSG } }
      };
    case couponAction.addCoupon.SUCCESS:
      return {
        ...state,
        modifyCoupon: {
          ...state.modifyCoupon,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message || 'Thêm mới khuyến mãi thành công'
          }
        }
      };
    case couponAction.updateCoupon.SUCCESS:
      return {
        ...state,
        modifyCoupon: {
          ...state.modifyCoupon,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case couponAction.addCoupon.FAILURE:
    case couponAction.updateCoupon.FAILURE:
      return {
        ...state,
        modifyCoupon: {
          ...state.modifyCoupon,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear modify data.
    case couponAction.CLEAR_ALL_MODIFY_COUPON:
      return {
        ...state,
        getCoupon: { coupon: undefined, message: { ...DEFAULT_MSG } },
        modifyCoupon: { id: null, loading: false, message: { ...DEFAULT_MSG } }
      };

    // Get reward rules.
    case couponAction.getRewardRules.REQUEST:
      return {
        ...state,
        getRewardRules: { rewardRules: null, message: { ...DEFAULT_MSG } }
      };
    case couponAction.getRewardRules.SUCCESS:
      return {
        ...state,
        getRewardRules: { ...state.getRewardRules, rewardRules: response }
      };
    case couponAction.getRewardRules.FAILURE:
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    default:
      return state;
  }
}
