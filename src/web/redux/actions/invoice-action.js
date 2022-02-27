import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { invoiceServices } from 'services/invoice-services';

export const invoiceAction = {
  getInvoices: { ...createRequestTypes('INVOICE_GET_INVOICES') },
  getInvoiceById: { ...createRequestTypes('INVOICE_GET_INVOICE_BY_ID') },
  paidInvoice: { ...createRequestTypes('INVOICE_PAID_INVOICE') },
  CLEAN_MESSAGE: 'INVOICE_CLEAN_MESSAGE',
  cleanMessage: () => action(invoiceAction.CLEAN_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = invoiceAction.saga;
      const items = [
        saga.watchGetInvoices,
        saga.watchGetInvoiceById,
        saga.watchPaidInvoice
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

    *watchCleanMessage() {
      yield takeEvery(roleAction.CLEAN_MESSAGE, cleanMessage);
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
