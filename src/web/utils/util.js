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
  },

  unique: arr => {
    var formArr = arr.sort();
    var newArr = [formArr[0]];
    for (let i = 1; i < formArr.length; i++) {
      if (formArr[i] !== formArr[i - 1]) {
        newArr.push(formArr[i]);
      }
    }
    return newArr;
  }
};
