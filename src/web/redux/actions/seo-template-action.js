import { takeEvery } from 'redux-saga/effects';
import { categoryServices, seoTemplateServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleSeoTemplateActions = {
  CLEAN_MESSAGE: 'SEO_CLEAN_MESSAGE'
};

export const seoTemplateAction = {
  resetState: { type: 'SEO_TEMPLATE_INIT' },

  getSeoTemplates: { ...createRequestTypes('SEO_GET_SEO_TEMPLATES') },
  deleteSeoTemplate: { ...createRequestTypes('SEO_DELETE_SEO_TEMPLATES') },

  fakeSeoTemplates: { type: 'SEO_FAKE_SEO_TEMPLATES' },

  addSeoTemplate: { ...createRequestTypes('SEO_TEMPLATE_ADD') },
  getSeoTemplate: { ...createRequestTypes('SEO_TEMPLATE_GET') },
  putSeoTemplate: { ...createRequestTypes('SEO_TEMPLATE_PUT') },

  uploadImage: { ...createRequestTypes('SEO_UPLOAD_IMAGE_SEO') },

  getPageInitial: { ...createRequestTypes('SEO_GET_PAGE_INITIAL') },

  cleanMessage: () => action(singleSeoTemplateActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'SEO_SHOW_REPORT',
  showReport: p => action(seoTemplateAction.SHOW_REPORT, { p }),

  getCategoryConfig: { ...createRequestTypes('SEO_GET_CATEGORY_CONFIG') },
  saga: {
    *watchAll() {
      const saga = seoTemplateAction.saga;
      const items = [
        saga.watchGetSeoTemplates,
        saga.watchDeleteSeoTemplate,
        saga.watchAddSeoTemplate,
        saga.watchGetSeoTemplate,
        saga.watchPutSeoTemplate,
        saga.watchUploadImageSeo,
        saga.watchGetPageInitial,
        saga.watchGetCategoryConfig
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetSeoTemplates() {
      yield takeEvery(
        seoTemplateAction.getSeoTemplates.REQUEST,
        getSeoTemplates
      );
    },
    *watchDeleteSeoTemplate() {
      yield takeEvery(
        seoTemplateAction.deleteSeoTemplate.REQUEST,
        deleteSeoTemplate
      );
    },
    *watchAddSeoTemplate() {
      yield takeEvery(seoTemplateAction.addSeoTemplate.REQUEST, addSeoTemplate);
    },
    *watchGetSeoTemplate() {
      yield takeEvery(seoTemplateAction.getSeoTemplate.REQUEST, getSeoTemplate);
    },
    *watchPutSeoTemplate() {
      yield takeEvery(seoTemplateAction.putSeoTemplate.REQUEST, putSeoTemplate);
    },
    *watchUploadImageSeo() {
      yield takeEvery(seoTemplateAction.uploadImage.REQUEST, uploadImage);
    },
    *watchGetPageInitial() {
      yield takeEvery(seoTemplateAction.getPageInitial.REQUEST, getPageInitial);
    },
    *watchGetCategoryConfig() {
      yield takeEvery(
        seoTemplateAction.getCategoryConfig.REQUEST,
        getCategoryConfig
      );
    }
  }
};

const getSeoTemplates = utilAction.bind(
  seoTemplateAction.getSeoTemplates,
  seoTemplateServices.getSeoTemplates
);
const deleteSeoTemplate = utilAction.bind(
  seoTemplateAction.deleteSeoTemplate,
  seoTemplateServices.deleteSeoTemplate
);
const addSeoTemplate = utilAction.bind(
  seoTemplateAction.addSeoTemplate,
  seoTemplateServices.addSeoTemplate
);
const getSeoTemplate = utilAction.bind(
  seoTemplateAction.getSeoTemplate,
  seoTemplateServices.getSeoTemplate
);
const putSeoTemplate = utilAction.bind(
  seoTemplateAction.putSeoTemplate,
  seoTemplateServices.putSeoTemplate
);
const uploadImage = utilAction.bind(
  seoTemplateAction.uploadImage,
  seoTemplateServices.uploadImage
);
const getPageInitial = utilAction.bind(
  seoTemplateAction.getPageInitial,
  seoTemplateServices.getPageInitial
);
const getCategoryConfig = utilAction.bind(
  seoTemplateAction.getCategoryConfig,
  categoryServices.getCategoryConfig
);
