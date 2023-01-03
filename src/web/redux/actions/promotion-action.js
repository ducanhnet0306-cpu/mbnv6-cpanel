import { takeEvery } from 'redux-saga/effects';
import { promotionService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const promotionsAction = {
  getPromotions: { ...createRequestTypes('PROMOTIONS_GET_PROMOTIONS') },
  getTotalPromotions: {
    ...createRequestTypes('PROMOTIONS_GET_TOTAL_PROMOTIONS')
  },
  addPromotion: { ...createRequestTypes('PROMOTIONS_CREATE_PROMOTION') },
  editPromotion: { ...createRequestTypes('PROMOTIONS_EDIT_PROMOTION') },
  deletePromotion: { ...createRequestTypes('PROMOTIONS_DELETE_PROMOTION') },
  getPromotion: { ...createRequestTypes('PROMOTIONS_GET_PROMOTION') },
  addPromotionMultiple: {
    ...createRequestTypes('PROMOTIONS_CREATE_MULTIPLE_PROMOTION')
  },
  bulkDeposit: { ...createRequestTypes('PROMOTIONS_BULK_DEPOSIT') },
  deposit: { ...createRequestTypes('PROMOTIONS_DEPOSIT') },
  bulkCreateCoupon: { ...createRequestTypes('PROMOTIONS_BULK_CREATE_COUPON') },
  createCoupon: { ...createRequestTypes('PROMOTIONS_CREATE_COUPON') },

  CLEAN_MESSAGE: 'PROMOTIONS_CLEAN_MESSAGE',
  cleanMessage: () => action(promotionsAction.CLEAN_MESSAGE),

  RESET_STATE: 'PROMOTIONS_RESET_STATE',
  resetState: () => action(promotionsAction.RESET_STATE),

  //Sage watchers
  saga: {
    *watchAll() {
      const saga = promotionsAction.saga;
      const items = [
        saga.watchGetPromotions,
        saga.watchGetTotalPromotions,
        saga.watchAddPromotion,
        saga.watchEditPromotion,
        saga.watchDeletePromotion,
        saga.watchGetPromotion,
        saga.watchAddPromotionMultiple,
        saga.watchBulkDeposit,
        saga.watchDeposit,
        saga.watchBulkCreateCoupon,
        saga.watchCreateCoupon
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPromotions() {
      yield takeEvery(promotionsAction.getPromotions.REQUEST, getPromotions);
    },

    *watchGetTotalPromotions() {
      yield takeEvery(
        promotionsAction.getTotalPromotions.REQUEST,
        getTotalPromotions
      );
    },

    *watchAddPromotion() {
      yield takeEvery(promotionsAction.addPromotion.REQUEST, addPromotion);
    },

    *watchEditPromotion() {
      yield takeEvery(promotionsAction.editPromotion.REQUEST, editPromotion);
    },

    *watchDeletePromotion() {
      yield takeEvery(
        promotionsAction.deletePromotion.REQUEST,
        deletePromotion
      );
    },

    *watchGetPromotion() {
      yield takeEvery(promotionsAction.getPromotion.REQUEST, getPromotion);
    },

    *watchAddPromotionMultiple() {
      yield takeEvery(
        promotionsAction.addPromotionMultiple.REQUEST,
        addPromotionMultiple
      );
    },

    *watchBulkDeposit() {
      yield takeEvery(promotionsAction.bulkDeposit.REQUEST, bulkDeposit);
    },

    *watchDeposit() {
      yield takeEvery(promotionsAction.deposit.REQUEST, deposit);
    },

    *watchBulkCreateCoupon() {
      yield takeEvery(
        promotionsAction.bulkCreateCoupon.REQUEST,
        bulkCreateCoupon
      );
    },

    *watchCreateCoupon() {
      yield takeEvery(promotionsAction.createCoupon.REQUEST, createCoupon);
    }
  }
};

const getPromotions = utilAction.bind(
  promotionsAction.getPromotions,
  promotionService.getPromotions
);

const getTotalPromotions = utilAction.bind(
  promotionsAction.getTotalPromotions,
  promotionService.getTotalPromotions
);

const addPromotion = utilAction.bind(
  promotionsAction.addPromotion,
  promotionService.addPromotion
);

const editPromotion = utilAction.bind(
  promotionsAction.editPromotion,
  promotionService.editPromotion
);

const deletePromotion = utilAction.bind(
  promotionsAction.deletePromotion,
  promotionService.deletePromotion
);

const getPromotion = utilAction.bind(
  promotionsAction.getPromotion,
  promotionService.getPromotion
);

const addPromotionMultiple = utilAction.bind(
  promotionsAction.addPromotionMultiple,
  promotionService.addPromotionMultiple
);

const bulkDeposit = utilAction.bind(
  promotionsAction.bulkDeposit,
  promotionService.bulkDeposit
);

const deposit = utilAction.bind(
  promotionsAction.deposit,
  promotionService.deposit
);

const bulkCreateCoupon = utilAction.bind(
  promotionsAction.bulkCreateCoupon,
  promotionService.bulkCreateCoupon
);

const createCoupon = utilAction.bind(
  promotionsAction.createCoupon,
  promotionService.createCoupon
);
