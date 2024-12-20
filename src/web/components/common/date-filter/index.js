// Khai báo để sử dụng
//   const [rangeDate, setRangeDate] = useState({
//     error: false
//     keyDate: 1,
//     beginDate: formatDateTime(new Date(), dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu. Nên truyền giá trị phù hợp cới keyDate
//     endDate: formatDateTime(new Date(), dateOnlyFormat)// Ngày default cho ô Ngày ngày kết thúc. Nên truyền giá trị phù hợp cới keyDate
//   });
//
// <DateFilterForm
//     width = {200} // Độ dài của ô ngày tháng mặc định là 300
//     spacing = {2} // Khoãng cách giữa các ô mặc định là 2
//     direction = "row" // Hiển thị các ô theo column/row mặc định là row
//     size = "medium" // Kích thước của ô (small/medium) mặc định là medium
//     value = {rangeDate}
//     onChange =  {setRangeDate}
//     disabled = {false} // Khóa không cho chỉnh sửa mặc định là false
//  />
//////////////////////////////////////////////////////////////////////////////////////////
import { DatePicker } from '@mui/lab';
import { React, useState, useEffect, useMemo } from 'react';
import {
  resetTime,
  defaultDateFormat,
  isDateValid,
  DATE_RANGE_TYPES,
  formatDateTime,
  formatDateTimeSecond,
  getWeekCurrent,
  getWeekAfter,
  getWeekAgo,
  dateOnlyFormat
} from 'utils';
import {
  MenuItem,
  Select,
  TextField,
  InputLabel,
  FormControl,
  Stack
} from '@mui/material';
import {
  yesterday,
  thirtyDaysAgo,
  firstDay,
  lastDay,
  firstDayLastMonth,
  lastDayLastMonth,
  firstDay2MonthsAgo,
  lastDay2MonthsAgo,
  sevenDaysAgo,
  tomorrow,
  sevenDaysAfter,
  thirtyDaysAfter,
  getToday
} from './date';
import { resources } from 'resources';

