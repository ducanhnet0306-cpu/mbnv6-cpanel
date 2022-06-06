import { takeEvery } from 'redux-saga/effects';
import { bannerServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const bannerAction = {
  CLEAR_ALL_GET_BANNERS: 'BANNER_CLEAR_ALL_GET_BANNERS',
  clearAllGetBanners: () => action(bannerAction.CLEAR_ALL_GET_BANNERS),
  getBanners: { ...createRequestTypes('BANNER_GET_BANNERS') },
  publishBanner: { ...createRequestTypes('BANNER_PUBLISH_BANNER') },
  addBanner: { ...createRequestTypes('BANNER_ADD') },
  getBanner: { ...createRequestTypes('BANNER_GET_BANNER') },
  updateBanner: { ...createRequestTypes('BANNER_UPDATE') },
  deleteBanner: { ...createRequestTypes('BANNER_DELETE_BANNER') },
  CLEAR_ALL_MODIFY_BANNER: 'BANNER_CLEAR_ALL_MODIFY_BANNER',
  clearAllModifyBanner: () => action(bannerAction.CLEAR_ALL_MODIFY_BANNER),
  loadSysCodes: { ...createRequestTypes('BANNER_LOAD_BANNER') },

  saga: {
    *watchAll() {
      const saga = bannerAction.saga;
      const items = [
        saga.watchGetBanners,
        saga.watchPublishBanner,
        saga.watchGetBanner,
        saga.watchAddBanner,
        saga.watchUpdateBanner,
        saga.watchDeleteBanner,
        saga.watchLoadSysCodes
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetBanners() {
      yield takeEvery(bannerAction.getBanners.REQUEST, getBanners);
    },

    *watchPublishBanner() {
      yield takeEvery(bannerAction.publishBanner.REQUEST, publishBanner);
    },

    *watchAddBanner() {
      yield takeEvery(bannerAction.addBanner.REQUEST, addBanner);
    },

    *watchGetBanner() {
      yield takeEvery(bannerAction.getBanner.REQUEST, getBanner);
    },

    *watchUpdateBanner() {
      yield takeEvery(bannerAction.updateBanner.REQUEST, updateBanner);
    },

    *watchDeleteBanner() {
      yield takeEvery(bannerAction.deleteBanner.REQUEST, deleteBanner);
    },

    *watchLoadSysCodes() {
      yield takeEvery(bannerAction.loadSysCodes.REQUEST, loadSysCodes);
    }
  }
};

const getBanners = utilAction.bind(
  bannerAction.getBanners,
  bannerServices.getBanners
);

const publishBanner = utilAction.bind(
  bannerAction.publishBanner,
  bannerServices.publishBanner
);

const addBanner = utilAction.bind(
  bannerAction.addBanner,
  bannerServices.addBanner
);

const updateBanner = utilAction.bind(
  bannerAction.updateBanner,
  bannerServices.updateBanner
);

const deleteBanner = utilAction.bind(
  bannerAction.deleteBanner,
  bannerServices.deleteBanner
);

const getBanner = utilAction.bind(
  bannerAction.getBanner,
  bannerServices.getBanner
);

const loadSysCodes = utilAction.bind(
  bannerAction.loadSysCodes,
  bannerServices.loadSysCodes
);
