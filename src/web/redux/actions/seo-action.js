import { takeEvery } from 'redux-saga/effects';
import { categoryServices, seoServices, exportServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleSeoActions = {
  CLEAN_MESSAGE: 'SEO_CLEAN_MESSAGE'
};

export const seoAction = {
  resetState: { type: 'SEOS_INIT' },

  getSeos: { ...createRequestTypes('SEOS_GET_SEOS') },
  deleteSeo: { ...createRequestTypes('SEOS_DELETE_SEO') },

  addSeo: { ...createRequestTypes('SEOS_ADD') },
  getSeo: { ...createRequestTypes('SEOS_GET') },
  putSeo: { ...createRequestTypes('SEOS_PUT') },
  putSeoApprove: { ...createRequestTypes('SEOS_PUT_APPROVE') },

  uploadImage: { ...createRequestTypes('SEOS_UPLOAD_IMAGE_SEO') },

  getPageInitial: { ...createRequestTypes('SEOS_GET_PAGE_INITIAL') },

  cleanMessage: () => action(singleSeoActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'SEOS_SHOW_REPORT',
  showReport: p => action(seoAction.SHOW_REPORT, { p }),

  getCategoryConfig: { ...createRequestTypes('SEOS_GET_CATEGORY_CONFIG') },
  publish: { ...createRequestTypes('SEOS_PUBLISH') },
  RESET_STATE_LIST_PAGE: 'SEOS_RESET_STATE_LIST_PAGE',
  resetStateListPage: () => action(seoAction.RESET_STATE_LIST_PAGE),
  RESET_ADD_UPDATE_PAGE: 'SEOS_RESET_ADD_UPDATE_PAGE',
  resetAddUpdatePage: () => action(seoAction.RESET_ADD_UPDATE_PAGE),
  getSeoTags: { ...createRequestTypes('SEOS_GET_SEO_TAGS') },
  addSeoTag: { ...createRequestTypes('SEO_ADD_SEO_TAG') },
  CLEAR_GET_SEO_MESSAGE: 'SEO_CLEAR_GET_SEO_MESSAGE',
  clearGetSeoMessage: () => action(seoAction.CLEAR_GET_SEO_MESSAGE),
  applySeo: { ...createRequestTypes('SEO_APPLY') },
  getSeoExportStatus: { ...createRequestTypes('SEOS_GET_EXPORT_STATUS') },
  exportSeoData: { ...createRequestTypes('SEOS_EXPORT_SEO_DATA') },

  saga: {
    *watchAll() {
      const saga = seoAction.saga;
      const items = [
        saga.watchGetSeos,
        saga.watchDeleteSeo,
        saga.watchAddSeo,
        saga.watchGetSeo,
        saga.watchPutSeo,
        saga.watchUploadImageSeo,
        saga.watchGetPageInitial,
        saga.watchGetCategoryConfig,
        saga.watchPutSeoApprove,
        saga.watchPublish,
        saga.watchGetSeoTags,
        saga.watchAddSeoTag,
        saga.watchApplySeo,
        saga.watchGetSeoExportStatus,
        saga.watchExportSeoData
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetSeos() {
      yield takeEvery(seoAction.getSeos.REQUEST, getSeos);
    },
    *watchDeleteSeo() {
      yield takeEvery(seoAction.deleteSeo.REQUEST, deleteSeo);
    },
    *watchAddSeo() {
      yield takeEvery(seoAction.addSeo.REQUEST, addSeo);
    },
    *watchGetSeo() {
      yield takeEvery(seoAction.getSeo.REQUEST, getSeo);
    },
    *watchPutSeo() {
      yield takeEvery(seoAction.putSeo.REQUEST, putSeo);
    },
    *watchUploadImageSeo() {
      yield takeEvery(seoAction.uploadImage.REQUEST, uploadImage);
    },
    *watchGetPageInitial() {
      yield takeEvery(seoAction.getPageInitial.REQUEST, getPageInitial);
    },
    *watchGetCategoryConfig() {
      yield takeEvery(seoAction.getCategoryConfig.REQUEST, getCategoryConfig);
    },
    *watchPutSeoApprove() {
      yield takeEvery(seoAction.putSeoApprove.REQUEST, putSeoApprove);
    },
    *watchPublish() {
      yield takeEvery(seoAction.publish.REQUEST, publish);
    },
    *watchGetSeoTags() {
      yield takeEvery(seoAction.getSeoTags.REQUEST, getSeoTags);
    },
    *watchAddSeoTag() {
      yield takeEvery(seoAction.addSeoTag.REQUEST, addSeoTag);
    },
    *watchApplySeo() {
      yield takeEvery(seoAction.applySeo.REQUEST, applySeo);
    },
    *watchGetSeoExportStatus() {
      yield takeEvery(seoAction.getSeoExportStatus.REQUEST, getSeoExportStatus);
    },
    *watchExportSeoData() {
      yield takeEvery(seoAction.exportSeoData.REQUEST, exportSeoData);
    }
  }
};

const getSeos = utilAction.bind(seoAction.getSeos, seoServices.getSeos);
const deleteSeo = utilAction.bind(seoAction.deleteSeo, seoServices.deleteSeo);
const addSeo = utilAction.bind(seoAction.addSeo, seoServices.addSeo);
const getSeo = utilAction.bind(seoAction.getSeo, seoServices.getSeo);
const putSeo = utilAction.bind(seoAction.putSeo, seoServices.putSeo);
const uploadImage = utilAction.bind(
  seoAction.uploadImage,
  seoServices.uploadImage
);
const getPageInitial = utilAction.bind(
  seoAction.getPageInitial,
  seoServices.getPageInitial
);
const getCategoryConfig = utilAction.bind(
  seoAction.getCategoryConfig,
  categoryServices.getCategoryConfig
);

const putSeoApprove = utilAction.bind(
  seoAction.putSeoApprove,
  seoServices.putSeoApprove
);

const publish = utilAction.bind(seoAction.publish, seoServices.publish);

const getSeoTags = utilAction.bind(
  seoAction.getSeoTags,
  seoServices.getSeoTags
);

const addSeoTag = utilAction.bind(seoAction.addSeoTag, seoServices.addSeoTags);

const applySeo = utilAction.bind(seoAction.applySeo, seoServices.applySeo);

const getSeoExportStatus = utilAction.bind(
  seoAction.getSeoExportStatus,
  exportServices.getSeoExportStatus
);

const exportSeoData = utilAction.bind(
  seoAction.exportSeoData,
  exportServices.exportSeoData
);
