import {
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography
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
import { FieldInputWrapper, LabelWrapper } from './styles';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import FiberManualRecord from '@mui/icons-material/FiberManualRecord';

const FieldInput = React.memo(props => {
  const { label, input_type, value } = props;
  const [displayValue, setDisplayValue] = useState(undefined);
  const [displayAsFlex, setDisplayAsFlex] = useState(false);

  useEffect(() => {
    getDisplayValue();
  }, [value]);

  const getDisplayValue = async () => {
    // Nếu k tìm được giá trị hiển thị phù hợp, mặc định sẽ hiển thị 'value'.
    let newDisplayValue = value;

    switch (input_type) {
      case 'checkbox':
        newDisplayValue = value ? (
          <CheckBoxIcon color="success" />
        ) : (
          <CheckBoxOutlineBlankIcon color="success" />
        );
        setDisplayAsFlex(true);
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
        if (!isNaN(value)) {
          newDisplayValue = formatNumber(value, 2) + ' ' + (props.suffix || '');
        }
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
    <FieldInputWrapper flex={displayAsFlex}>
      <ListItem>
        <ListItemIcon>
          <FiberManualRecord fontSize="small" sx={{ width: 5, m: 0.5 }} />
          <Typography variant="subtitle1">
            {label + ':'} {displayValue}
          </Typography>
        </ListItemIcon>
      </ListItem>
    </FieldInputWrapper>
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
