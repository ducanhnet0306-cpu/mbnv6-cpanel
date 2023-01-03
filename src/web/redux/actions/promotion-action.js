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

  CLEAN_MESSAGE: 'PROMOTIONS_CLEAN_MESSAGE',
  cleanMessage: () => action(promotionsAction.CLEAN_MESSAGE),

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
        saga.watchAddPromotionMultiple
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
