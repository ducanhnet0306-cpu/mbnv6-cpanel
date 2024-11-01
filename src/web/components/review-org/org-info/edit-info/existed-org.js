import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Checkbox,
  Chip,
  FormControl,
  FormHelperText,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import Asterisk from 'components/common/asterisk';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import * as yup from 'yup';
import styled from 'styled-components';
import { resources } from 'resources';

const inputConfig = {
  sx: { width: '100%', maxWidth: '600px', background: 'white' },
  size: 'small'
};

const LogoWrapper = styled.div`
  border: solid 1px;
  border-color: ${props => (props.isHightLight ? '#d32f2f' : '#ecedef')};
  border-radius: 8px;
  position: relative;
  width: 108px;
  height: 108px;
  padding: 8px;

  img {
    width: 100%;
    border-radius: 2px;
  }

  > .checkbox {
    position: absolute;
    top: 0;
    right: 2px;
    background-color: #fff;
    padding: 4px;
  }
`;

const Column = styled.div`
  width: 50%;
  max-width: 600px;
`;

const fieldNames = {
  tax_code: 'tax_code',
  name: 'name',
  org_size: 'org_size',
  industry_ids: 'industry_ids',
  address: 'address',
  site_url: 'site_url',
  about: 'about',
  logo: 'logo'
};

const requiredFields = {
  [fieldNames.tax_code]: true,
  [fieldNames.name]: true,
  [fieldNames.org_size]: true,
  [fieldNames.industry_ids]: true,
  [fieldNames.address]: true
};

const schema = yup
  .object({
    tax_code: yup.string().required('Thiếu thông tin Mã số thuế doanh nghiệp'),
    name: yup.string().required('Thiếu thông tin Tên doanh nghiệp'),
    org_size: yup.number().typeError('Thiếu thông tin Quy mô'),
    industry_ids: yup.array().min(1, 'Thiếu thông tin Lĩnh vực kinh doanh'),
    address: yup.string().required('Thiếu thông tin Địa chỉ')
  })
  .required();

const defaultValues = {
  tax_code: '',
  name: '',
  org_size: '',
  industry_ids: [],
  address: '',
  site_url: '',
  about: '',
  logo: ''
};

