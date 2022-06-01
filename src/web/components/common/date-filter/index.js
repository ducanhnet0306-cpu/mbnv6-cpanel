// Khai báo để sử dụng
//   const [rangeDate, setRangeDate] = useState({
//     error: false
//     keyDate: 1,
//     beginDate: new Date(), // Ngày default cho ô Ngày bắt đầu
//     endDate: new Date() // Ngày default cho ô Ngày ngày kết thúc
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
import { format } from 'date-fns';
import { DatePicker } from '@mui/lab';
import { React, useState, useEffect } from 'react';
import {
  resetTime,
  defaultDateFormat,
  isDateValid,
  DATE_RANGE_TYPES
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
  tenDaysAgo,
  thirtyDaysAgo,
  firstDay,
  lastDay,
  firstDayLastMonth,
  lastDayLastMonth,
  firstDay2MonthsAgo,
  lastDay2MonthsAgo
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
    key: DATE_RANGE_TYPES.TODAY,
    text: 'Hôm nay',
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
    key: DATE_RANGE_TYPES.TEN_DAYS,
    text: 'Trong vòng 10 ngày',
    range: {
      beginDate: new Date(tenDaysAgo),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES.THIRTY_DAYS,
    text: 'Trong vòng 30 ngày',
    range: {
      beginDate: new Date(thirtyDaysAgo),
      endDate: new Date()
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

const defaultError = {
  isError: false,
  message: ''
};

const formatBeginDate = date => {
  if (isDateValid(date)) {
    return format(resetTime(date, 0, 0, 0), "yyyy-MM-dd'T'HH:mm:ss");
  }
  return date;
};

const formatEndDate = date => {
  if (isDateValid(date)) {
    return format(resetTime(date, 23, 59, 59, 999), "yyyy-MM-dd'T'HH:mm:ss");
  }
  return date;
};

const DateFilterForm = props => {
  const width = { width: props.width };
  const spacing = props.spacing;
  const direction = props.direction;
  const size = props.size;
  const disabled = props.disabled;

  const [key, setKey] = useState(
    props.value.keyDate !== undefined ? props.value.keyDate : dateOptions[0].key
  );
  const [from, setFrom] = useState(
    props.value.beginDate != '' && props.value.beginDate !== undefined
      ? props.value.beginDate
      : ''
  );
  const [to, setTo] = useState(
    props.value.endDate != '' && props.value.endDate !== undefined
      ? props.value.endDate
      : ''
  );
  const [beginDateError, setBeginDateError] = useState(defaultError);
  const [endDateError, setEndDateError] = useState(defaultError);

  useEffect(() => {
    setValues(key);
  }, []);

  const onDateChange = event => {
    if (event.target.value) {
      setValues(event.target.value);
    }
  };

  const setValues = key => {
    var item = dateOptions.find(x => x.key == key);

    setBeginDateError(defaultError);
    setEndDateError(defaultError);
    if (item) {
      setKey(item.key);
      if (item.key === DATE_RANGE_TYPES.FROM_TO) {
        setFrom(
          props.value.beginDate != '' && props.value.beginDate !== undefined
            ? new Date(props.value.beginDate)
            : ''
        );
        setTo(
          props.value.endDate != '' && props.value.endDate !== undefined
            ? new Date(props.value.endDate)
            : ''
        );
        dateChange(from, to, DATE_RANGE_TYPES.FROM_TO);
      } else {
        setFrom(item.range.beginDate);
        setTo(item.range.endDate);
        dateChange(item.range.beginDate, item.range.endDate, item.key);
      }
    }
  };

  const onSelectDateFrom = date => {
    setKey(DATE_RANGE_TYPES.FROM_TO);
    if (isDateValid(date)) {
      setFrom(date);
      dateChange(date, to, DATE_RANGE_TYPES.FROM_TO);
    } else {
      setFrom(date);
    }
  };

  const onSelectDateTo = date => {
    setKey(DATE_RANGE_TYPES.FROM_TO);
    if (isDateValid(date)) {
      setTo(date);
      dateChange(from, date, DATE_RANGE_TYPES.FROM_TO);
    } else {
      setTo(date);
    }
  };

  const dateChange = (fromDate, toDate, keyDate) => {
    if (props.onChange) {
      props.onChange({
        error: false,
        beginDate: formatBeginDate(fromDate),
        endDate: formatEndDate(toDate),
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
        beginDate: formatBeginDate(from),
        endDate: formatEndDate(to),
        keyDate: DATE_RANGE_TYPES.FROM_TO
      });
    } else {
      props.onChange({
        error: false,
        beginDate: formatBeginDate(from),
        endDate: formatEndDate(to),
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

  const render = () => {
    return (
      <Stack direction={direction} spacing={spacing}>
        <FormControl>
          <InputLabel id="date_select">Chọn ngày</InputLabel>
          <Select
            label="Chọn ngày"
            labelId="dateSelect"
            style={{ width: 200 }}
            value={key}
            onChange={onDateChange}
            size={size}
            disabled={disabled}
          >
            {dateOptions.map(option => (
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
          readOnly={disabled}
          renderInput={props => (
            <TextField
              {...props}
              style={width}
              size={size}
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
          readOnly={disabled}
          renderInput={props => (
            <TextField
              {...props}
              style={width}
              size={size}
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
  size: 'medium',
  disabled: false
};

export { DateFilterForm };
