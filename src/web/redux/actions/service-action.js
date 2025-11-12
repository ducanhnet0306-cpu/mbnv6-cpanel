import { action, createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { serviceServices } from 'services';

export const serviceAction = {
  CLEAR_GET_SERVICES_MESSAGE: 'SERVICE_CLEAR_GET_SERVICES_MESSAGE',
  clearGetServicesMessage: () =>
    action(serviceAction.CLEAR_GET_SERVICES_MESSAGE),
  getServices: { ...createRequestTypes('SERVICE_GET_SERVICES') },
  getAllServices: { ...createRequestTypes('SERVICE_GET_ALL') },
  getServicesBySite: { ...createRequestTypes('SERVICE_GET_BY_SITE') },

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = serviceAction.saga;
      const items = [saga.watchGetServices, saga.watchGetAllServices];

      yield utilAction.watchAll(items);
    },

    *watchGetServices() {
      yield takeEvery(serviceAction.getServices.REQUEST, getServices);
    },

    *watchGetAllServices() {
      yield takeEvery(serviceAction.getAllServices.REQUEST, getAllServices);
    },

    *watchGetServicesBySite() {
      yield takeEvery(
        serviceAction.getServicesBySite.REQUEST,
        getServicesBySite
      );
    }
  }
};

const getServices = utilAction.bind(
  serviceAction.getServices,
  serviceServices.getServices
);

const getAllServices = utilAction.bind(
  serviceAction.getAllServices,
  serviceServices.getAllServices
);

const getServicesBySite = utilAction.bind(
  serviceAction.getServicesBySite,
  serviceServices.getServicesBySite
);
