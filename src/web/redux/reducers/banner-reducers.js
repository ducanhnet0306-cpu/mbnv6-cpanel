import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { bannerAction } from 'redux/actions';

const initialState = {
  getBanners: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    banners: []
  },
  deleteBanner: { ...DEFAULT_MSG },
  publishBanner: { ...DEFAULT_MSG },
  getBanner: { banner: undefined, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyBanner: { id: undefined, loading: false, message: { ...DEFAULT_MSG } },

  loadSysCodes: { ...DEFAULT_MSG }
};

export default function bannerReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    // Clear banner (1 item/list).
    case bannerAction.CLEAR_ALL_MODIFY_BANNER:
      return {
        ...state,
        getBanner: { banner: undefined, message: { ...DEFAULT_MSG } },
        modifyBanner: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    case bannerAction.CLEAR_ALL_GET_BANNERS:
      return {
        ...state,
        getBanners: {
          loading: false,
          pageCount: 0,
          banners: [],
          message: { ...DEFAULT_MSG }
        },
        deleteBanner: { ...DEFAULT_MSG },
        publishBanner: { ...DEFAULT_MSG }
      };

    // Get banners.
    case bannerAction.getBanners.REQUEST:
      return {
        ...state,
        getBanners: {
          loading: true,
          total: 0,
          banners: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case bannerAction.getBanners.SUCCESS:
      // Add 'index' property.
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const banners = items.map((banner, index) => ({
        ...banner,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getBanners: {
          ...state.getBanners,
          loading: false,
          pageCount: pageInfo.pageCount,
          banners,
          total
        }
      };
    case bannerAction.getBanners.FAILURE:
      return {
        ...state,
        getBanners: {
          ...state.getBanners,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // Delete banner.
    case bannerAction.deleteBanner.REQUEST:
      return { ...state, deleteBanner: { ...DEFAULT_MSG } };
    case bannerAction.deleteBanner.SUCCESS:
      return {
        ...state,
        deleteBanner: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case bannerAction.deleteBanner.FAILURE:
      return {
        ...state,
        deleteBanner: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Publish banner.
    case bannerAction.publishBanner.REQUEST:
      return { ...state, publishBanner: { ...DEFAULT_MSG } };
    case bannerAction.publishBanner.SUCCESS:
      return {
        ...state,
        publishBanner: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case bannerAction.publishBanner.FAILURE:
      return {
        ...state,
        publishBanner: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Get banner.
    case bannerAction.getBanner.REQUEST:
      return {
        ...state,
        getBanner: { banner: undefined, message: { ...DEFAULT_MSG } }
      };
    case bannerAction.getBanner.SUCCESS:
      return { ...state, getBanner: { ...state.getBanner, banner: resp } };
    case bannerAction.getBanner.FAILURE:
      return {
        ...state,
        getBanner: {
          ...state.getBanner,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify banner (Add/Update).
    case bannerAction.addBanner.REQUEST:
    case bannerAction.updateBanner.REQUEST:
      return {
        ...state,
        modifyBanner: {
          ...state.modifyBanner,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case bannerAction.addBanner.SUCCESS:
      return {
        ...state,
        modifyBanner: {
          id: resp.id,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case bannerAction.updateBanner.SUCCESS:
      return {
        ...state,
        modifyBanner: {
          ...state.modifyBanner,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case bannerAction.addBanner.FAILURE:
    case bannerAction.updateBanner.FAILURE:
      return {
        ...state,
        modifyBanner: {
          ...state.modifyBanner,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case bannerAction.loadSysCodes.REQUEST:
      return { ...state, loadSysCodes: { ...DEFAULT_MSG } };

    case bannerAction.loadSysCodes.SUCCESS:
      return {
        ...state,
        loadSysCodes: {
          type: MSG_TYPES.SUCCESS,
          content: 'Áp dụng thành công'
        }
      };
    case bannerAction.loadSysCodes.FAILURE:
      return {
        ...state,
        loadSysCodes: {
          type: MSG_TYPES.ERROR,
          content: action.error?.message
        }
      };

    default:
      return state;
  }
}
