import { stringify } from 'query-string';
import { useApi } from './api';

const BOT_API_URL = process.env.BOT_API_URL + '/v1/';
const usePrivateApi = () => useApi(BOT_API_URL, true);

export const mappingServices = {
  getSites: () => usePrivateApi().get(`sites`),
  getSysTables: p => usePrivateApi().get('systables/by-site-id/' + p.site_id),
  getSysCodeMappings: p =>
    usePrivateApi().get('syscodes/syscode-mappings?' + stringify(p)),
  getSysCodesToMapping: p =>
    usePrivateApi().get('syscodes/syscodes-to-mapping?' + stringify(p)),
  mappingSysCode: p => usePrivateApi().post('syscodes/mapping', p)
};
