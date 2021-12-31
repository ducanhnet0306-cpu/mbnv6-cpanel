import { constNames } from './const';

export const formatInputKeyword = ({ keyword }) => {
  if (keyword.length == 0) {
    return '';
  }
  keyword = keyword.trim();
  keyword = keyword.toLowerCase();
  return keyword;
};

export const nameBinder = ({ name }) => {
  for (const key in constNames) {
    if (key == name) {
      return constNames[`${key}`];
    }
  }
  return name;
};

export const genderBinder = ({ gender }) => {
  return gender == 0 ? 'Nữ' : 'Nam';
};