const dateOptions = [
  {
    key: DATE_RANGE_TYPES.FROM_TO,
    text: 'Từ... đến...',
    range: {
      beginDate: new Date(),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES.YESTERDAY,
    text: 'Hôm qua',
    range: {
      beginDate: new Date(yesterday),
      endDate: new Date(yesterday)
    }
  },
  {
    key: DATE_RANGE_TYPES.TODAY,
    text: 'Hôm nay',
    range: {
      beginDate: new Date(),
      endDate: new Date()
    }
  },

  {
    key: DATE_RANGE_TYPES.TOMORROW,
    text: 'Ngày mai',
    range: {
      beginDate: new Date(tomorrow),
      endDate: new Date(tomorrow)
    }
  },
  {
    key: DATE_RANGE_TYPES.WEEK_AGO,
    text: 'Tuần trước',
    range: {
      beginDate: new Date(getWeekAgo(getToday).monday),
      endDate: new Date(getWeekAgo(getToday).sunday)
    }
  },
  {
    key: DATE_RANGE_TYPES.WEEK_CURRENT,
    text: 'Tuần này',
    range: {
      beginDate: new Date(getWeekCurrent(getToday).monday),
      endDate: new Date(getWeekCurrent(getToday).sunday)
    }
  },
  {
    key: DATE_RANGE_TYPES.WEEK_AFTER,
    text: 'Tuần sau',
    range: {
      beginDate: new Date(getWeekAfter(getToday).monday),
      endDate: new Date(getWeekAfter(getToday).sunday)
    }
  },

  {
    key: DATE_RANGE_TYPES.SEVEN_DAYS,
    text: 'Trước 7 ngày',
    range: {
      beginDate: new Date(sevenDaysAgo),
      endDate: new Date()
    }
  },

  {
    key: DATE_RANGE_TYPES.SEVEN_DAYS_AFTER,
    text: 'Sau 7 ngày',
    range: {
      beginDate: new Date(),
      endDate: new Date(sevenDaysAfter)
    }
  },
  {
    key: DATE_RANGE_TYPES.THIRTY_DAYS,
    text: 'Trước 30 ngày',
    range: {
      beginDate: new Date(thirtyDaysAgo),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES.THIRTY_DAYS_AFTER,
    text: 'Sau 30 ngày',
    range: {
      beginDate: new Date(),
      endDate: new Date(thirtyDaysAfter)
    }
  },
  {
    key: DATE_RANGE_TYPES.CURRENT_MONTH,
    text: 'Tháng ' + (firstDay.getMonth() + 1) + '/' + firstDay.getFullYear(),
    range: {
      beginDate: firstDay,
      endDate: lastDay
    }
  },
  {
    key: DATE_RANGE_TYPES.LAST_MONTH,
    text:
      'Tháng ' +
      (firstDayLastMonth.getMonth() + 1) +
      '/' +
      firstDayLastMonth.getFullYear(),
    range: {
      beginDate: firstDayLastMonth,
      endDate: lastDayLastMonth
    }
  },
  {
    key: DATE_RANGE_TYPES.TWO_MONTHS_AGO,
    text:
      'Tháng ' +
      (firstDay2MonthsAgo.getMonth() + 1) +
      '/' +
      firstDay2MonthsAgo.getFullYear(),
    range: {
      beginDate: firstDay2MonthsAgo,
      endDate: lastDay2MonthsAgo
    }
  }
];

/** Lấy range date theo `key`, nếu không tìm thấy trả về range hôm nay. */
export const getDateRange = keyDate => {
  const option =
    dateOptions.find(i => i.key === keyDate)?.range || dateOptions[0].range;

  return {
    keyDate,
    beginDate: formatDateTime(option.beginDate, dateOnlyFormat),
    endDate: formatDateTime(option.endDate, dateOnlyFormat)
  };
};

const defaultError = {
  isError: false,
  message: ''
};

const DateFilterForm = props => {
  const {
    spacing,
    direction,
    size,
    sx,
    disabled,
    isFormatDateTime,
    excludeOptions
  } = props;
  const width = { width: props.width };

  const [key, setKey] = useState(
    props.value.keyDate !== undefined
      ? dateOptions.find(x => x.key == props.value.keyDate) === undefined
        ? dateOptions[0].key
        : props.value.keyDate
      : dateOptions[0].key
  );
  const [from, setFrom] = useState(
    props.value.beginDate != '' && props.value.beginDate !== undefined
      ? props.value.beginDate
      : new Date()
  );
  const [to, setTo] = useState(
    props.value.endDate != '' && props.value.endDate !== undefined
      ? props.value.endDate
      : new Date()
  );

  const [beginDateError, setBeginDateError] = useState(defaultError);
  const [endDateError, setEndDateError] = useState(defaultError);
  useEffect(() => {
    if (props.value) {
      if (!props.value.error) {
        var item = dateOptions.find(x => x.key == key);
        if (item) {
          if (item.key === DATE_RANGE_TYPES.FROM_TO) {
            dateChange(from, to, item.key);
          } else {
            dateChange(item.range.beginDate, item.range.endDate, item.key);
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    if (props.value) {
      if (!props.value.error) {
        setValues(props.value.keyDate);
      }
    }
  }, [props.value]);

  const onDateChange = event => {
    var item = dateOptions.find(x => x.key == event.target.value);

    if (item) {
      if (item.key === DATE_RANGE_TYPES.FROM_TO) {
        dateChange(props.value.beginDate, props.value.endDate, item.key);
      } else {
        dateChange(item.range.beginDate, item.range.endDate, item.key);
      }
    }
  };

  const setValues = key => {
    var item = dateOptions.find(x => x.key == key);
    if (item) {
      setKey(item.key);
      if (item.key === DATE_RANGE_TYPES.FROM_TO) {
        setFrom(
          props.value.beginDate != '' &&
            props.value.beginDate !== undefined &&
            props.value.beginDate !== null
            ? new Date(props.value.beginDate)
            : ''
        );
        setTo(
          props.value.endDate !== '' &&
            props.value.endDate !== undefined &&
            props.value.endDate !== null
            ? new Date(props.value.endDate)
            : ''
        );
      } else {
        setFrom(item.range.beginDate);
        setTo(item.range.endDate);
      }
    }
  };

  const getDate = date => {
    if (isDateValid(date)) {
      if (isFormatDateTime) {
        return formatDateTimeSecond(date);
      } else {
        return formatDateTime(date, 'yyyy-MM-dd');
      }
    }
    return date;
  };

  const onSelectDateFrom = date => {
    dateChange(date, to, DATE_RANGE_TYPES.FROM_TO);
  };

  const onSelectDateTo = date => {
    dateChange(from, date, DATE_RANGE_TYPES.FROM_TO);
  };

  const dateChange = (fromDate, toDate, keyDate) => {
    if (props.onChange) {
      props.onChange({
        error: false,
        beginDate: getDate(fromDate),
        endDate: getDate(toDate),
        keyDate: keyDate
      });
    }
  };

  useEffect(() => {
    setBeginDateError(defaultError);
    if (from !== null && from !== '') {
      if (!isDateValid(new Date(from))) {
        setBeginDateError({
          isError: true,
          message: resources.common.startDateIsInvalid
        });
      }
    } else {
      setBeginDateError({
        isError: true,
        message: resources.common.startDateIsRequired
      });
    }
  }, [from]);

  useEffect(() => {
    setEndDateError(defaultError);
    if (to !== null && to !== '') {
      if (!isDateValid(new Date(to))) {
        setEndDateError({
          isError: true,
          message: resources.common.endDateIsInvalid
        });
      }
    } else {
      setEndDateError({
        isError: true,
        message: resources.common.endDateIsRequired
      });
    }
  }, [to]);

  useEffect(() => {
    if (from !== null && to !== null) {
      if (isDateValid(new Date(from)) && isDateValid(new Date(to))) {
        setEndDateError(defaultError);
        if (endDateIsInValid()) {
          setEndDateError({
            isError: true,
            message: resources.common.endDateMustGreaterThanStartDate
          });
        }
      }
    }
  }, [from, to]);

  useEffect(() => {
    if (beginDateError.isError || endDateError.isError) {
      props.onChange({
        error: true,
        beginDate: getDate(from),
        endDate: getDate(to),
        keyDate: DATE_RANGE_TYPES.FROM_TO
      });
    }
  }, [beginDateError, endDateError]);

  // end date phải là ngày sau của begin date
  const endDateIsInValid = () => {
    let begin = resetTime(new Date(from), 0, 0, 0);
    let end = resetTime(new Date(to), 0, 0, 0);

    const checkDate = (end.getTime() - begin.getTime()) / (1000 * 60 * 60 * 24);
    if (checkDate < 0) {
      return true;
    }
    return false;
  };

  const renderDateOptions = useMemo(() => {
    if (excludeOptions?.length > 0) {
      return dateOptions.filter(item => !excludeOptions.includes(item.key));
    }

    return dateOptions;
  }, [excludeOptions]);

  const render = () => {
    return (
      <Stack direction={direction} gap={spacing} flexWrap="wrap">
        <FormControl>
          <InputLabel id="date_select">Chọn ngày</InputLabel>
          <Select
            label="Chọn ngày"
            labelId="dateSelect"
            value={key}
            onChange={onDateChange}
            size={size}
            disabled={disabled}
            sx={sx}
            style={width}
          >
            {renderDateOptions.map(option => (
              <MenuItem key={option.key} value={option.key}>
                {option.text}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <DatePicker
          label="Ngày bắt đầu"
          value={from}
          onChange={onSelectDateFrom}
          inputFormat={defaultDateFormat}
          disabled={disabled}
          renderInput={props => (
            <TextField
              {...props}
              size={size}
              style={width}
              sx={sx}
              error={beginDateError.isError}
              helperText={beginDateError.message}
            />
          )}
        />
        <DatePicker
          label="Ngày kết thúc"
          value={to}
          onChange={onSelectDateTo}
          inputFormat={defaultDateFormat}
          disabled={disabled}
          renderInput={props => (
            <TextField
              {...props}
              size={size}
              style={width}
              sx={sx}
              error={endDateError.isError}
              helperText={endDateError.message}
            />
          )}
        />
      </Stack>
    );
  };

  return render();
};

DateFilterForm.defaultProps = {
  width: 300,
  spacing: 2,
  direction: 'row',
  size: 'small',
  disabled: false,
  gap: 2,
  flexWrap: 'wrap',
  excludeOptions: []
};

export { DateFilterForm };
