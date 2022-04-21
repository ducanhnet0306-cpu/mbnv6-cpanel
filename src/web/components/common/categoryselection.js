import { SelectFilter } from 'components/common';
import { useEffect, useState } from 'react';
import { BuildReverseList } from 'utils';

function CategoryItem({
  styles,
  dataSource,
  valueSource,
  label,
  onChange,
  level
}) {
  let value = dataSource[valueSource[level]];
  if (value === undefined) {
    value = { id: -1, parent: valueSource[level - 1] };
  }
  let hasChilds = false;
  if (value.id > 0 && Array.isArray(value.childs)) {
    hasChilds = true;
  }

  const currentDataSource = Object.values(dataSource).filter(
    x => x.parent == value.parent
  );
  if (level > 0) {
    currentDataSource.unshift({ id: -1, name: 'Tất cả' });
  }

  return (
    <>
      <SelectFilter
        sx={styles}
        attribute={{ value: 'id', label: 'name' }}
        dataSource={currentDataSource}
        label={label + ' cấp ' + (level + 1)}
        onChange={v => onChange(level, v)}
        value={value.id}
      />
      {hasChilds && (
        <CategoryItem
          styles={styles}
          dataSource={dataSource}
          valueSource={valueSource}
          label={label}
          onChange={onChange}
          level={level + 1}
        />
      )}
    </>
  );
}

/**
 * refApi: setCategoryId
 */
export function CategorySelection({
  styles,
  dataSource,
  label,
  onChange,
  initialValue,
  refApi
}) {
  const [_initialValue] = useState(initialValue);
  const [valueSource, setValueSource] = useState(null);
  useEffect(() => {
    if (dataSource) {
      if (_initialValue > 0 && dataSource[_initialValue]) {
        setValueSource(
          BuildReverseList(dataSource, 'parent', dataSource[_initialValue]).map(
            x => x.id
          )
        );
      } else {
        setValueSource([Object.values(dataSource)[0].id]);
      }

      if (refApi) {
        refApi({
          setCategoryId: id => {
            if (dataSource[id]) {
              setValueSource(
                BuildReverseList(dataSource, 'parent', dataSource[id]).map(
                  x => x.id
                )
              );
            }
          }
        });
      }
    }
  }, [dataSource]);

  // prevent error
  if (!valueSource || !dataSource) return '';

  const _onChange = (level, value) => {
    let newValueSource = [...valueSource];
    if (level == valueSource.length) {
      newValueSource.push(value);
    } else {
      if (newValueSource[level] != value) {
        if (value == -1) {
          value = newValueSource[--level];
        }
        newValueSource = newValueSource.slice(0, level > 0 ? level : 0);
        newValueSource.push(value);
      }
    }

    setValueSource(newValueSource);
    if (onChange) {
      onChange(value);
    }
  };

  return (
    <CategoryItem
      styles={styles}
      dataSource={dataSource}
      valueSource={valueSource}
      label={label}
      onChange={_onChange}
      level={0}
    />
  );
}
