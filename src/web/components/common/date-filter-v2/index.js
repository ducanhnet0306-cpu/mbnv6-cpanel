import { DatePicker } from '@mui/lab';
import { React, useState, useEffect, useMemo } from 'react';
import {
  resetTime,
  defaultDateFormat,
  isDateValid,
  DATE_RANGE_TYPES_V2,
  formatDateTime,
  formatDateTimeSecond
} from 'utils';
import {
  MenuItem,
  Select,
  TextField,
  InputLabel,
  FormControl,
  Stack
} from '@mui/material';
import { resources } from 'resources';
import { sevenDaysAgo, thirtyDaysAgo, yesterday } from '../date-filter/date';

const dateOptions = [
  {
    key: DATE_RANGE_TYPES_V2.FROM_TO,
    text: 'Từ... đến...',
    range: {
      beginDate: new Date(),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES_V2.TODAY,
    text: 'Hôm nay',
    range: {
      beginDate: new Date(),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES_V2.YESTERDAY,
    text: 'Hôm qua',
    range: {
      beginDate: new Date(yesterday),
      endDate: new Date(yesterday)
    }
  },
  {
    key: DATE_RANGE_TYPES_V2.SEVEN_DAYS,
    text: 'Trước 7 ngày',
    range: {
      beginDate: new Date(sevenDaysAgo),
      endDate: new Date()
    }
  },
  {
    key: DATE_RANGE_TYPES_V2.THIRTY_DAYS,
    text: 'Trước 30 ngày',
    range: {
      beginDate: new Date(thirtyDaysAgo),
      endDate: new Date()
    }
  }
];

const defaultError = {
  isError: false,
  message: ''
};

const DateFilterFormV2 = props => {
  const {
    spacing,
    direction,
    size,
    sx,
    disabled,
    isFormatDateTime,
    excludeOptions,
    options = []
  } = props;
  const width = { width: props.width };

  const newDateOptions = options.length > 0 ? options : dateOptions;

  const [key, setKey] = useState(
    props.value.keyDate !== undefined
      ? newDateOptions.find(x => x.key == props.value.keyDate) === undefined
        ? newDateOptions[0].key
        : props.value.keyDate
      : newDateOptions[0].key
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
        var item = newDateOptions.find(x => x.key == key);
        if (item) {
          if (item.key === DATE_RANGE_TYPES_V2.FROM_TO) {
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
    var item = newDateOptions.find(x => x.key == event.target.value);

    if (item) {
      if (item.key === DATE_RANGE_TYPES_V2.FROM_TO) {
        dateChange(props.value.beginDate, props.value.endDate, item.key);
      } else {
        dateChange(item.range.beginDate, item.range.endDate, item.key);
      }
    }
  };

  const setValues = key => {
    var item = newDateOptions.find(x => x.key == key);
    if (item) {
      setKey(item.key);
      if (item.key === DATE_RANGE_TYPES_V2.FROM_TO) {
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
    dateChange(date, to, DATE_RANGE_TYPES_V2.FROM_TO);
  };

  const onSelectDateTo = date => {
    dateChange(from, date, DATE_RANGE_TYPES_V2.FROM_TO);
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
        keyDate: DATE_RANGE_TYPES_V2.FROM_TO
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
      return newDateOptions.filter(item => !excludeOptions.includes(item.key));
    }

    return newDateOptions;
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

DateFilterFormV2.defaultProps = {
  width: 300,
  spacing: 2,
  direction: 'row',
  size: 'small',
  disabled: false,
  gap: 2,
  flexWrap: 'wrap',
  excludeOptions: []
};

export { DateFilterFormV2 };
