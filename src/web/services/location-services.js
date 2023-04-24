import { stringify } from 'query-string';
import { useApi } from './api';
import { LocationTypeId } from 'utils';

const BOT_API_URL = process.env.BOT_API_URL + '/v1/';
const usePrivateApi = () => useApi(BOT_API_URL, true);

export const locationService = {
  getSites: () => usePrivateApi().get(`sites`),
  getLocationTypes: () => usePrivateApi().get('locations/location-types'),
  getLocationsToMapping: p =>
    usePrivateApi().get('locations/mappings?' + stringify(p)),
  getLocations: p => usePrivateApi().get('locations?' + stringify(p)),
  getLocation: p => usePrivateApi().get('locations/' + p.id),
  getCities: p =>
    usePrivateApi().get(
      `locations/mappings?location_type_id=${LocationTypeId.City}&site_id=${p.site_id}`
    ),
  getDistricts: p =>
    usePrivateApi().get(
      `locations/mappings?location_type_id=${LocationTypeId.District}&site_id=${p.site_id}&parent_id=${p.parent_id}`
    ),
  mappingLocation: p => usePrivateApi().post(`locations/${p.id}/mapping`, p)
};
