import { MenuItem, FormControl, InputLabel, Select } from '@mui/material';
import { useIsMobile } from 'hooks';
import { useEffect, useState } from 'react';

const defaultSize = 'small';
const defaultSx = { width: 250 };

const defaultProps = {
  setParams: () => void 0,
  setParamsReferTypeFilter: () => void 0
};

const CategoryFilter = props => {
  const [params, setParams] = useState(null);
  const [render, setRender] = useState([]);
  const parentGroup = [];
  const maxLevel = props.setting.category_level;
  const isMobile = useIsMobile();

  const { disabled = false, sx } = props;

  if (props.data) {
    Object.entries(props.data).forEach(([key, value]) => {
      if (value.parent == 0) {
        parentGroup.push(value);
      }
    });
  }

  const handleSetParams = item => event => {
    var clear = false;
    var paramsTempo = params;

    // Reset lại các cấp con khi cấp cha thay đổi.
    if (params !== null) {
      Object.entries(params).forEach(([key, value]) => {
        if (clear) {
          delete paramsTempo[key];
        }

        if (key == item) {
          clear = true;
        }
      });
    }
    setParams({ ...paramsTempo, [item]: event.target.value });
    props.setParamsReferTypeFilter({
      brand_id: 0,
      model_id: 0
    });
  };

  useEffect(() => {
    // set params cho component trường hợp đã có data ở location.hash
    if (props.paramsFilter) {
      setParams(props.paramsFilter);
    }
  }, []);

  useEffect(() => {
    setParams(props.paramsFilter);
  }, [props.setting]);

  const renderParent = group => {
    return (
      <FormControl sx={sx || (!isMobile ? defaultSx : { width: '100%' })}>
        <InputLabel id="category">Chuyên mục</InputLabel>
        <Select
          labelId="category"
          label="Chuyên mục"
          size={defaultSize}
          value={params !== null ? params[0] : 0}
          onChange={handleSetParams(0)}
          disabled={disabled}
        >
          {group.length < 1 && (
            <MenuItem key={0} value={0}>
              <br />
            </MenuItem>
          )}
          {group.map(member => (
            <MenuItem key={member.id} value={member.id}>
              {member.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  };

  const renderChild = () => {
    return render;
  };

  useEffect(() => {
    if (params !== null && props.data !== undefined) {
      props.setParams(params);
      var renderComponent = [];
      var levelShow = 0;
      Object.entries(params).forEach(([key, value]) => {
        // Giới hạn số cấp được hiển thị.
        if (maxLevel == 0 || levelShow < maxLevel - 1) {
          if (value > 0) {
            var child = [];

            // Nếu category không có cấp con thì dừng lại.
            if (
              props.data[value] === undefined ||
              props.data[value].childs === undefined
            ) {
              return;
            }

            props.data[value].childs.map(c => child.push(props.data[c]));
            renderComponent.push(
              <FormControl
                key={parseInt(key) + 1}
                sx={sx || (!isMobile ? defaultSx : { width: '100%' })}
              >
                <InputLabel>
                  {`Chuyên mục cấp ` + (parseInt(key) + 2)}
                </InputLabel>
                <Select
                  label={`Chuyên mục cấp ` + (parseInt(key) + 2)}
                  size={defaultSize}
                  value={
                    params[parseInt(key) + 1] !== undefined
                      ? params[parseInt(key) + 1]
                      : 0
                  }
                  onChange={handleSetParams(parseInt(key) + 1)}
                  disabled={disabled}
                  sx={sx}
                >
                  {props.isOffShowAll === true ? null : (
                    <MenuItem key={0} value={0}>
                      Tất cả
                    </MenuItem>
                  )}

                  <MenuItem key={1} value={-1}>
                    {`Không có cấp ` + (parseInt(key) + 2)}
                  </MenuItem>

                  {child.map(member => (
                    <MenuItem key={member.id} value={member.id}>
                      {member.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            );
          }
        }
        levelShow++;
      });

      setRender([renderComponent]);
    }
  }, [params]);

  return (
    <>
      {renderParent(parentGroup)}
      {renderChild()}
    </>
  );
};

CategoryFilter.defaultProps = defaultProps;

export default CategoryFilter;
