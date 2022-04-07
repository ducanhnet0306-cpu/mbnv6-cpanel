import Brand from 'components/brands';
import { useEffect, useState } from 'react';
import { parse } from 'query-string';

const addBrand = () => {
  const [type, setType] = useState();
  useEffect(() => {
    if (location.hash) {
      let params = parse(location.hash, { parseNumbers: true });
      let { type } = params;
      setType(type);
    }
  }, []);
  return <Brand isAdd={false} isType={type} />;
};
export default addBrand;
