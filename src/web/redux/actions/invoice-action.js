import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { invoiceServices } from 'services/invoice-services';

export const invoiceAction = {
  getInvoices: { ...createRequestTypes('INVOICE_GET_INVOICES') },
  getInvoiceById: { ...createRequestTypes('INVOICE_GET_INVOICE_BY_ID') },
  paidInvoice: { ...createRequestTypes('INVOICE_PAID_INVOICE') },
  getLatestInvoices: { ...createRequestTypes('INVOICE_GET_LATEST_INVOICES') },
  CLEAN_MESSAGE: 'INVOICE_CLEAN_MESSAGE',
  cleanMessage: () => action(invoiceAction.CLEAN_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = invoiceAction.saga;
      const items = [
        saga.watchGetInvoices,
        saga.watchGetInvoiceById,
        saga.watchPaidInvoice,
        saga.watchGetLatestInvoices
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetInvoices() {
      yield takeEvery(invoiceAction.getInvoices.REQUEST, getInvoices);
    },

    *watchGetInvoiceById() {
      yield takeEvery(invoiceAction.getInvoiceById.REQUEST, getInvoiceById);
    },

    *watchPaidInvoice() {
      yield takeEvery(invoiceAction.paidInvoice.REQUEST, paidInvoice);
    },

    *watchGetLatestInvoices() {
      yield takeEvery(
        invoiceAction.getLatestInvoices.REQUEST,
        getLatestInvoices
      );
    }
  }
};

const getInvoices = utilAction.bind(
  invoiceAction.getInvoices,
  invoiceServices.getInvoices
);

const getInvoiceById = utilAction.bind(
  invoiceAction.getInvoiceById,
  invoiceServices.getInvoiceById
);

const paidInvoice = utilAction.bind(
  invoiceAction.paidInvoice,
  invoiceServices.paidInvoice
);

const getLatestInvoices = utilAction.bind(
  invoiceAction.getLatestInvoices,
  invoiceServices.getLatestInvoices
);
