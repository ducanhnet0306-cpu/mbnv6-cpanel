import {
  FormControl,
  FormControlLabel,
  FormLabel,
  RadioGroup,
  Radio as MuiRadio,
  FormHelperText
} from '@mui/material';
import PropTypes from 'prop-types';

const propTypes = {
  /** Mảng option, key, value theo `valueKey`, `labelKey`. */
  options: PropTypes.array,
  /** Key của value.
   * @default 'value'
   */
  valueKey: PropTypes.string,
  /** Key của label.
   * @default 'label' */
  labelKey: PropTypes.string,
  /** `Callback` khi giá trị component thay đổi, tham số (`value`). */
  onChange: PropTypes.func,
  /** Size của component theo MUI. */
  size: PropTypes.string,
  /** Nếu `true` sẽ hiển thị radio theo hàng ngang.
   * @default false
   */
  row: PropTypes.bool
};

const defaultProps = {
  options: [],
  valueKey: 'value',
  labelKey: 'label',
  size: 'small',
  row: false
};

/** `Radio button` wrapper của MUI.
 * @see https://mui.com/material-ui/react-radio-button/
 */
const Radio = ({
  label,
  value,
  name,
  options,
  onChange,
  valueKey,
  labelKey,
  size,
  row,
  error,
  errorMessage,
  disabled,
  formControlLabelSx
}) => {
  const onRadioChange = (e, value) => {
    onChange(value);
  };

  return (
    <div>
      <FormControl>
        <FormLabel>{label}</FormLabel>
        <RadioGroup
          row={row}
          name={name}
          value={value}
          onChange={onRadioChange}
        >
          {options.map(item => (
            <FormControlLabel
              sx={formControlLabelSx}
              key={item[valueKey]}
              value={item[valueKey]}
              control={<MuiRadio size={size} />}
              label={item[labelKey]}
              disabled={disabled}
            />
          ))}
        </RadioGroup>
        {error && <FormHelperText error>{errorMessage}</FormHelperText>}
      </FormControl>
    </div>
  );
};

Radio.propTypes = propTypes;
Radio.defaultProps = defaultProps;

export { Radio };
