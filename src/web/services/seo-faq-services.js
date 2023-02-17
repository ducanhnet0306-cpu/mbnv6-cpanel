import { stringify } from 'query-string';
import { useApi } from './api';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

export const seoFAQServices = {
  getSeoFAQs: p => usePrivateApi().get(`seo-faqs?${stringify(p)}`),
  addSeoFAQ: p => usePrivateApi().post('seo-faqs', p),
  editSeoFAQ: p => usePrivateApi().put('seo-faqs/' + p.id, p),
  deleteSeoFAQ: p => usePrivateApi().delete('seo-faqs/' + p.id)
};
