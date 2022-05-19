import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes, utilAction } from '.';
import { paygateTransServices } from '../../services';
import { action } from './util-action';
export const paygateTransAction = {
  getPaygateTrans: { ...createRequestTypes('PAYGATE_TRANS_GET_PAYGATE_TRANS') },
  getPaygateTran: { ...createRequestTypes('PAYGATE_TRANS_GET_PAYGATE_TRAN') },
  updatePaygateTran: {
    ...createRequestTypes('PAYGATE_TRANS_UPDATE_PAYGATE_TRAN')
  },
  checkPaygateTranStatus: {
    ...createRequestTypes('PAYGATE_TRANS_CHECK_PAYGATE_TRAN_STATUS')
  },
  PAYGATE_TRANS_CLEAN_MESSAGE: 'PAYGATE_TRANS_CLEAN_MESSAGE',
  paygateTranscleanMessage: () =>
    action(paygateTransAction.PAYGATE_TRANS_CLEAN_MESSAGE, {}),

  refundPaygateTrans: { ...createRequestTypes('PAYGATE_TRANS_REFUND') },
  resetState: { type: 'PAYGATE_TRANS_INIT' },
  
  saga: {
    *watchAll() {
      const saga = paygateTransAction.saga;
      const items = [
        saga.watchGetPaygateTrans,
        saga.watchGetPaygateTran,
        saga.watchUpdatePaygateTran,
        saga.watchCheckPaygateTranStatus,
        saga.watchRefundPaygateTrans
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetPaygateTrans() {
      yield takeEvery(
        paygateTransAction.getPaygateTrans.REQUEST,
        getPaygateTrans
      );
    },
    *watchGetPaygateTran() {
      yield takeEvery(
        paygateTransAction.getPaygateTran.REQUEST,
        getPaygateTran
      );
    },
    *watchUpdatePaygateTran() {
      yield takeEvery(
        paygateTransAction.updatePaygateTran.REQUEST,
        updatePaygateTran
      );
    },
    *watchCheckPaygateTranStatus() {
      yield takeEvery(
        paygateTransAction.checkPaygateTranStatus.REQUEST,
        checkPaygateTranStatus
      );
    },
    *watchRefundPaygateTrans() {
      yield takeEvery(
        paygateTransAction.refundPaygateTrans.REQUEST,
        refundPaygateTrans
      );
    }
  }
};

const getPaygateTrans = utilAction.bind(
  paygateTransAction.getPaygateTrans,
  paygateTransServices.getPaygateTrans
);

const getPaygateTran = utilAction.bind(
  paygateTransAction.getPaygateTran,
  paygateTransServices.getPaygateTran
);

const updatePaygateTran = utilAction.bind(
  paygateTransAction.updatePaygateTran,
  paygateTransServices.updatePaygateTran
);

const checkPaygateTranStatus = utilAction.bind(
  paygateTransAction.checkPaygateTranStatus,
  paygateTransServices.checkPaygateTranStatus
);

const refundPaygateTrans = utilAction.bind(
  paygateTransAction.refundPaygateTrans,
  paygateTransServices.refundPaygateTrans
);