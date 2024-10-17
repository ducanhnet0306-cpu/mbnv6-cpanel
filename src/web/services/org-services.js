import { parse, stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';
const useJobPrivateApi = () => useApi(JOB_API_URL, true);

const mockApi = (success, data) =>
  new Promise(r =>
    setTimeout(() => {
      r({ success, response: data });
    }, 1000)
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
      logo:
        i % 3 > 0
          ? 'https://stagingcdn.muaban.net/images/thumb-avatar/2024/03/22/074/d031325a104b43fdbe2de7a79621cc0c.jpg'
          : null,
      updated: new Date().toISOString(),
      status_id: i % 4 === 0 ? 1 : i % 4,
      status_name: getStatusName(i),
      org: {
        id: i + 1,
        org_size: 1600,
        logo:
          i % 3 > 0
            ? 'https://stagingcdn.muaban.net/images/thumb-avatar/2024/03/22/074/d031325a104b43fdbe2de7a79621cc0c.jpg'
            : null,
        name: 'Doanh nghiệp ' + i,
        industry_ids: [1700, 1701],
        site_url: 'https://test.com',
        tax_code: '000012' + (i + 1),
        address: 'Quan 1, HCMC',
        is_rejected: null,
        errors: [{ id: 1 }],
        org_type_display: 'Doanh nghiệp',
        about: `Meta Tech is a provider of technology solutions and services
        blockchain applications to customers around the world.With the motto of professional and creative operation, the company aims to create a dynamic working environment and bring many benefits for employees. Meta Tech is an organization of employees  who make efforts and contribute to the development of the company and then receive worthy rewards as well as attractive remuneration. The company's operating principle is to focus on harnessing the power of blockchain technology and putting effort into in each project towards competitive quality in the field throughout the world market.`
      },
      attachments: {
        files: [
          { id: 1, title: 'file1.pdf', url: 'http' },
          { id: 2, title: 'file2.pdf', url: 'http' },
          { id: 3, title: 'file3.pdf', url: 'http' },
          { id: 4, title: 'file4.pdf', url: 'http' },
          { id: 5, title: 'file4.pdf', url: 'http' },
          { id: 6, title: 'file4444444.pdf', url: 'http' },
          { id: 7, title: 'file41111114.pdf', url: 'http' },
          { id: 8, title: 'file41111114.pdf', url: 'http' },
          { id: 9, title: 'file41111114.pdf', url: 'http' },
          { id: 10, title: 'file41111114.pdf', url: 'http' }
        ],
        is_rejected: false
      },
      email: { is_verified: false, value: 'huan@gmail.com' },
      org_email: {
        is_verified: true,
        is_rejected: false,
        value: 'cong_tyhuan@gmail.com'
      },
      audit_error: { error: { org: { 1: 'test' } } },
      audits: [
        {
          id: 1,
          action: 'Tạo mới y/cầu duyệt',
          created: new Date().toISOString(),
          created_by: '@011111111'
        },
        {
          id: 2,
          action: 'Tạo mới y/cầu duyệt',
          created: new Date().toISOString(),
          created_by: '@011111111'
        }
      ],
      old_org: {
        id: 1,
        tax_code: '123456',
        name: 'Công ty TNHH ABC',
        address: '123 Hùng Vương, Quận 11, Phường AAA, TPHCM',
        industry_ids: [1726, 1727, 1728],
        org_size: 1603,
        org_type: 1,
        org_type_display: 'Doanh nghiệp',
        logo: 'https://stagingcdn.muaban.net/images/thumb-avatar/2024/10/14/577/fff010b9239c433e806937900a8aff80.jpg',
        site_url: 'abc.com',
        about: 'ABC about\n'
      },
      differences: {
        tax_code: true,
        name: false,
        address: false,
        industry_ids: true,
        logo: false,
        site_url: true,
        about: true,
        attachments: true,
        org_email: false
      }
    });
  }
  return arr;
})();

const getList = ({ offset, limit }) => ({
  total: list.length,
  items: list.slice(offset, offset + limit)
});

const errors = [
  {
    systable_id: 700,
    items: [
      { id: 1, name: 'MST không khớp' },
      { id: 2, name: 'Khac', is_other: true }
    ]
  },
  {
    systable_id: 701,
    items: [
      { id: 1, name: 'MST không khớp' },
      { id: 2, name: 'Khac', is_other: true }
    ]
  },
  {
    systable_id: 702,
    items: [
      { id: 1, name: 'email tao lao' },
      { id: 2, name: 'Khac', is_other: true }
    ]
  }
];

export const orgServices = {
  getList: p => useJobPrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  getTotal: p =>
    useJobPrivateApi().get(`recruiters/org-audit/total?${stringify(p)}`),
  getById: p =>
    mockApi(
      true,
      list.find(i => i.id === p.id)
    ),
  updateInfo: p => {
    const item = list.find(i => i.id === p.id);
    if (item) {
      item.is_rejected = p.is_rejected;
    }

    return mockApi(true, { message: 'updated' });
  },
  getReviewErrors: () => mockApi(true, errors),
  submitReview: p => mockApi(true, { message: 'review done' })
};
