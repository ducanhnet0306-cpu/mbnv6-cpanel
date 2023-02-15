import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { serviceOffersAction } from '../actions/service-offers-action';

export const initialState = {
  totalList: {},
  serviceOffersItems: [],
  loading: false,
  message: {
    type: null,
    content: null
  }
};

export default function serviceOffersReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // GET (service-offers/total).
    case serviceOffersAction.getTotalServiceOffers.REQUEST: {
      return {
        ...state,
        totalList: {},
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case serviceOffersAction.getTotalServiceOffers.SUCCESS: {
      return {
        ...state,
        totalList: response,
        loading: false
      };
    }

    case serviceOffersAction.getTotalServiceOffers.FAILURE: {
      return {
        ...initialState
      };
    }

    // GET (service-offers/listing).
    case serviceOffersAction.getServiceOffers.REQUEST: {
      return {
        ...state,
        serviceOffersItems: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case serviceOffersAction.getServiceOffers.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        serviceOffersItems: items,
        loading: false
      };
    }

    case serviceOffersAction.getServiceOffers.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // POST (service-offers).
    case serviceOffersAction.addServiceOffers.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case serviceOffersAction.addServiceOffers.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case serviceOffersAction.addServiceOffers.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // PUT (service-offers/{id})
    case serviceOffersAction.editServiceOffers.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case serviceOffersAction.editServiceOffers.SUCCESS:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };

    case serviceOffersAction.editServiceOffers.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // DELETE (service-offers/{id})
    case serviceOffersAction.deleteServiceOffers.REQUEST:
      return {
        ...state,
        loading: true,
        deleteSucceed: false,
        message: { ...DEFAULT_MSG }
      };

    case serviceOffersAction.deleteServiceOffers.SUCCESS:
      return {
        ...state,
        loading: false,
        deleteSucceed: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case serviceOffersAction.deleteServiceOffers.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //GET Service Offer Detail
    case serviceOffersAction.getServiceOffersDetail.REQUEST:
      return {
        ...state,
        serviceOffer: {},
        message: { ...DEFAULT_MSG }
      };

    case serviceOffersAction.getServiceOffersDetail.SUCCESS:
      return {
        ...state,
        serviceOffer: response
      };

    case serviceOffersAction.getServiceOffersDetail.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // CLEAN.
    case serviceOffersAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
