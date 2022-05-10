import * as React from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { VariableSizeList } from 'react-window';
import Typography from '@mui/material/Typography';
import { ListItemWrapper } from './styles';

// Tham khảo: https://mui.com/material-ui/react-autocomplete/#virtualization.

const LISTBOX_PADDING = 8; // px

function renderRow({ data, index, style }) {
  // Data nhận vào dạng mảng [props, option] từ Autocomplete.
  const dataSet = data[index];

  const inlineStyle = {
    ...style,
    top: style.top + LISTBOX_PADDING
  };

  const option = dataSet[1];

  return (
    <Typography component="li" {...dataSet[0]} noWrap style={inlineStyle}>
      <ListItemWrapper>
        {option.icon}
        {option.label}
      </ListItemWrapper>
    </Typography>
  );
}

const OuterElementContext = React.createContext({});

const OuterElementType = React.forwardRef((props, ref) => {
  const outerProps = React.useContext(OuterElementContext);
  return <div ref={ref} {...props} {...outerProps} />;
});

function useResetCache(data) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current != null) {
      ref.current.resetAfterIndex(0, true);
    }
  }, [data]);
  return ref;
}

// Adapter for react-window.
export const ListboxComponent = React.forwardRef(function ListboxComponent(
  props,
  ref
) {
  const { children, selectedIndex, ...other } = props;

  const theme = useTheme();
  const smUp = useMediaQuery(theme.breakpoints.up('sm'), {
    noSsr: true
  });

  const itemCount = children.length;
  const itemSize = smUp ? 36 : 48;

  const getChildSize = child => {
    if (child.hasOwnProperty('group')) {
      return 48;
    }

    return itemSize;
  };

  const getHeight = () => {
    if (itemCount > 8) {
      return 8 * itemSize;
    }
    return children.map(getChildSize).reduce((a, b) => a + b, 0);
  };

  const gridRef = useResetCache(itemCount);

  React.useEffect(() => {
    if (gridRef) {
      gridRef.current.scrollToItem(selectedIndex, 'smart');
    }
  }, [selectedIndex]);

  return (
    <div ref={ref}>
      <OuterElementContext.Provider value={other}>
        <VariableSizeList
          itemData={children}
          height={getHeight() + 2 * LISTBOX_PADDING}
          width="100%"
          ref={gridRef}
          outerElementType={OuterElementType}
          innerElementType="ul"
          itemSize={index => getChildSize(children[index])}
          overscanCount={5}
          itemCount={itemCount}
        >
          {renderRow}
        </VariableSizeList>
      </OuterElementContext.Provider>
    </div>
  );
});
