import {
  ICON_COLOR,
  LAYOUT_WIDTH,
  REFER_TYPES,
  TRAN_TYPES,
  CLASSIFIED_STATES,
  typeCause,
  ReviewJobseekerStatus,
  LOYALTY_TYPES
} from './const';
import * as MuiIcon from '@mui/icons-material';
import { parse } from 'query-string';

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

export function dataURItoBlob(dataURI) {
  let byteString;
  if (dataURI.split(',')[0].indexOf('base64') >= 0) {
    byteString = atob(dataURI.split(',')[1]);
  } else {
    byteString = unescape(dataURI.split(',')[1]);
  }
  let mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  let ia = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ia], { type: mimeString });
}

export const bodyOverflow = active => {
  if (active) {
    document.body.style.setProperty('overflow', 'hidden');
    if (
      window.innerWidth > LAYOUT_WIDTH.LG &&
      document.body.scrollHeight > document.documentElement.clientHeight
    ) {
      document.body.style.setProperty('padding-right', '18px');
    }
  } else {
    document.body.removeAttribute('style');
  }
};

export const getUploadAWSSuffix = refer_type_id => {
  switch (refer_type_id) {
    case REFER_TYPES.CLASSIFIEDS:
      return 'images';
    case REFER_TYPES.BANNERS:
      return 'banners';
    case REFER_TYPES.NEWS:
      return 'news';
    case REFER_TYPES.ARTICLES:
      return 'articles';
    case REFER_TYPES.POSTS:
      return 'posts';
  }
};

export function BuildReverseList(array, atrribute, current) {
  if (current[atrribute] == 0) {
    // stop
    return [current];
  }
  const previous = array[current[atrribute]];
  if (previous) {
    const nodes = BuildReverseList(array, atrribute, previous);
    return [...nodes, current];
  }
  return [current];
}

export const genIncreamentDropdownData = lastValue => {
  const options = [];
  for (let index = 0; index < lastValue; index++) {
    let value = index.toString();
    if (index < 10) {
      value = '0' + value;
    }
    options.push({ label: value, value });
  }

  return options;
};

export const genHourOptions = (is24h = true) => {
  const lastValue = is24h ? 24 : 12;
  return genIncreamentDropdownData(lastValue);
};

export const getMuiIcon = (iconName, color = ICON_COLOR) => {
  const Icon = MuiIcon[iconName];

  if (!Icon) {
    return null;
  }
  return <Icon color={color} />;
};

/**
 * Parse location.hash, có danh sách key bỏ qua phần `parseNumbers`.
 * @param {string} hash location.hash.
 * @param {Array} ignoreParseNumberKeys Danh sách key bỏ qua phần `parseNumbers`.
 * @returns
 */
export const parseHashLocation = (hash = '', ignoreParseNumberKeys = []) => {
  const parsedValue = parse(hash, { parseNumbers: true });
  const withoutParseNumber = parse(hash);

  ignoreParseNumberKeys.forEach(key => {
    parsedValue[key] = withoutParseNumber[key];
  });

  return parsedValue;
};

export const getSourceName = source_id => {
  switch (source_id) {
    case 0:
      return 'Tất cả';
    case 1:
      return 'Khách hàng';
    case 2:
      return 'Nhân viên';
    case 5:
      return 'Nạp tiền mặt';
    case 6:
      return 'Ngân hàng';
    case 7:
      return 'Thẻ cào';
    case 8:
      return 'Ví điện tử';
  }
};

export const getTranTypesName = tran_type_id => {
  switch (tran_type_id) {
    case 1:
      return 'Nạp tiền';
    case 3:
      return 'Thanh toán';
    case 4:
      return 'Chuyển tiền';
    case 51:
      return 'Hủy nạp tiền';
    case 53:
      return 'Hủy thanh toán';
    case 54:
      return 'Hủy chuyển tiền';
  }
};

export const getProcessState = process_state => {
  switch (process_state) {
    case CLASSIFIED_STATES.MACHINE:
      return 'Máy duyệt';
    case CLASSIFIED_STATES.WATING_TO_APPROVE:
      return 'Chờ duyệt';
    case CLASSIFIED_STATES.POSTED_AND_WAITING_TO_APPROVE:
      return 'Đăng trước duyệt sau';
    case CLASSIFIED_STATES.WAIT_TO_PRE_REVIEW:
      return 'Chờ duyệt lại';
    case CLASSIFIED_STATES.APPROVED:
      return 'Được đăng';
    case CLASSIFIED_STATES.REJECTED:
      return 'Không đăng';
  }
};

export const getStatus = status_id => {
  switch (status_id) {
    case 555:
      return 'Đang hiển thị';
    case 556:
      return 'Cần mua dịch vụ';
    case 557:
      return 'Tin lỗi';
    case 558:
      return 'Tin khác';
  }
};

export const getServices = service_id => {
  switch (service_id) {
    case 0:
      return 'Không có';
    case 1:
      return 'VIP 3';
    case 2:
      return 'VIP 2';
    case 4:
      return 'VIP 1';
    case 8:
      return 'VIP Đặc biệt';
    case 16:
      return 'Tin nổi bật';
    case 128:
      return 'Tin thường';
  }
};

