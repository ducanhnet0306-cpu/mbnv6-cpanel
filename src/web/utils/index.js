export * from './page-converter';
export * from './regex-const';
export * from './const';
export * from './url-fragment-parser';
export * from './input-parser';
export * from './numberHelper';
export * from './datetimeHelper';

export const utils = {
  getRandomString: () => {
    var result = '',
      i = 0;
    while (i++ < 36) {
      var c = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'[i - 1],
        r = (Math.random() * 16) | 0,
        v = c == 'x' ? r : (r & 0x3) | 0x8;
      result += c == '-' || c == '4' ? c : v.toString(16);
    }
    return result;
  }
};
