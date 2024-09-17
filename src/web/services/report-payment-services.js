const { useApi } = require('./api');

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';

const usePrivateIdentityApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateWalletApi = () => useApi(WALLET_API_URL, true);

export const reportPaymentServices = {
  getReportPayment: p =>
    usePrivateIdentityApi().post('report-revenues/report-payment', p),
  getDetailReportPayment: p =>
    usePrivateWalletApi().post('reports/report-payment/detail', p)
};
