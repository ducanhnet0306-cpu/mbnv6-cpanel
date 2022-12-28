import PropTypes from 'prop-types';
import { LabelWrapper } from '../field-input';
import { UploadResult } from './upload-result';
import { Upload } from './upload';
import { FileType } from 'utils';

const MAX_FILES = 1;

const propTypes = {
  label: PropTypes.string,
  name: PropTypes.string,
  files: PropTypes.array,
  /** Callback khi files thay đổi, tham số danh sách files. */
  onChange: PropTypes.func,
  /** @default '600px' */
  width: PropTypes.string
};

const defaultProps = {
  files: [],
  multiple: false,
  onChange: () => void 0,
  width: '600px',
  is_delete: true
};

const UploadExcel = props => {
  const { label, files, width, is_delete } = props;

  const onChange = (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error(`Đã vượt quá ${MAX_FILES} file.`);
    } else {
      props.onChange([...files, ...acceptedFiles]);
    }
  };

  const onDelete = index => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    props.onChange(newFiles);
  };

  return (
    <div style={{ width }}>
      <LabelWrapper>{label}</LabelWrapper>
      {files.length < MAX_FILES && (
        <>
          <Upload
            onDrop={onChange}
            maxFiles={MAX_FILES}
            label="Kéo file excel hoặc click để chọn"
            accept={FileType.Excel}
          />
        </>
      )}

      <UploadResult files={files} onDelete={onDelete} is_delete={is_delete} />
    </div>
  );
};

UploadExcel.propTypes = propTypes;
UploadExcel.defaultProps = defaultProps;

export { UploadExcel };
