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
  saga: {
    *watchAll() {
      const saga = userBusinessAction.saga;
      const items = [
        saga.watchGetListingUserBusiness,
        saga.watchGetTotalUserBusiness,
        saga.watchUpdateStatusApproved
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
