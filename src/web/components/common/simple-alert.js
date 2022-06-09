import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';
import PropTypes from 'prop-types';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  content: PropTypes.any,
  onClick: PropTypes.func
};

const defaultProps = {
  open: false,
  onClick: () => void 0,
  buttonTitle: 'Xác nhận'
};

const SimpleAlert = ({ open, title, content, onClick, buttonTitle }) => {
  const contentOnlyString = typeof content === 'string';

  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers={!contentOnlyString}>
        {contentOnlyString ? (
          <DialogContentText id="alert-dialog-description">
            {content}
          </DialogContentText>
        ) : (
          content
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClick()}>{buttonTitle}</Button>
      </DialogActions>
    </Dialog>
  );
};

SimpleAlert.propTypes = propTypes;
SimpleAlert.defaultProps = defaultProps;

export { SimpleAlert };
