import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { loyaltySettingServices } from 'services';

const type = 'LOYALTY_SETTING';

export const loyaltySettingAction = {
  /* Get listing */
  getLoyalties: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },
  CLEAN_MESSAGE_GET_LOYALTIES: `${type}_CLEAN_MESSAGE_GET_LOYALTIES`,
  cleanMessageGetLoyalties: () =>
    action(loyaltySettingAction.CLEAN_MESSAGE_GET_LOYALTIES),

  /* Create */
  createLoyalty: {
    ...createRequestTypes(`${type}_CREATE_LOYALTY`)
  },
  CLEAN_MESSAGE_ADD_LOYALTY: `${type}_CLEAN_MESSAGE_ADD_LOYALTY`,
  cleanMessageAddLoyalty: () =>
    action(loyaltySettingAction.CLEAN_MESSAGE_ADD_LOYALTY),
  /* Detail */
  getDetailLoyalty: {
    ...createRequestTypes(`${type}_GET_DETAIL`)
  },

  /* Delete */
  deleteLoyalty: {
    ...createRequestTypes(`${type}_DELETE_LOYALTY`)
  },
  CLEAN_MESSAGE_DELETE: `${type}_CLEAN_MESSAGE_DELETE`,
  cleanMessageDelete: () => action(loyaltySettingAction.CLEAN_MESSAGE_DELETE),

  /* Update */
  updateLoyalty: {
    ...createRequestTypes(`${type}_UPDATE_LOYALTY`)
  },
  CLEAN_MESSAGE_UPDATE: `${type}_CLEAN_MESSAGE_UPDATE`,
  cleanMessageUpdate: () => action(loyaltySettingAction.CLEAN_MESSAGE_UPDATE),

  saga: {
    *watchAll() {
      const saga = loyaltySettingAction.saga;
      const items = [
        saga.watchGetLoyalties,
        saga.watchCreateLoyalty,
        saga.watchDeleteLoyalty,
        saga.watchGetDetailLoyalty,
        saga.watchUpdateLoyalty
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetLoyalties() {
      yield takeEvery(loyaltySettingAction.getLoyalties.REQUEST, getLoyalties);
    },
    *watchCreateLoyalty() {
      yield takeEvery(
        loyaltySettingAction.createLoyalty.REQUEST,
        createLoyalty
      );
    },
    *watchDeleteLoyalty() {
      yield takeEvery(
        loyaltySettingAction.deleteLoyalty.REQUEST,
        deleteLoyalty
      );
    },
    *watchGetDetailLoyalty() {
      yield takeEvery(
        loyaltySettingAction.getDetailLoyalty.REQUEST,
        getDetailLoyalty
      );
    },
    *watchUpdateLoyalty() {
      yield takeEvery(
        loyaltySettingAction.updateLoyalty.REQUEST,
        updateLoyalty
      );
    }
  }
};

const getLoyalties = utilAction.bind(
  loyaltySettingAction.getLoyalties,
  loyaltySettingServices.getLoyalties
);

const createLoyalty = utilAction.bind(
  loyaltySettingAction.createLoyalty,
  loyaltySettingServices.createLoyalty
);

const deleteLoyalty = utilAction.bind(
  loyaltySettingAction.deleteLoyalty,
  loyaltySettingServices.deleteLoyalty
);

const getDetailLoyalty = utilAction.bind(
  loyaltySettingAction.getDetailLoyalty,
  loyaltySettingServices.getDetailLoyalty
);

const updateLoyalty = utilAction.bind(
  loyaltySettingAction.updateLoyalty,
  loyaltySettingServices.updateLoyalty
);
