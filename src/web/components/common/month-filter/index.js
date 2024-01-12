import { Stack } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { SelectFilter } from '../select-filter';
import { formatDateTime, getOnlyDate } from 'utils';
import ComboBox from '../combobox';
import { isBefore, isEqual, parseISO } from 'date-fns';

/* 
Khai báo để sử dụng 
 {
  keyMonthDefault: ,// default key option
  statMonth: , // mặt định ngày bát đầu
  endMonth: , // mặc định ngày kết thúc
} */

const now = new Date();
const first = new Date(now.getFullYear(), now.getMonth(), 1);

/**
 *
 * @param {*} start
 * @param {*} end
 * @returns là true nếu Từ Tháng nhỏ hơn hoặc bằng Đến Tháng
 */
const checkDate = (start, end) => {
  const monthFrom = parseISO(start);
  const monthTo = parseISO(end);
  return isEqual(monthFrom, monthTo) || isBefore(monthFrom, monthTo);
};

/* Giá trị cho loại tháng */
const MONTH_RANGE_TYPES = {
  FROM_TO: 0
};

/* Option chọn loại tháng */
const monthOptions = [
  {
    label: 'Từ... đến...',
    value: MONTH_RANGE_TYPES.FROM_TO,
    range: {
      beginMonth: new Date(),
      endMonth: new Date()
    }
  }
];

/**
 * Option cho những tháng
 */
const DateFilterData = (() => {
  let firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  let db = [];
  new Array(13).fill().forEach(() => {
    db.push({
      name: 'Tháng ' + formatDateTime(firstDay, 'MM/yyyy'),
      value: getOnlyDate(firstDay)
    });
    firstDay.setMonth(firstDay.getMonth() - 1);
  });
  return db;
})();

const defaultError = {
  error: false,
  message: ''
};

const MonthFilter = props => {
  const { spacing, direction, size, sx, disabled } = props;
  const width = { width: props.width };

  /* Value key  */
  const [monthKey, setMonthKey] = useState(
    props?.value?.keyMonthDefault
      ? monthOptions.find(x => x.value == props.value.keyMonthDefault)
      : monthOptions[0].value
  );

  /* Value startMonth  */
  const [startMonth, setStartMonth] = useState(
    props.value.statMonth
      ? DateFilterData.find(x => x.value == props.value.statMonth)
      : DateFilterData[0].value
  );

  /* Value endMonth  */
  const [endMonth, setEndMonth] = useState(
    props.value.endMonth
      ? DateFilterData.find(x => x.value == props.value.endMonth)
      : DateFilterData[0].value
  );

  /* Error */
  const [errorStartMonth, setErrorStartMonth] = useState(defaultError);
  const [errorEndMonth, setErrorEndMonth] = useState(defaultError);

  useEffect(() => {
    const item = monthOptions.find(
      i =>
        i.range.beginMonth === startMonth?.value &&
        i.range.endMonth === endMonth?.value
    );

    if (item) {
      const { value, range } = item;
      onChangeOption(value, range.beginMonth, range.endMonth);
    } else {
      setMonthKey(monthOptions[0].value);
    }
  }, [startMonth]);

  useEffect(() => {
    const item = monthOptions.find(
      i =>
        i.range.endMonth === startMonth?.value &&
        i.range.endMonth === endMonth?.value
    );
    if (item) {
      const { value, range } = item;
      onChangeOption(value, range.beginMonth, range.endMonth);
    } else {
      setMonthKey(monthOptions[0].value);
    }
  }, [endMonth]);

  useEffect(() => {
    if (props.value.keyMonthDefault) {
      setMonthKey(props.value.keyMonthDefault);
    }
  }, [props.value.keyMonthDefault]);

  useEffect(() => {
    if (props.value.statMonth) {
      setStartMonth(
        DateFilterData.filter(i => i.value === props.value.statMonth)[0]
      );
    }
  }, [props.value.statMonth]);

  useEffect(() => {
    if (props.value.endMonth) {
      setEndMonth(
        DateFilterData.filter(i => i.value === props.value.endMonth)[0]
      );
    }
  }, [props.value.endMonth]);

  /* change key select */
  const onChange = v => {
    const typeKey = monthOptions.find(i => i.value === v);
    if (v === monthOptions[0].value) {
      onChangeOption(
        v,
        DateFilterData[DateFilterData.length - 1].value,
        DateFilterData[0].value
      );
    }
    setMonthKey(v);
    if (typeKey && v !== monthOptions[0].value) {
      const { value, range } = typeKey;
      onChangeOption(value, range.beginMonth, range.endMonth);
    }
  };

  /* Handel change StartMonth  */
  const onChangeStartMonth = v => {
    setStartMonth(DateFilterData.filter(i => i.value === v)[0]);
    setErrorStartMonth(defaultError);
    props.onChange({
      keyMonthDefault: monthKey,
      endMonth: endMonth?.value,
      statMonth: v
    });

    if (!checkDate(v, endMonth?.value)) {
      setErrorStartMonth({
        ...errorStartMonth,
        error: true,
        message: 'Tháng bắt đầu phải nhỏ hơn Tháng kết thúc'
      });
    } else {
      setErrorStartMonth(defaultError);
      setErrorEndMonth(defaultError);
    }
  };

  /* Handel change EndMonth  */
  const onChangeEndMonth = v => {
    setEndMonth(DateFilterData.filter(i => i.value === v)[0]);
    setErrorEndMonth(defaultError);
    props.onChange({
      keyMonthDefault: monthKey,
      endMonth: v,
      statMonth: startMonth?.value
    });

    if (!checkDate(startMonth?.value, v)) {
      setErrorEndMonth({
        ...errorEndMonth,
        error: true,
        message: 'Tháng kết thúc phải lớn hơn tháng bát đầu'
      });
    } else {
      setErrorEndMonth(defaultError);
      setErrorStartMonth(defaultError);
    }
  };

  const onChangeOption = (key, start, end) => {
    if (props.onChange) {
      props.onChange({
        keyMonthDefault: key,
        statMonth: start,
        endMonth: end
      });
    }
  };

  const renderData = useMemo(() => {
    return (
      <Stack direction={direction} gap={spacing} flexWrap="wrap">
        <SelectFilter
          label="Chọn tháng"
          labelId="monthKey"
          value={monthKey}
          onChange={v => onChange(v)}
          dataSource={monthOptions}
          size={size}
          disabled={disabled}
          sx={sx}
          style={width}
        />

        <ComboBox
          labelAttribute="name"
          valueAttribute="value"
          label="Tháng bắt đầu"
          options={DateFilterData}
          value={startMonth?.value}
          onChange={v => onChangeStartMonth(v)}
          error={errorStartMonth.error}
          helperText={errorStartMonth.message && errorStartMonth.message}
          size={size}
          sx={sx}
        />

        <ComboBox
          labelAttribute="name"
          valueAttribute="value"
          label="Tháng kết thúc"
          options={DateFilterData}
          value={endMonth?.value}
          onChange={v => onChangeEndMonth(v)}
          error={errorEndMonth.error}
          helperText={errorEndMonth.message && errorEndMonth.message}
          size={size}
          sx={sx}
        />
      </Stack>
    );
  }, [
    props,
    DateFilterData,
    monthKey,
    startMonth,
    errorStartMonth,
    errorEndMonth,
    endMonth,
    monthOptions
  ]);

  return <>{renderData}</>;
};

MonthFilter.defaultProps = {
  width: 300,
  spacing: 2,
  direction: 'row',
  size: 'medium',
  disabled: false,
  gap: 2,
  flexWrap: 'wrap'
};

export { MonthFilter };
