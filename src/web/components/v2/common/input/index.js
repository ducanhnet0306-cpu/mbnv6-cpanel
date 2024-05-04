import { onlyNumeric } from 'utils';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import { CssContent, CssIconButton, CssTextField } from './style';
import { useIsMobile } from 'hooks';

const propTypes = {
  onChange: PropTypes.func,
  onEnter: PropTypes.func,
  loading: PropTypes.bool,
  allow11Digits: PropTypes.bool,
  search: PropTypes.bool,
  isPhone: PropTypes.bool,
  maxLength: PropTypes.number,
  disabled: PropTypes.bool,
  isFocus: PropTypes.bool
};

const defaultProps = {
  onChange: () => void 0,
  onEnter: () => void 0,
  label: '',
  loading: false,
  allow11Digits: false,
  disabled: false,
  isFocus: false,
  search: false
};

export const V2Input = forwardRef((props, ref) => {
  const {
    onChange,
    loading,
    disabled,
    allow11Digits,
    onEnter,
    search,
    isPhone,
    maxLength,
    isFocus,
    ...otherProps
  } = props;

  const isMobile = useIsMobile();

  const changeValueHandler = e => {
    onChange(e);
  };

  const changeValueHandlerPhone = e => {
    const { value } = e.target;
    if (value == '' || onlyNumeric.test(value)) {
      onChange(e);
    }
  };

  const onKeyPress = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onEnter(e);
    }
  };
  const handleFocus = e => {
    if (isFocus) {
      e.target.select();
    }
  };

  return (
    <>
      <CssContent isMobile={isMobile}>
        <CssTextField
          {...otherProps}
          ref={ref}
          onChange={isPhone ? changeValueHandlerPhone : changeValueHandler}
          onKeyPress={onKeyPress}
          inputProps={
            isPhone
              ? { maxLength: allow11Digits ? 11 || 10 : 10 }
              : { maxLength: maxLength }
          }
          disabled={loading || disabled}
          $cssInput={search && 'search'}
          onFocus={handleFocus}
        />
        {search && (
          <CssIconButton
            type="submit"
            aria-label="search"
            isMobile={isMobile}
            disabled={disabled}
          >
            <SearchIcon />
          </CssIconButton>
        )}
      </CssContent>
    </>
  );
});

V2Input.propTypes = propTypes;
V2Input.defaultProps = defaultProps;
