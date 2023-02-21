import { utilAction, createRequestTypes, action } from '.';
import { takeEvery } from 'redux-saga/effects';
import { seoFAQServices } from 'services';

const PREFIX = 'SEO_FAQ_';

export const seoFAQAction = {
  getSeoFAQs: { ...createRequestTypes(PREFIX + 'GET_FAQS') },
  addSeoFAQ: { ...createRequestTypes(PREFIX + 'ADD_FAQ') },
  editSeoFAQ: { ...createRequestTypes(PREFIX + 'EDIT_FAQ') },
  deleteSeoFAQ: { ...createRequestTypes(PREFIX + 'DELETE_FAQ') },
  RESET: PREFIX + 'RESET',
  reset: () => action(seoFAQAction.RESET),

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = seoFAQAction.saga;
      const items = [
        saga.watchGetSeoFAQs,
        saga.watchAddSeoFAQ,
        saga.watchEditSeoFAQ,
        saga.watchDeleteSeoFAQ
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetSeoFAQs() {
      yield takeEvery(seoFAQAction.getSeoFAQs.REQUEST, getSeoFAQs);
    },
    *watchAddSeoFAQ() {
      yield takeEvery(seoFAQAction.addSeoFAQ.REQUEST, addSeoFAQ);
    },
    *watchEditSeoFAQ() {
      yield takeEvery(seoFAQAction.editSeoFAQ.REQUEST, editSeoFAQ);
    },
    *watchDeleteSeoFAQ() {
      yield takeEvery(seoFAQAction.deleteSeoFAQ.REQUEST, deleteSeoFAQ);
    }
  }
};

const getSeoFAQs = utilAction.bind(
  seoFAQAction.getSeoFAQs,
  seoFAQServices.getSeoFAQs
);

const addSeoFAQ = utilAction.bind(
  seoFAQAction.addSeoFAQ,
  seoFAQServices.addSeoFAQ
);

const editSeoFAQ = utilAction.bind(
  seoFAQAction.editSeoFAQ,
  seoFAQServices.editSeoFAQ
);

const deleteSeoFAQ = utilAction.bind(
  seoFAQAction.deleteSeoFAQ,
  seoFAQServices.deleteSeoFAQ
);
