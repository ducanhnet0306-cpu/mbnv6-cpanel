import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes } from '.';
import { taxInvoicesServices } from 'services';

const type = 'TAX_INVOICE';

export const taxInvoicesAction = {
  getProducts: {
    ...createRequestTypes(`${type}_GET_PRODUCTS`)
  },
  saga: {
    *watchAll() {
      const saga = taxInvoicesAction.saga;
      const items = [saga.watchGetProducts];
      yield utilAction.watchAll(items);
    },
    *watchGetProducts() {
      yield takeEvery(taxInvoicesAction.getProducts.REQUEST, getProducts);
    }
  }
};

const getProducts = utilAction.bind(
  taxInvoicesAction.getProducts,
  taxInvoicesServices.getProducts
);
