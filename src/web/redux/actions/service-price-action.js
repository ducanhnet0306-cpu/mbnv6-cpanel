import { takeEvery } from 'redux-saga/effects';
import { servicePriceServices } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const servicePriceAction = {
  CLEAR_ALL_MESSAGE: 'SERVICE_PRICE_CLEAR_ALL_MESSAGE',
  clearAllMessage: () => action(servicePriceAction.CLEAR_ALL_MESSAGE, {}),

  getServicePricesByServiceId: {
    ...createRequestTypes('SERVICE_PRICES_GET_BY_SERVICE_ID')
  },
  getServicePriceById: { ...createRequestTypes('SERVICE_PRICES_GET') },
  createServicePrice: { ...createRequestTypes('SERVICE_PRICES_CREATE') },
  updateServicePrice: { ...createRequestTypes('SERVICE_PRICES_UPDATE') },
  deleteServicePrice: { ...createRequestTypes('SERVICE_PRICES_DELETE') },
  clearCacheServicePrice: {
    ...createRequestTypes('SERVICE_PRICE_CLEAR_CACHE')
  },
  getServiceCacheInterval: {
    ...createRequestTypes('SERVICE_PRICE_GET_SERVICE_CACHE_INTERVAL')
  },

  saga: {
    *watchAll() {
      const saga = servicePriceAction.saga;
      const items = [
        saga.watchGetServicePricesByServiceId,
        saga.watchGetServicePriceById,
        saga.watchCreateServicePrice,
        saga.watchUpdateServicePrice,
        saga.watchDeleteServicePrice,
        saga.watchClearCacheServicePrice,
        saga.watchGetServiceCacheInterval
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetServicePricesByServiceId() {
      yield takeEvery(
        servicePriceAction.getServicePricesByServiceId.REQUEST,
        getServicePricesByServiceId
      );
    },
    *watchGetServicePriceById() {
      yield takeEvery(
        servicePriceAction.getServicePriceById.REQUEST,
        getServicePriceById
      );
    },
    *watchCreateServicePrice() {
      yield takeEvery(
        servicePriceAction.createServicePrice.REQUEST,
        createServicePrice
      );
    },
    *watchUpdateServicePrice() {
      yield takeEvery(
        servicePriceAction.updateServicePrice.REQUEST,
        updateServicePrice
      );
    },
    *watchDeleteServicePrice() {
      yield takeEvery(
        servicePriceAction.deleteServicePrice.REQUEST,
        deleteServicePrice
      );
    },
    *watchClearCacheServicePrice() {
      yield takeEvery(
        servicePriceAction.clearCacheServicePrice.REQUEST,
        clearCacheServicePrice
      );
    },
    *watchGetServiceCacheInterval() {
      yield takeEvery(
        servicePriceAction.getServiceCacheInterval.REQUEST,
        getServiceCacheInterval
      );
    }
  }
};

const getServicePricesByServiceId = utilAction.bind(
  servicePriceAction.getServicePricesByServiceId,
  servicePriceServices.getServicePricesByServiceId
);

const getServicePriceById = utilAction.bind(
  servicePriceAction.getServicePriceById,
  servicePriceServices.getServicePriceById
);

const createServicePrice = utilAction.bind(
  servicePriceAction.createServicePrice,
  servicePriceServices.createServicePrice
);

const updateServicePrice = utilAction.bind(
  servicePriceAction.updateServicePrice,
  servicePriceServices.updateServicePrice
);

const deleteServicePrice = utilAction.bind(
  servicePriceAction.deleteServicePrice,
  servicePriceServices.deleteServicePrice
);

const clearCacheServicePrice = utilAction.bind(
  servicePriceAction.clearCacheServicePrice,
  servicePriceServices.clearCacheServicePrice
);

const getServiceCacheInterval = utilAction.bind(
  servicePriceAction.getServiceCacheInterval,
  servicePriceServices.getServiceCacheInterval
);
