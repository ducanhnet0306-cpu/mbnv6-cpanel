import { useMemo, useState } from 'react';

export function useLocation(fn) {
  let func = fn;
  if (typeof func !== 'function') {
    func = () => ({});
  }
  const { city_id, district_id, street_id } = useMemo(func, []);

  const [locationFilter, setLocationFilter] = useState({
    city_id: city_id >= 0 ? city_id : null,
    district_id: district_id >= 0 ? district_id : null,
    street_id: street_id >= 0 ? street_id : null
  });

  return {
    value: locationFilter,
    forceValue: ({ city_id, district_id, street_id }) =>
      setLocationFilter({ city_id, district_id, street_id }),
    onChangeCity: v =>
      setLocationFilter({ city_id: v, district_id: null, street_id: null }),
    onChangeDistrict: v =>
      setLocationFilter({
        ...locationFilter,
        district_id: v,
        street_id: null
      }),
    onChangeStreet: v =>
      setLocationFilter({
        ...locationFilter,
        street_id: v
      }),
    getValue: () =>
      Object.assign(
        {},
        ...Object.entries(locationFilter)
          .filter(x => x[1] !== null && x[1] >= 0)
          .map(x => ({ [x[0]]: x[1] }))
      )
  };
}
