import { action, createRequestTypes, utilAction } from './util-action';
import { serviceOffersServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const serviceOffersAction = {
  getServiceOffers: { ...createRequestTypes('GET_SERVICE_OFFERS') },
  getTotalServiceOffers: { ...createRequestTypes('GET_TOTAL_SERVICE_OFFERS') },
  addServiceOffers: { ...createRequestTypes('ADD_SERVICE_OFFERS') },
  editServiceOffers: { ...createRequestTypes('EDIT_SERVICE_OFFERS') },
  deleteServiceOffers: { ...createRequestTypes('DELETE_SERVICE_OFFERS') },
  getServiceOffersDetail: {
    ...createRequestTypes('GET_SERVICE_OFFERS_DETAIL')
  },

  CLEAN_MESSAGE: 'SERVICE_OFFERS_CLEAN_MESSAGE',
  cleanMessage: () => action(serviceOffersAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = serviceOffersAction.saga;
      const items = [
        saga.watchGetServiceOffers,
        saga.watchGetTotalServiceOffers,
        saga.watchAddServiceOffers,
        saga.watchEditServiceOffers,
        saga.watchDeleteServiceOffers,
        saga.watchGetServiceOffersDetail
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetServiceOffers() {
      yield takeEvery(
        serviceOffersAction.getServiceOffers.REQUEST,
        getServiceOffers
      );
    },

    *watchGetTotalServiceOffers() {
      yield takeEvery(
        serviceOffersAction.getTotalServiceOffers.REQUEST,
        getTotalServiceOffers
      );
    },

    *watchAddServiceOffers() {
      yield takeEvery(
        serviceOffersAction.addServiceOffers.REQUEST,
        addServiceOffers
      );
    },

    *watchEditServiceOffers() {
      yield takeEvery(
        serviceOffersAction.editServiceOffers.REQUEST,
        editServiceOffers
      );
    },

    *watchDeleteServiceOffers() {
      yield takeEvery(
        serviceOffersAction.deleteServiceOffers.REQUEST,
        deleteServiceOffers
      );
    },

    *watchGetServiceOffersDetail() {
      yield takeEvery(
        serviceOffersAction.getServiceOffersDetail.REQUEST,
        getServiceOffersDetail
      );
    }
  }
};

const getServiceOffers = utilAction.bind(
  serviceOffersAction.getServiceOffers,
  serviceOffersServices.getServiceOffers
);

const getTotalServiceOffers = utilAction.bind(
  serviceOffersAction.getTotalServiceOffers,
  serviceOffersServices.getTotalServiceOffers
);

const addServiceOffers = utilAction.bind(
  serviceOffersAction.addServiceOffers,
  serviceOffersServices.addServiceOffers
);

const editServiceOffers = utilAction.bind(
  serviceOffersAction.editServiceOffers,
  serviceOffersServices.editServiceOffers
);

const deleteServiceOffers = utilAction.bind(
  serviceOffersAction.deleteServiceOffers,
  serviceOffersServices.deleteServiceOffers
);

const getServiceOffersDetail = utilAction.bind(
  serviceOffersAction.getServiceOffersDetail,
  serviceOffersServices.getServiceOffersDetail
);
