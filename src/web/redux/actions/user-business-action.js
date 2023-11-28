import { userBusinessServices } from 'services/user-business-services';
import { utilAction, createRequestTypes, action } from '.';
import { takeEvery } from 'redux-saga/effects';

export const userBusinessAction = {
  getListingUserBusiness: {
    ...createRequestTypes('USER_BUSINESS_GET_LISTING')
  },
  getTotalUserBusiness: {
    ...createRequestTypes('USER_BUSINESS_GET_TOTAL_LISTING')
  },
  updateStatusApproved: {
    ...createRequestTypes('USER_BUSINESS_UPDATE_STATUS_APPROVED')
  },
  CLEAN_MESSAGE: 'USER_BUSINESS_CLEAN_MESSAGE',
  cleanMessage: () => action(userBusinessAction.CLEAN_MESSAGE),
  getInvalidMessage: {
    ...createRequestTypes('USER_BUSINESS_GET_INVALID_MESSAGE')
  },
  deleteUserBusiness: {
    ...createRequestTypes('USER_BUSINESS_DELETE')
  },
  CLEAN_MESSAGE_DELETE: 'USER_BUSINESS_CLEAN_MESSAGE_DELETE',
  cleanMessageDelete: () => action(userBusinessAction.CLEAN_MESSAGE_DELETE),
  CLEAN_MESSAGE_UPDATE: 'USER_BUSINESS_CLEAN_MESSAGE_UPDATE',
  cleanMessageUpdate: () => action(userBusinessAction.CLEAN_MESSAGE_UPDATE),
  getDetailUserBusiness: {
    ...createRequestTypes('USER_BUSINESS_GET_DETAIL_BY_ID')
  },
  reApprove: {
    ...createRequestTypes('USER_BUSINESS_REAPPROVE_BY_ID')
  },
  CLEAN_MESSAGE_REAPPROVE: 'USER_BUSINESS_CLEAN_MESSAGE_REAPPROVE',
  cleanMessageReApprove: () =>
    action(userBusinessAction.CLEAN_MESSAGE_REAPPROVE),
  saga: {
    *watchAll() {
      const saga = userBusinessAction.saga;
      const items = [
        saga.watchGetListingUserBusiness,
        saga.watchGetTotalUserBusiness,
        saga.watchUpdateStatusApproved,
        saga.watchGetInvalidMessage,
        saga.watchDeleteUserBusiness,
        saga.watchGetDetailUserBusiness,
        saga.watchReApprove
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetListingUserBusiness() {
      yield takeEvery(
        userBusinessAction.getListingUserBusiness.REQUEST,
        getListingUserBusiness
      );
    },
    *watchGetTotalUserBusiness() {
      yield takeEvery(
        userBusinessAction.getTotalUserBusiness.REQUEST,
        getTotalUserBusiness
      );
    },
    *watchUpdateStatusApproved() {
      yield takeEvery(
        userBusinessAction.updateStatusApproved.REQUEST,
        updateStatusApproved
      );
    },
    *watchGetInvalidMessage() {
      yield takeEvery(
        userBusinessAction.getInvalidMessage.REQUEST,
        getInvalidMessage
      );
    },
    *watchDeleteUserBusiness() {
      yield takeEvery(
        userBusinessAction.deleteUserBusiness.REQUEST,
        deleteUserBusiness
      );
    },
    *watchGetDetailUserBusiness() {
      yield takeEvery(
        userBusinessAction.getDetailUserBusiness.REQUEST,
        getDetailUserBusiness
      );
    },
    *watchReApprove() {
      yield takeEvery(userBusinessAction.reApprove.REQUEST, reApprove);
    }
  }
};

const getListingUserBusiness = utilAction.bind(
  userBusinessAction.getListingUserBusiness,
  userBusinessServices.getListingUserBusiness
);

const getTotalUserBusiness = utilAction.bind(
  userBusinessAction.getTotalUserBusiness,
  userBusinessServices.getTotalUserBusiness
);

const updateStatusApproved = utilAction.bind(
  userBusinessAction.updateStatusApproved,
  userBusinessServices.updateStatusApproved
);

const getInvalidMessage = utilAction.bind(
  userBusinessAction.getInvalidMessage,
  userBusinessServices.getInvalidMessage
);

const deleteUserBusiness = utilAction.bind(
  userBusinessAction.deleteUserBusiness,
  userBusinessServices.deleteUserBusiness
);

const getDetailUserBusiness = utilAction.bind(
  userBusinessAction.getDetailUserBusiness,
  userBusinessServices.getDetailUserBusiness
);

const reApprove = utilAction.bind(
  userBusinessAction.reApprove,
  userBusinessServices.reApprove
);
