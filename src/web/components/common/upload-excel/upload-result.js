import {
  Avatar,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import PropTypes from 'prop-types';
import { downloadBase64File, FileType, TemplateFileType } from 'utils';

const propTypes = {
  /** Callback xóa file nhận tham số index trong danh sách files. */
  onDelete: PropTypes.func
};

const defaultProps = {
  onDelete: () => void 0
};

const UploadResultItem = ({ file, onDelete, index }) => {
  const onDownload = () => {
    // Template lấy từ db lên cho phép click để download.
    if (file.type === TemplateFileType.Custom) {
      downloadBase64File(FileType.Excel, file.data, 'template.xlsx');
    }
  };

  return (
    <ListItem
      secondaryAction={
        <IconButton
          edge="end"
          aria-label="delete"
          onClick={() => onDelete(index)}
        >
          <DeleteIcon />
        </IconButton>
      }
    >
      <div onClick={onDownload}>
        <ListItemAvatar>
          <Avatar>
            <InsertDriveFileOutlinedIcon />
          </Avatar>
        </ListItemAvatar>
        {file.name && <ListItemText primary={file.name} />}
      </div>
    </ListItem>
  );
};

const UploadResult = ({ files, onDelete }) => {
  return (
    <List sx={{ width: 'fit-content' }}>
      {files.map((file, index) => (
        <UploadResultItem
          key={index}
          index={index}
          file={file}
          onDelete={onDelete}
        />
      ))}
    </List>
  );
};

UploadResult.propTypes = propTypes;
UploadResult.defaultProps = defaultProps;

export { UploadResult };