export const getTranTypes = tran_type_id => {
  switch (tran_type_id) {
    case TRAN_TYPES.DEPOSIT:
      return 'Nạp tiền';
    case TRAN_TYPES.PAYMENT:
      return 'Thanh toán';
    case TRAN_TYPES.TRANSFER:
      return 'Chuyển tiền';
    case TRAN_TYPES.FEE:
      return 'Phí';
    case TRAN_TYPES.DEPOSIT_REFUND:
      return 'Hủy nạp tiền';
    case TRAN_TYPES.PAYMENT_REFUND:
      return 'Hủy thanh toán';
    case TRAN_TYPES.TRANSFER_REFUND:
      return 'Hủy chuyển tiền';
    case TRAN_TYPES.TRANSACTION_REFUND_FEE:
      return 'Hủy giao dịch phí';
    case TRAN_TYPES.EXPIRED:
      return 'Hết hạn sử dụng';
    case TRAN_TYPES.CANCELLATION_EXPIRED:
      return 'Hủy hết hạn sử dụng';
  }
};

export function downloadBase64File(contentType, base64Data, fileName) {
  const linkSource = `data:${contentType};base64,${base64Data}`;
  const downloadLink = document.createElement('a');
  downloadLink.target = '_blank';
  downloadLink.href = linkSource;
  downloadLink.download = fileName;
  downloadLink.click();
}

export const createMarkup = content => ({ __html: content });

export const changeKeyForArray = array => {
  const result = array.map(item => {
    return { label: item.name, value: item.id };
  });
  return [{ label: 'Tất cả', value: 0 }, ...result];
};

export const modifyMenuResponse = menus => {
  const parentIds = menus['0'].childs || [];
  const parents = [];

  parentIds.forEach(id => {
    const parent = menus[id];
    if (parent) {
      const subMenu = [];
      if (parent.childs) {
        parent.childs.forEach(childId => {
          const child = menus[childId];
          if (child) {
            subMenu.push(child);
          }
        });
      }

      parents.push({
        id: parent.id,
        name: parent.name,
        icon: parent.icon_url,
        subMenu
      });
    }
  });

  return parents;
};

export const getReviewJobseekerStatus = state => {
  switch (state) {
    case ReviewJobseekerStatus.WAITING:
      return 'Duyệt ';
    case ReviewJobseekerStatus.APPROVED:
      return 'Duyệt lại';
    case ReviewJobseekerStatus.REJECT:
      return 'Duyệt  lại';
    default:
      return 'Duyệt';
  }
};

export const getLoyaltyType = type => {
  switch (type) {
    case LOYALTY_TYPES.ORDINARY:
      return 'Thường';
    case LOYALTY_TYPES.BRONZE:
      return 'Đồng';
    case LOYALTY_TYPES.SILVER:
      return 'Bạc';
    case LOYALTY_TYPES.GOLD:
      return 'Vàng';
    case LOYALTY_TYPES.PLATINUM:
      return 'Bạch Kim';
    case LOYALTY_TYPES.DIAMOND:
      return 'Kim Cương';
  }
};

const minAge = 18;
const maxAge = 60;
export const getBirthYears = () => {
  const ages = [];
  const currentYear = new Date().getFullYear();
  for (let i = minAge; i <= maxAge; i++) {
    const age = currentYear - i;
    ages.push({ value: age, label: age.toString() });
  }
  return ages;
};

// Date
const today = new Date();
export const getBeforeDate = day => {
  return new Date().getTime() - parseInt(day) * 24 * 60 * 60 * 1000;
};

export const getAfterDate = day => {
  return new Date().getTime() + parseInt(day) * 24 * 60 * 60 * 1000;
};

export const getWeekAgo = dayCurrent => {
  switch (dayCurrent) {
    case 0: {
      return { monday: getBeforeDate(13), sunday: getBeforeDate(7) };
    }
    case 1: {
      return { monday: getBeforeDate(7), sunday: getBeforeDate(1) };
    }
    case 2: {
      return { monday: getBeforeDate(8), sunday: getBeforeDate(2) };
    }
    case 3: {
      return { monday: getBeforeDate(9), sunday: getBeforeDate(3) };
    }
    case 4: {
      return { monday: getBeforeDate(10), sunday: getBeforeDate(4) };
    }
    case 5: {
      return { monday: getBeforeDate(11), sunday: getBeforeDate(5) };
    }
    case 6: {
      return { monday: getBeforeDate(13), sunday: getBeforeDate(6) };
    }
  }
};

export const getWeekCurrent = dayCurrent => {
  switch (dayCurrent) {
    case 0: {
      return { monday: getBeforeDate(6), sunday: today };
    }
    case 1: {
      return { monday: today, sunday: getAfterDate(6) };
    }
    case 2: {
      return { monday: getBeforeDate(1), sunday: getAfterDate(5) };
    }
    case 3: {
      return { monday: getBeforeDate(2), sunday: getAfterDate(4) };
    }
    case 4: {
      return { monday: getBeforeDate(3), sunday: getAfterDate(3) };
    }
    case 5: {
      return { monday: getBeforeDate(4), sunday: getAfterDate(2) };
    }
    case 6: {
      return { monday: getBeforeDate(5), sunday: getAfterDate(1) };
    }
  }
};

export const getWeekAfter = dayCurrent => {
  switch (dayCurrent) {
    case 0: {
      return { monday: getAfterDate(1), sunday: getAfterDate(7) };
    }
    case 1: {
      return { monday: getAfterDate(7), sunday: getAfterDate(13) };
    }
    case 2: {
      return { monday: getAfterDate(6), sunday: getAfterDate(12) };
    }
    case 3: {
      return { monday: getAfterDate(5), sunday: getAfterDate(11) };
    }
    case 4: {
      return { monday: getAfterDate(4), sunday: getAfterDate(10) };
    }
    case 5: {
      return { monday: getAfterDate(3), sunday: getAfterDate(9) };
    }
    case 6: {
      return { monday: getAfterDate(2), sunday: getAfterDate(8) };
    }
  }
};
