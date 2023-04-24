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
  getBrandCategoriesParent: {
    ...createRequestTypes('BRAND_GET_BRAND_CATEGORIES_PARENT')
  },
  getBrand: { ...createRequestTypes('BRAND_GET_BRAND') },
  getModel: { ...createRequestTypes('BRAND_GET_MODEL') },
  addBrand: {
    ...createRequestTypes('BRAND_ADD_BRAND')
  },
  updateBrand: {
    ...createRequestTypes('BRAND_UPDATE_BRAND')
  },
  getBrandById: { ...createRequestTypes('BRAND_GET_BRAND_BY_ID') },

  cpanelGetBrandsByParentId: {
    ...createRequestTypes('BRAND_CPANEL_GET_BRANDS_BY_PARENT_ID')
  },

  enableBrand: { ...createRequestTypes('BRAND_ENABLE_BRAND') },
  deleteBrand: { ...createRequestTypes('BRAND_DELETE_BRAND') },

  CLEAR_MESSAGE: 'BRAND_CLEAR_MESSAGE',
  clearMessage: () => action(brandAction.CLEAR_MESSAGE),
  CLEAR_DATA_CPANEL_GET_BRANDS_BY_PARENT_ID:
    'BRAND_CLEAR_DATA_CPANEL_GET_BRANDS_BY_PARENT_ID',
  clearDataCpanelGetBrandsByParentId: () =>
    action(brandAction.CLEAR_DATA_CPANEL_GET_BRANDS_BY_PARENT_ID),
  CLEAR_ALL_MODIFY_BRAND: 'BRAND_CLEAR_ALL_MODIFY_BRAND',
  clearAllModifyBrand: () => action(brandAction.CLEAR_ALL_MODIFY_BRAND),
  addBulkModel: { ...createRequestTypes('BRAND_ADD_BULK_MODEL') },
  buildUrl: { ...createRequestTypes('BRAND_BUILD_URL') },
  clearMsg: {
    type: 'BRAND_CLEAR_MSG',
    clear: attr => ({ type: brandAction.clearMsg.type, attr })
  },

  saga: {
    *watchAll() {
      const saga = brandAction.saga;
      const items = [
        saga.watchGetBrandsByParentId,
        saga.watchGetModelsByParentId,
        saga.watchGetBrandCategoriesParent,
        saga.watchCpanelGetBrandsByParentId,
        saga.watchGetBrand,
        saga.watchGetModel,
        saga.watchEnableBrand,
        saga.watchDeleteBrand,
        saga.watchAddBrand,
        saga.watchUpdateBrand,
        saga.watchGetBrandById,
        saga.watchAddBulkModel,
        saga.watchBuildUrl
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
    *watchGetBrandCategoriesParent() {
      yield takeEvery(
        brandAction.getBrandCategoriesParent.REQUEST,
        getBrandCategoriesParent
      );
    },
    *watchCpanelGetBrandsByParentId() {
      yield takeEvery(
        brandAction.cpanelGetBrandsByParentId.REQUEST,
        cpanelGetBrandsByParentId
      );
    },
    *watchGetBrand() {
      yield takeEvery(brandAction.getBrand.REQUEST, getBrand);
    },

    *watchGetModel() {
      yield takeEvery(brandAction.getModel.REQUEST, getModel);
    },

    *watchEnableBrand() {
      yield takeEvery(brandAction.enableBrand.REQUEST, enableBrand);
    },

    *watchDeleteBrand() {
      yield takeEvery(brandAction.deleteBrand.REQUEST, deleteBrand);
    },
    *watchAddBrand() {
      yield takeEvery(brandAction.addBrand.REQUEST, addBrand);
    },
    *watchUpdateBrand() {
      yield takeEvery(brandAction.updateBrand.REQUEST, updateBrand);
    },
    *watchGetBrandById() {
      yield takeEvery(brandAction.getBrandById.REQUEST, getBrandById);
    },
    *watchAddBulkModel() {
      yield takeEvery(brandAction.addBulkModel.REQUEST, addBulkModel);
    },
    *watchBuildUrl() {
      yield takeEvery(brandAction.buildUrl.REQUEST, buildUrl);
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

const getBrandCategoriesParent = utilAction.bind(
  brandAction.getBrandCategoriesParent,
  brandServices.getBrandCategoriesParent
);

const getBrand = utilAction.bind(brandAction.getBrand, brandServices.getBrand);

const getModel = utilAction.bind(brandAction.getModel, brandServices.getModel);

const cpanelGetBrandsByParentId = utilAction.bind(
  brandAction.cpanelGetBrandsByParentId,
  brandServices.cpanelGetBrandsByParentId
);

const enableBrand = utilAction.bind(
  brandAction.enableBrand,
  brandServices.enableBrand
);

const deleteBrand = utilAction.bind(
  brandAction.deleteBrand,
  brandServices.deleteBrand
);
const addBrand = utilAction.bind(brandAction.addBrand, brandServices.addBrand);

const updateBrand = utilAction.bind(
  brandAction.updateBrand,
  brandServices.updateBrand
);

const getBrandById = utilAction.bind(
  brandAction.getBrandById,
  brandServices.getBrandById
);

const addBulkModel = utilAction.bind(
  brandAction.addBulkModel,
  brandServices.addBulkModel
);

const buildUrl = utilAction.bind(brandAction.buildUrl, brandServices.buildUrl);
