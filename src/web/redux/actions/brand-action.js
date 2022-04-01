import { takeEvery } from 'redux-saga/effects';
import { brandServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';
export const brandAction = {
  getBrandsByParentId: {
    ...createRequestTypes('BRAND_GET_BRANDS_BY_PARENT_ID')
  },
  getModelsByParentId: {
    ...createRequestTypes('BRAND_GET_MODELS_BY_PARENT_ID')
  },
  getBrand: { ...createRequestTypes('BRAND_GET_BRAND') },
  getModel: { ...createRequestTypes('BRAND_GET_MODEL') },

  saga: {
    *watchAll() {
      const saga = brandAction.saga;
      const items = [
        saga.watchGetBrandsByParentId,
        saga.watchGetModelsByParentId,
        saga.watchGetBrand,
        saga.watchGetModel
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetBrandsByParentId() {
      yield takeEvery(
        brandAction.getBrandsByParentId.REQUEST,
        getBrandsByParentId
      );
    },

    *watchGetModelsByParentId() {
      yield takeEvery(
        brandAction.getModelsByParentId.REQUEST,
        getModelsByParentId
      );
    },

    *watchGetBrand() {
      yield takeEvery(brandAction.getBrand.REQUEST, getBrand);
    },

    *watchGetModel() {
      yield takeEvery(brandAction.getModel.REQUEST, getModel);
    }
  }
};

const getBrandsByParentId = utilAction.bind(
  brandAction.getBrandsByParentId,
  brandServices.getBrandsByParentId
);

const getModelsByParentId = utilAction.bind(
  brandAction.getModelsByParentId,
  brandServices.getModelsByParentId
);

const getBrand = utilAction.bind(brandAction.getBrand, brandServices.getBrand);

const getModel = utilAction.bind(brandAction.getModel, brandServices.getModel);
