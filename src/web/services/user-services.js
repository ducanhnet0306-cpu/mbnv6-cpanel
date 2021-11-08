import { api } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL;

async function callApi(url, p, method, authorize, root = IDENTITY_API_URL) {
  return await api.call(root + url, p, method, authorize);
}

async function getApi(url, p, authorize, root = IDENTITY_API_URL) {
  return await api.call(root + url, p, 'GET', authorize);
}

export default {
  login: (p) => callApi('/v1/users/login', p),
  self: () => callApi('/v1/users/self', null, 'GET'),
  logout: () => callApi('/v1/users/logout'),
  getSetting: () => callApi('/v1/users/get-setting'),
  updateSetting: (p) => callApi('/v1/users/update-setting', p),
  getMessagses: (p) => callApi('/v1/users/get-notifications', p),
  readMessage: (p) => callApi(`/v1/users/read-message?${stringify(p)}`),
  deleteMessage: (p) => callApi(`/v1/users/delete-message?${stringify(p)}`),
  readAllMessages: () => callApi(`/v1/users/read-all-messages`),
  getById: (p) => getApi(`/v1/users/${p.id}`, null, true),

  compactCpanels: () => getApi(`/v1/users/compact-cpanels`, null, true),


  getFunctions: (p) => callApi(`/v1/functions?offset=${p.offset}&limit=${p.limit}&keyword=${p.keyword}`, p ,'GET', true),
  deleteFunctionById: (p) => callApi(`/v1/functions/${p.id}`, p, "DELETE", true),
}