const ExistedOrg = forwardRef((props, ref) => {
  const { data = {}, onValuesChanged } = props;
  const { jobConfig = {} } = useSelector(s => s.common);
  const { self } = useSelector(state => state.user);

  const hasEditRole = self?.is_operator === true;

  // Object 'name' được check (trái-phải), có dạng { [input_name]: bool }.
  const [leftCheckeds, setLeftCheckeds] = useState({});
  const [rightCheckeds, setRightCheckeds] = useState({});

  const {
    reset,
    watch,
    setValue,
    getValues,
    trigger,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const existedOrg = data.org_approved || {};
  const newOrg = data.org || {};
  const differences = data.differences_approved || {};

  const formValues = watch();

  useEffect(() => {
    if (data) {
      // Mặc định chọn DN có sẵn (left-side).
      const formValues = { ...defaultValues, ...existedOrg };

      const leftCheckeds = {};
      Object.entries(fieldNames).map(([_, field]) => {
        // Chỉ set checked với field khác nhau, do có logic kiểm tra checked để hiển thị trạng thái.
        if (differences[field] === true) {
          leftCheckeds[field] = true;
        }
      });
      reset(formValues);
      setLeftCheckeds(leftCheckeds);
      setRightCheckeds({});
    }
  }, [data]);

  useEffect(() => {
    if (onValuesChanged) {
      onValuesChanged();
    }
  }, [formValues]);

  const onSelectLeft = (e, name) => {
    const { checked } = e.target;
    toggleLeftSide(checked, name);

    if (checked) {
      setValue(name, existedOrg[name], { shouldValidate: true });
      toggleRightSide(false, name);
    } else {
      setValue(name, '');
    }
  };

  const toggleLeftSide = (checked, name) => {
    setLeftCheckeds({ ...leftCheckeds, [name]: checked });
  };

  const isLeftChecked = name => leftCheckeds[name] === true;

  const onSelectRight = (e, name) => {
    const { checked } = e.target;
    toggleRightSide(checked, name);

    if (checked) {
      setValue(name, newOrg[name], { shouldValidate: true });
      toggleLeftSide(false, name);
    } else {
      setValue(name, '');
    }
  };

  const toggleRightSide = (checked, name) => {
    setRightCheckeds({ ...rightCheckeds, [name]: checked });
  };

  const isRightChecked = name => rightCheckeds[name] === true;

  /** Disable input khi Không có quyền hoặc (khác nhau và chưa chọn checkbox). */
  const checkIsDisabled = (name, isSelected) =>
    !hasEditRole || (differences[name] === true ? !isSelected : false);

  const renderTextInput = ({
    originData,
    name,
    label,
    required,
    isSelected,
    onSelect,
    isNewOrg = false
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);

    const isHightLight = isDifferent && isNewOrg;

    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <TextField
        name={name}
        label={
          <>
            {label}
            {required && <Asterisk />}
          </>
        }
        size={inputConfig.size}
        sx={sx}
        error={!!errors[name] || isHightLight}
        helperText={errors[name]?.message}
        value={value}
        onChange={e => setValue(name, e.target.value, { shouldValidate: true })}
        InputProps={{
          endAdornment: (
            <>
              {isDifferent && (
                <InputAdornment position="end">
                  <Checkbox
                    checked={isSelected}
                    onChange={e => onSelect(e, name)}
                    disabled={!hasEditRole}
                  />
                </InputAdornment>
              )}
            </>
          )
        }}
        disabled={checkIsDisabled(name, isSelected)}
      />
    );
  };

  const renderTextArea = ({
    originData,
    name,
    label,
    required,
    isSelected,
    onSelect,
    isNewOrg = false
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);

    const isHightLight = isDifferent && isNewOrg;

    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <TextField
        multiline
        name={name}
        label={
          <>
            {label}
            {required && <Asterisk />}
          </>
        }
        size={inputConfig.size}
        sx={sx}
        error={!!errors[name] || isHightLight}
        helperText={errors[name]?.message}
        value={value}
        onChange={e => setValue(name, e.target.value, { shouldValidate: true })}
        InputProps={{
          endAdornment: (
            <>
              {isDifferent && (
                <InputAdornment position="end">
                  <Checkbox
                    checked={isSelected}
                    onChange={e => onSelect(e, name)}
                    disabled={!hasEditRole}
                  />
                </InputAdornment>
              )}
            </>
          )
        }}
        disabled={checkIsDisabled(name, isSelected)}
        minRows={5}
      />
    );
  };

  const renderSelect = ({
    originData,
    name,
    label,
    required,
    options = [],
    isSelected,
    onSelect,
    isNewOrg = false
  }) => {
    const isDifferent = differences[name] === true;
    const value = isDifferent
      ? isSelected
        ? watch(name)
        : originData[name]
      : watch(name);
    const isHightLight = isDifferent && isNewOrg;

    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <div>
        <div style={{ position: 'relative' }}>
          <FormControl
            fullWidth
            size={inputConfig.size}
            sx={sx}
            error={!!errors[name] || isHightLight}
          >
            <InputLabel id={`label_${name}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_${name}`}
              value={value}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              onChange={e =>
                setValue(name, e.target.value, { shouldValidate: true })
              }
              disabled={checkIsDisabled(name, isSelected)}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {isDifferent && (
            <Checkbox
              sx={{
                position: 'absolute',
                top: '50%',
                right: '16px',
                transform: 'translateY(-50%)'
              }}
              checked={isSelected}
              onChange={e => onSelect(e, name)}
              disabled={!hasEditRole}
            />
          )}
        </div>

        {errors[name] && (
          <FormHelperText error>{errors[name].message}</FormHelperText>
        )}
      </div>
    );
  };

  const renderMultiSelect = ({
    originData,
    name,
    label,
    required,
    options = [],
    isSelected,
    onSelect,
    isNewOrg = false
  }) => {
    const isDifferent = differences[name] === true;

    const selectedValues =
      (isDifferent
        ? isSelected
          ? watch(name)
          : originData[name]
        : watch(name)) || [];
    const displayValues = options.filter(i => selectedValues.includes(i.id));

    const isHightLight = isDifferent && isNewOrg;

    const sx = { ...inputConfig.sx };
    if (isHightLight) {
      sx['& fieldset'] = {
        borderColor: '#d32f2f !important'
      };
    }

    return (
      <div>
        <div style={{ position: 'relative' }}>
          <FormControl
            fullWidth
            size={inputConfig.size}
            sx={sx}
            error={!!errors[name] || isHightLight}
          >
            <InputLabel id={`label_${name}`}>
              {label}
              {required && <Asterisk />}
            </InputLabel>
            <Select
              labelId={`label_${name}`}
              value={selectedValues}
              label={
                <>
                  {label}
                  {required && <Asterisk />}
                </>
              }
              onChange={e =>
                setValue(name, e.target.value, { shouldValidate: true })
              }
              disabled={checkIsDisabled(name, isSelected)}
              multiple
              renderValue={() => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {displayValues.map(value => (
                    <Chip key={value.id} label={value.name} />
                  ))}
                </Box>
              )}
            >
              {options.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {isDifferent && (
            <Checkbox
              sx={{
                position: 'absolute',
                top: '50%',
                right: '16px',
                transform: 'translateY(-50%)'
              }}
              checked={isSelected}
              onChange={e => onSelect(e, name)}
              disabled={!hasEditRole}
            />
          )}
        </div>

        {errors[name] && (
          <FormHelperText error>{errors[name].message}</FormHelperText>
        )}
      </div>
    );
  };

  const renderLogo = ({
    originData,
    name,
    isSelected,
    onSelect,
    isNewOrg = false
  }) => {
    const isDifferent = differences[name] === true;
    const value =
      (isDifferent
        ? isSelected
          ? watch(name)
          : originData[name]
        : watch(name)) || resources.icon.defaultOrg;

    const isHightLight = isDifferent && isNewOrg;

    return (
      <Stack spacing={1}>
        <Typography
          sx={{ fontWeight: 700, fontSize: '13px' }}
          variant="subtitle2"
        >
          Logo
        </Typography>
        <LogoWrapper isHightLight={isHightLight}>
          <img alt="logo" src={value} />

          {isDifferent && (
            <Checkbox
              className="checkbox"
              checked={isSelected}
              onChange={e => onSelect(e, name)}
              disabled={!hasEditRole}
            />
          )}
        </LogoWrapper>
      </Stack>
    );
  };

  // Disable submit button khi có quyền và (field required hoặc khác nhau chưa được chọn).
  const checkDisabledSubmit = () => {
    if (!hasEditRole) {
      return true;
    }

    for (const key in fieldNames) {
      const field = fieldNames[key];

      const isEmpty = !formValues[field] || formValues[field]?.length === 0;
      const isRequired = requiredFields[field];
      const isDiffNotChecked =
        differences[field] && !leftCheckeds[field] && !rightCheckeds[field];

      if (isEmpty && (isRequired || isDiffNotChecked)) {
        return true;
      }
    }

    return false;
  };

  useImperativeHandle(ref, () => ({
    validateData: trigger,
    getFormValues: getValues,
    checkDisabledSubmit
  }));

  const onSubmit = data => {
    // Không làm gì cả vì handle submit ở parent component.
    // Phải giữ lại onSubmit vì handle trigger focus input khi có lỗi.
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Thông tin doanh nghiệp
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={3}>
          <Stack spacing={4} direction="row">
            <Column>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Doanh nghiệp đã có
              </Typography>
            </Column>

            <Column>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Doanh nghiệp trùng lặp
              </Typography>
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.tax_code,
                label: 'Mã số thuế doanh nghiệp',
                required: true,
                isSelected: isLeftChecked(fieldNames.tax_code),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.tax_code,
                label: 'Mã số thuế doanh nghiệp',
                required: true,
                isSelected: isRightChecked(fieldNames.tax_code),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.name,
                label: 'Tên doanh nghiệp',
                required: true,
                isSelected: isLeftChecked(fieldNames.name),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.name,
                label: 'Tên doanh nghiệp',
                required: true,
                isSelected: isRightChecked(fieldNames.name),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderSelect({
                originData: existedOrg,
                name: fieldNames.org_size,
                label: 'Quy mô',
                required: true,
                options: jobConfig.org_sizes,
                isSelected: isLeftChecked(fieldNames.org_size),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderSelect({
                originData: newOrg,
                name: fieldNames.org_size,
                label: 'Quy mô',
                required: true,
                options: jobConfig.org_sizes,
                isSelected: isRightChecked(fieldNames.org_size),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderMultiSelect({
                originData: existedOrg,
                name: fieldNames.industry_ids,
                label: 'Lĩnh vực kinh doanh',
                required: true,
                options: jobConfig.org_industries,
                isSelected: isLeftChecked(fieldNames.industry_ids),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderMultiSelect({
                originData: newOrg,
                name: fieldNames.industry_ids,
                label: 'Lĩnh vực kinh doanh',
                required: true,
                options: jobConfig.org_industries,
                isSelected: isRightChecked(fieldNames.industry_ids),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.address,
                label: 'Địa chỉ',
                required: true,
                isSelected: isLeftChecked(fieldNames.address),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.address,
                label: 'Địa chỉ',
                required: true,
                isSelected: isRightChecked(fieldNames.address),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextInput({
                originData: existedOrg,
                name: fieldNames.site_url,
                label: 'Website',
                required: false,
                isSelected: isLeftChecked(fieldNames.site_url),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextInput({
                originData: newOrg,
                name: fieldNames.site_url,
                label: 'Website',
                required: false,
                isSelected: isRightChecked(fieldNames.site_url),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderTextArea({
                originData: existedOrg,
                name: fieldNames.about,
                label: 'Mô tả về doanh nghiệp',
                required: false,
                isSelected: isLeftChecked(fieldNames.about),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderTextArea({
                originData: newOrg,
                name: fieldNames.about,
                label: 'Mô tả về doanh nghiệp',
                required: false,
                isSelected: isRightChecked(fieldNames.about),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <Stack spacing={4} direction="row">
            <Column>
              {renderLogo({
                originData: existedOrg,
                name: fieldNames.logo,
                isSelected: isLeftChecked(fieldNames.logo),
                onSelect: onSelectLeft
              })}
            </Column>

            <Column>
              {renderLogo({
                originData: newOrg,
                name: fieldNames.logo,
                isSelected: isRightChecked(fieldNames.logo),
                onSelect: onSelectRight,
                isNewOrg: true
              })}
            </Column>
          </Stack>

          <button type="submit" hidden>
            hidden submit button
          </button>
        </Stack>
      </form>
    </Stack>
  );
});

ExistedOrg.displayName = 'ExistedOrg';

export default ExistedOrg;
