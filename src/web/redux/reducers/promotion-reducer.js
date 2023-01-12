import { promotionsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  promotions: [],
  total: 0,
  loading: false,
  deleteSucceed: false,
  message: { ...DEFAULT_MSG },
  promotion: [],
  /** Cần re-fetch danh sách promotions? */
  need_refetch: false,
  /** Còn dữ liệu để nạp/tạo khuyến mãi đồng loạt? */
  is_continue: false,
  /** Cần re-fetch danh sách promotions khi Nạp/Tạo đồng loại? */
  need_refetch_multiple: false
};

export default function promotionReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    //GET promotions
    case promotionsAction.getPromotions.REQUEST:
      return {
        ...state,
        loading: true,
        promotions: [],
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.getPromotions.SUCCESS:
      const { items } = response;
      return {
        ...state,
        promotions: items,
        loading: false
      };

    case promotionsAction.getPromotions.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // GET total promotions
    case promotionsAction.getTotalPromotions.REQUEST:
      return {
        ...state
      };

    case promotionsAction.getTotalPromotions.SUCCESS:
      const { total } = response;
      return {
        ...state,
        total: total
      };

    case promotionsAction.getTotalPromotions.FAILURE:
      return {
        ...state
      };

    //POST promotion
    case promotionsAction.addPromotion.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.addPromotion.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case promotionsAction.addPromotion.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //POST Add multiple promotion
    case promotionsAction.addPromotionMultiple.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.addPromotionMultiple.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case promotionsAction.addPromotionMultiple.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //PUT promotion
    case promotionsAction.editPromotion.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.editPromotion.SUCCESS:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };

    case promotionsAction.editPromotion.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    //DELETE promotion
    case promotionsAction.deletePromotion.REQUEST:
      return {
        ...state,
        loading: true,
        deleteSucceed: false,
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.deletePromotion.SUCCESS:
      return {
        ...state,
        loading: false,
        deleteSucceed: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case promotionsAction.deletePromotion.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //GET promotion
    case promotionsAction.getPromotion.REQUEST:
      return {
        ...state,
        promotion: [],
        message: { ...DEFAULT_MSG }
      };

    case promotionsAction.getPromotion.SUCCESS:
      return {
        ...state,
        promotion: response
      };

    case promotionsAction.getPromotion.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // Bulk deposit.
    case promotionsAction.bulkDeposit.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        is_continue: false,
        need_refetch_multiple: false
      };

    case promotionsAction.bulkDeposit.SUCCESS:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message || 'Thành công'
        },
        is_continue: response.is_continue,
        need_refetch_multiple: true
      };

    case promotionsAction.bulkDeposit.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message },
        need_refetch_multiple: true
      };

    // Deposit.
    case promotionsAction.deposit.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        need_refetch: false
      };

    case promotionsAction.deposit.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        need_refetch: true
      };

    case promotionsAction.deposit.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // Bulk create coupon.
    case promotionsAction.bulkCreateCoupon.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        is_continue: false,
        need_refetch_multiple: false
      };

    case promotionsAction.bulkCreateCoupon.SUCCESS:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message || 'Thành công'
        },
        is_continue: response.is_continue,
        need_refetch_multiple: true
      };

    case promotionsAction.bulkCreateCoupon.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message },
        need_refetch_multiple: true
      };

    // Create coupon.
    case promotionsAction.createCoupon.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        need_refetch: false
      };

    case promotionsAction.createCoupon.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        need_refetch: true
      };

    case promotionsAction.createCoupon.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // Clean message
    case promotionsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    // Reset state.
    case promotionsAction.RESET_STATE:
      return { ...initialState };

    default:
      return state;
  }
}
