import { stringify } from 'query-string';
import { useApi } from './api';

const API_URL = process.env.MBNV6_API_URL + '/v1/';
const usePrivateApi = () => useApi(API_URL, true);

const mockApi = (success, data) =>
  new Promise(r =>
    setTimeout(() => {
      r({ success, response: data });
    }, 1500)
  );

const bannedDomains = (() => {
  const arr = [];
  for (let i = 0; i < 49; i++) {
    // arr.push({
    //   id: i + 1,
    //   domain: '@gmail.com ' + i,
    //   reason: 'Email cá nhân',
    //   created: new Date().toISOString()
    // });
  }
  return arr;
})();

const getBannedDomains = ({ offset, limit }) => ({
  total: bannedDomains.length,
  items: bannedDomains.slice(offset, offset + limit)
});

export const bannedDomainServices = {
  getList: p =>
    //usePrivateApi().get(`domains/banned`)
    mockApi(true, getBannedDomains(p)),
  getById: p =>
    mockApi(
      true,
      bannedDomains.find(i => i.id === p.id)
    ),
  delete: p => mockApi(true, { message: 'deleted' }),
  add: p => mockApi(true, { message: 'added', id: 2 }),
  edit: p => mockApi(true, { message: 'edited' })
};
