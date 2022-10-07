import { useApi } from './api';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateSeoApi = () => useApi(SEO_API_URL, true);
const usePublicSeoApi = () => useApi(SEO_API_URL, false);

export const linkServices = {
  addLink: p => usePrivateSeoApi().post(`links`, p),
  editLink: p => usePrivateSeoApi().put(`links/${p.id}`, p),
  deleteLink: p => usePrivateSeoApi().delete(`links/${p.id}`),
  getLinkById: p => usePrivateSeoApi().get(`links/${p.id}`),
  getLinksByParentId: p =>
    usePrivateSeoApi().get(
      `links/${p.id}/by-parent?link_type_id=${p.link_type_id}&status=${p.status}&offset=${p.offset}`
    ),
  getLinkTypes: () => usePrivateSeoApi().get('links/types'),
  setDisplayLink: p => usePrivateSeoApi().put(`links/${p.id}/status`, p),
  loadLinkCache: () => usePrivateSeoApi().post('cache/links'),
  getLinkConfig: () => usePublicSeoApi().get('links/config')
};
