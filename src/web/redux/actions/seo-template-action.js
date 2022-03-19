import { takeEvery } from 'redux-saga/effects';
import { seoTemplateServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleSeoActions = {
  CLEAN_MESSAGE: 'SEO_CLEAN_MESSAGE'
};

export const seoTemplateAction = {
  getSeoTemplates: { ...createRequestTypes('SEO_GET_SEO_TEMPLATES') },
  deleteSeoTemplate: { ...createRequestTypes('SEO_DELETE_SEO_TEMPLATES') },
  addSeo: { ...createRequestTypes('SEO_ADD_SEO') },
  editSeo: { ...createRequestTypes('SEO_EDIT_SEO') },
  uploadImage: { ...createRequestTypes('SEO_UPLOAD_IMAGE_SEO') },

  cleanMessage: () => action(singleSeoActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'SEO_SHOW_REPORT',
  showReport: p => action(seoTemplateAction.SHOW_REPORT, { p }),

  saga: {
    *watchAll() {
      const saga = seoTemplateAction.saga;
      const items = [
        saga.watchGetSeoTemplates,
        saga.watchDeleteSeoTemplate,
        saga.watchAddSeo,
        saga.watchEditSeo,
        saga.watchUploadImageSeo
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
    *watchAddSeo() {
      yield takeEvery(seoTemplateAction.addSeo.REQUEST, addSeo);
    },
    *watchEditSeo() {
      yield takeEvery(seoTemplateAction.editSeo.REQUEST, editSeo);
    },
    *watchUploadImageSeo() {
      yield takeEvery(seoTemplateAction.uploadImage.REQUEST, uploadImage);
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
const addSeo = utilAction.bind(
  seoTemplateAction.addSeo,
  seoTemplateServices.addSeo
);
const editSeo = utilAction.bind(
  seoTemplateAction.editSeo,
  seoTemplateServices.editSeo
);
const uploadImage = utilAction.bind(
  seoTemplateAction.uploadImage,
  seoTemplateServices.uploadImage
);
