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

const getStatusName = i => {
  const r = i % 4;
  switch (r) {
    case 0:
    case 1:
      return 'Đang chờ duyệt';

    case 2:
      return 'Đã duyệt';

    case 3:
      return 'Đang chờ bổ sung';
  }
};

const list = (() => {
  const arr = [];
  for (let i = 0; i < 49; i++) {
    arr.push({
      id: i + 1,
      phone: '000000000' + i,
      name: 'Doanh nghiệp ' + i,
      avatar:
        i % 3 > 0
          ? 'https://stagingcdn.muaban.net/images/thumb-avatar/2024/03/22/074/d031325a104b43fdbe2de7a79621cc0c.jpg'
          : null,
      updated: new Date().toISOString(),
      status_id: i % 4 === 0 ? 1 : i % 4,
      status_name: getStatusName(i)
    });
  }
  return arr;
})();

const getList = ({ offset, limit }) => ({
  total: list.length,
  items: list.slice(offset, offset + limit)
});

export const orgServices = {
  getList: p =>
    //usePrivateApi().get(`domains/banned`)
    mockApi(true, getList(p)),
  getById: p =>
    mockApi(
      true,
      list.find(i => i.id === p.id)
    )
};
