import {
  FormControlLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import { formatCurrency, formatDateTime, formatNumber } from 'utils';
import CheckIcon from '@mui/icons-material/Check';
import {
  brandServices,
  categoryServices,
  projectServices,
  streetServices,
  wardServices
} from 'services';
import React, { useEffect, useState } from 'react';
import { CheckBox } from '@mui/icons-material';
import { LabelWrapper } from './styles';

const FieldInput = React.memo(props => {
  const { label, input_type, value } = props;
  const [displayValue, setDisplayValue] = useState(undefined);
  const [displayLabel, setDisplayLabel] = useState(true);

  useEffect(() => {
    getDisplayValue();
  }, [value]);

  const getDisplayValue = async () => {
    // Nếu k tìm được giá trị hiển thị phù hợp, mặc định sẽ hiển thị 'value'.
    let newDisplayValue = value;

    switch (input_type) {
      case 'checkbox':
        newDisplayValue = (
          <FormControlLabel
            sx={{ margin: 0 }}
            label={label + ':'}
            labelPlacement="start"
            control={<CheckBox color="success" checked={value} disabled />}
          />
        );
        setDisplayLabel(false);
        break;

      case 'text':
        newDisplayValue = value;
        break;

      case 'multicheckbox':
        if (props.options && Array.isArray(value)) {
          const items = [];
          props.options.forEach(option => {
            if (value.includes(option.id)) {
              items.push(
                <ListItem key={option.id}>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText>{option.name}</ListItemText>
                </ListItem>
              );
            }
          });
          newDisplayValue = <List>{items}</List>;
        }
        break;

      case 'date':
        newDisplayValue = formatDateTime(value);
        break;

      case 'currency':
        newDisplayValue = formatCurrency(value);
        break;

      case 'number':
        newDisplayValue = formatNumber(value) + ' ' + (props.suffix || '');
        break;

      // list, list_tree xử lí tương tự nhau.
      case 'list':
      case 'list_tree': {
        // Options tĩnh.
        if (props.options) {
          const option = props.options.find(o => o.id === value);
          if (option) {
            newDisplayValue = option.name;
          }
        } else if (props.ds) {
          // Data sources từ api.
          if (props.ds.api === true) {
            newDisplayValue = await getDataFromApi(
              props.ds.code,
              value,
              props.parent_value
            );
          }
        }
        break;
      }
    }

    setDisplayValue(newDisplayValue);
  };

  return (
    <div>
      {displayLabel && <LabelWrapper>{label + ': '}</LabelWrapper>}
      {displayValue}
    </div>
  );
});

const getDataFromApi = async (code, value, parentValue) => {
  switch (code) {
    case 'category':
      return await getCategory(value);

    case 'ward':
      return await getWard(parentValue, value);

    case 'street':
      return await getStreet(parentValue, value);

    case 'project':
      return await getProject(parentValue, value);

    case 'brand':
      return getBrand(parentValue, value);

    default:
      return value;
  }
};

const getCategory = async value => {
  const { response, success } = await categoryServices.getCategoryConfig();
  if (success) {
    // category config là object.
    return response[value]?.name || value;
  }
  return value;
};

const getWard = async (districtId, value) => {
  const { response, success } = await wardServices.getWardsByDistrictId({
    districtId
  });
  if (success) {
    // wards là array.
    const ward = response.find(w => w.id === value);
    return ward?.name || value;
  }
  return value;
};

const getStreet = async (districtId, value) => {
  const { response, success } = await streetServices.getStreetsByDistrictId({
    districtId
  });
  if (success) {
    // streets là array.
    const street = response.find(s => s.id === value);
    return street?.name || value;
  }
  return value;
};

const getProject = async (districtId, value) => {
  const { response, success } = await projectServices.getProjectsByDistrictId({
    districtId
  });
  if (success) {
    // projects là array.
    const project = response.find(p => p.id === value);
    return project?.name || value;
  }
  return value;
};

const getBrand = async (parent_id, value) => {
  const { response, success } = await brandServices.getBrandsByParentId({
    parent_id
  });
  if (success) {
    // brands là array.
    const brand = response.find(b => b.id === value);
    return brand?.name || value;
  }
  return value;
};

export { FieldInput, LabelWrapper };
