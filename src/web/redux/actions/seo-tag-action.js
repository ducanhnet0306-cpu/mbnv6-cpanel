import { takeEvery } from 'redux-saga/effects';
import { seoTagServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const seoTagAction = {
  getSeoTagsListing: { ...createRequestTypes('SEO_TAGS_GET_LISTING') },
  getSeoTagsTotal: { ...createRequestTypes('SEO_TAGS_GET_TOTAL') },
  getSeoTag: { ...createRequestTypes('SEO_TAG_GET') },
  addSeoTag: { ...createRequestTypes('SEO_TAG_ADD') },
  putSeoTag: { ...createRequestTypes('SEO_TAG_PUT') },
  putRefreshTag: { ...createRequestTypes('REFRESH_SEO_TAG_PUT') },
  deleteSeoTag: { ...createRequestTypes('SEO_TAG_DELETE') },

  CLEAN_MESSAGE: 'SEO_TAGS_CLEAN_MESSAGE',
  cleanMessage: () => action(seoTagAction.CLEAN_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = seoTagAction.saga;
      const items = [
        saga.watchGetSeoTagsListing,
        saga.watchGetSeoTagsTotal,
        saga.watchGetSeoTag,
        saga.watchAddSeoTag,
        saga.watchPutSeoTag,
        saga.watchPutRefreshTag,
        saga.watchDeleteSeoTag
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetSeoTagsListing() {
      yield takeEvery(
        seoTagAction.getSeoTagsListing.REQUEST,
        getSeoTagsListing
      );
    },
    *watchGetSeoTagsTotal() {
      yield takeEvery(seoTagAction.getSeoTagsTotal.REQUEST, getSeoTagsTotal);
    },
    *watchGetSeoTag() {
      yield takeEvery(seoTagAction.getSeoTag.REQUEST, getSeoTag);
    },
    *watchAddSeoTag() {
      yield takeEvery(seoTagAction.addSeoTag.REQUEST, addSeoTag);
    },
    *watchPutSeoTag() {
      yield takeEvery(seoTagAction.putSeoTag.REQUEST, putSeoTag);
    },
    *watchPutRefreshTag() {
      yield takeEvery(seoTagAction.putRefreshTag.REQUEST, putRefreshTag);
    },
    *watchDeleteSeoTag() {
      yield takeEvery(seoTagAction.deleteSeoTag.REQUEST, deleteSeoTag);
    }
  }
};

const getSeoTagsListing = utilAction.bind(
  seoTagAction.getSeoTagsListing,
  seoTagServices.getSeoTagsListing
);
const getSeoTagsTotal = utilAction.bind(
  seoTagAction.getSeoTagsTotal,
  seoTagServices.getSeoTagsTotal
);
const getSeoTag = utilAction.bind(
  seoTagAction.getSeoTag,
  seoTagServices.getSeoTag
);
const deleteSeoTag = utilAction.bind(
  seoTagAction.deleteSeoTag,
  seoTagServices.deleteSeoTag
);
const addSeoTag = utilAction.bind(
  seoTagAction.addSeoTag,
  seoTagServices.addSeoTag
);
const putSeoTag = utilAction.bind(
  seoTagAction.putSeoTag,
  seoTagServices.putSeoTag
);
const putRefreshTag = utilAction.bind(
  seoTagAction.putRefreshTag,
  seoTagServices.putRefreshTag
);
