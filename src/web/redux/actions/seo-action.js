import { takeEvery } from 'redux-saga/effects';
import { seoServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleSeoActions = {
  CLEAN_MESSAGE: 'SEO_CLEAN_MESSAGE'
};

export const seoAction = {
  getSeo: { ...createRequestTypes('SEO_GET_SEO') },
  deleteSeo: { ...createRequestTypes('SEO_DELETE_SEO') },
  addSeo: { ...createRequestTypes('SEO_ADD_SEO') },
  editSeo: { ...createRequestTypes('SEO_EDIT_SEO') },
  uploadImage: { ...createRequestTypes('SEO_UPLOAD_IMAGE_SEO') },

  cleanMessage: () => action(singleSeoActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'SEO_SHOW_REPORT',
  showReport: p => action(seoAction.SHOW_REPORT, { p }),

  saga: {
    *watchAll() {
      const saga = seoAction.saga;
      const items = [
        saga.watchGetSeo,
        saga.watchDeleteSeo,
        saga.watchAddSeo,
        saga.watchEditSeo,
        saga.watchUploadImageSeo
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetSeo() {
      yield takeEvery(seoAction.getSeo.REQUEST, getSeo);
    },
    *watchDeleteSeo() {
      yield takeEvery(seoAction.deleteSeo.REQUEST, deleteSeo);
    },
    *watchAddSeo() {
      yield takeEvery(seoAction.addSeo.REQUEST, addSeo);
    },
    *watchEditSeo() {
      yield takeEvery(seoAction.editSeo.REQUEST, editSeo);
    },
    *watchUploadImageSeo() {
      yield takeEvery(seoAction.uploadImage.REQUEST, uploadImage);
    }
  }
};

const getSeo = utilAction.bind(seoAction.getSeo, seoServices.getSeo);
const deleteSeo = utilAction.bind(seoAction.deleteSeo, seoServices.deleteSeo);
const addSeo = utilAction.bind(seoAction.addSeo, seoServices.addSeo);
const editSeo = utilAction.bind(seoAction.editSeo, seoServices.editSeo);
const uploadImage = utilAction.bind(
  seoAction.uploadImage,
  seoServices.uploadImage
);
