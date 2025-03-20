import { useCallback, useEffect, useState } from 'react';
import loadImage from 'blueimp-load-image';
import { toast } from 'react-toastify';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import MultiBackend, {
  TouchTransition,
  MouseTransition
} from 'react-dnd-multi-backend';
import update from 'immutability-helper';
import { uploadAWSServices, mediasServices } from 'services';
import UploadImageResult from './upload-image-result';
import UploadImage from './upload-image';
import EditImageModal from './edit-image-modal';
import {
  UPLOAD_IMAGE_STATUS,
  LOAD_IMAGE_STATUS,
  bodyOverflow,
  dataURItoBlob
} from 'utils';
import {
  StepUploadImgWrapper,
  ImageUploadWrapper,
  ImageNumberWrapper,
  Error,
  LabelTitleWrapper,
  DownloadAll
} from './style';
import PropTypes from 'prop-types';
import { LabelWrapper } from '../field-input';
import {
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  DialogActions,
  Button,
  CircularProgress
} from '@mui/material';
import { downloadLink } from 'utils/download';

const propTypes = {
  /** Định danh component. */
  name: PropTypes.string,
  /** Tiêu đề component. */
  title: PropTypes.string,
  /** Bắt buộc chọn.
   * @default false */
  required: PropTypes.bool,
  /** Chế độ chọn nhiều hình.
   * @default true
   */
  multiple: PropTypes.bool,
  disabled: PropTypes.bool,
  /** Danh sách hình ảnh..
   * Cấu trúc: `{ id: number, url: string, thumb_url: string }`.
   */
  data: PropTypes.any,
  /** Refer type id của hình ảnh. */
  refer_type_id: PropTypes.number.isRequired,
  /** Callback sau khi upload hình ảnh thành công.
   * @param name Prop `name`.
   * @param files Danh sách hình ảnh.
   */
  onChange: PropTypes.func,
  /** Callback khi có lỗi xảy ra.
   * @param name Prop `name`.
   * @param error Thông tin lỗi.
   */
  onError: PropTypes.func,
  rotate: PropTypes.bool
};
const defaultProps = {
  required: false,
  multiple: true,
  data: [],
  disabled: false,
  onChange: () => void 0,
  onError: () => void 0,
  rotate: true
};

const maxSize = 6 * 1024 * 1024; // 6MB.
const maxMultiFile = 30;
const media_type = 1;

const Upload = props => {
  const {
    name,
    title,
    required,
    disabled,
    multiple,
    refer_type_id,
    onChange,
    onError,
    data,
    noresize,
    rotate
  } = props;

  const [imageEdit, setImageEdit] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [disabledUpload, setDisabledUpload] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploadAll, setUpLoadAll] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [itemDelete, setItemDelete] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(false);

  const maxFile = multiple ? maxMultiFile : 1;

  // Nhận data mới từ parent.
  useEffect(() => {
    const files = data.map(item => ({
      ...item,
      status: UPLOAD_IMAGE_STATUS.SUCCESS
    }));
    setFiles(files);
  }, [data]);

  useEffect(() => {
    if (uploadAll) {
      // Upload xong.
      const uploadedFiles = files.filter(
        f => f.status === UPLOAD_IMAGE_STATUS.SUCCESS
      );
      onChange(name, uploadedFiles);
      setDisabledUpload(false);
    }
  }, [uploadAll]);

  useEffect(() => {
    bodyOverflow(isActive);
  }, [isActive]);

  useEffect(() => {
    setDisabledUpload(disabled);
  }, [disabled]);

  const handleOpen = item => {
    setOpenDeleteDialog(true);
    setItemDelete(item);
  };

  const handleDeleteImage = async () => {
    setLoadingProgress(true);
    await handleRemoveImage(itemDelete);
    setOpenDeleteDialog(false);
  };

  const handleRemoveImage = async item => {
    if (
      item.status === UPLOAD_IMAGE_STATUS.ERROR ||
      item.status === UPLOAD_IMAGE_STATUS.WAITING
    ) {
      setFiles(curr => curr.filter(file => file !== item));
    } else {
      const resp = await mediasServices.deleteMediaByUrl({ url: item.url });
      if (resp.success) {
        const newFiles = files.filter(file => file !== item);
        setFiles(newFiles);
        onChange(name, newFiles);
      } else {
        toast.error(resp.response.message);
      }
      setLoadingProgress(false);
    }
  };

  const handleEditImage = item => {
    setImageEdit({ ...item });
    setIsActive(true);
  };

  // Mong muốn tải về hình ảnh với kích thước gốc nên phải bỏ những phần trong url như bên dưới
  const handleDownloadImage = item => {
    // Xóa phần /cdn-cgi/image/format=auto,quality=85
    let cleanedUrl = item.url.replace(/\/cdn-cgi\/image\/[^\/]+/g, '');
    // Xóa phần /thumb-detail
    cleanedUrl = cleanedUrl.replace(/\/thumb-detail/g, '');
    downloadLink(item.url, `${item.id}.jpg`);
  };

  const handleDownLoadAllImage = (files = []) => {
    if (files.length > 0) {
      files.forEach(file => {
        // Xóa phần /cdn-cgi/image/format=auto,quality=85
        let cleanedUrl = file.url.replace(/\/cdn-cgi\/image\/[^\/]+/g, '');
        // Xóa phần /thumb-detail
        cleanedUrl = cleanedUrl.replace(/\/thumb-detail/g, '');
        downloadLink(cleanedUrl, `${file.id}.jpg`);
      });
    }
  };

  const uploadMedias = async (data, file) => {
    const resp = await mediasServices.postMedias({
      ...data,
      refer_type_id,
      media_type
    });

    if (resp.success) {
      return {
        id: resp.response.id,
        url: resp.response.url,
        thumb_url: resp.response.thumb_url,
        status: UPLOAD_IMAGE_STATUS.SUCCESS,
        rotateNumber: 0
      };
    } else {
      toast.error(resp.response.message || 'Không thể upload hình lên medias');
      return { ...file, status: UPLOAD_IMAGE_STATUS.ERROR };
    }
  };

  const uploadAWS = async (blob, file) => {
    const formData = new FormData();
    formData.append('file', blob);
    const res = await uploadAWSServices.uploadImg(formData, refer_type_id);

    if (res.response.success) {
      return await uploadMedias(res.response, file);
    } else {
      toast.error(res.response.message || 'Không thể upload hình lên aws');
      return { ...file, status: UPLOAD_IMAGE_STATUS.ERROR };
    }
  };

  /** Load file từ browser. */
  const onDrop = useCallback((acceptedFiles, rejectFiles) => {
    const newFiles = [];
    const totalFile = acceptedFiles.length;
    let loadFileCount = 0;

    if (totalFile > 0) {
      // Trong thời gian upload, không cho chọn hình mới.
      setDisabledUpload(true);
      setUpLoadAll(false);
      // Duyệt danh sách files load thành công.
      acceptedFiles.forEach(async file => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          loadImage(
            reader.result,
            async function (img) {
              if (img.type === LOAD_IMAGE_STATUS.ERROR) {
                newFiles.push({
                  status: UPLOAD_IMAGE_STATUS.ERROR
                });
                toast.error('Lỗi khi tải ảnh, vui lòng thử lại.');
              } else {
                if (noresize) {
                  const uploadFile = await uploadAWS(file, img);
                  newFiles.push(uploadFile);
                } else {
                  const imgBlob = dataURItoBlob(img.toDataURL());
                  const uploadFile = await uploadAWS(imgBlob, img);
                  newFiles.push(uploadFile);
                }
              }

              loadFileCount++;

              // Load xong files.
              if (loadFileCount === totalFile) {
                setFiles(prevState => {
                  const finalFiles = [...prevState, ...newFiles];
                  setUpLoadAll(true);
                  return finalFiles;
                });
              }
            },
            { canvas: true, orientation: true, imageSmoothingQuality: 'high' }
          );
        };
      });
    }

    if (rejectFiles.length > 0) {
      toast.error(`Đã vượt quá ${maxFile} ảnh.`);
    }
  }, []);

  const moveFileListItem = (dragIndex, hoverIndex) => {
    const newFiles = update(files, {
      $splice: [
        [dragIndex, 1],
        [hoverIndex, 0, files[dragIndex]]
      ]
    });
    setFiles(newFiles);
    onChange(name, newFiles);
  };

  const HTML5toTouch = {
    backends: [
      {
        backend: HTML5Backend,
        transition: MouseTransition
      },
      {
        backend: TouchBackend,
        options: { enableMouseEvents: true },
        preview: true,
        transition: TouchTransition,
        skipDispatchOnTransition: true
      }
    ]
  };

  const imageTitle = () => {
    let displayTitle = title;
    if (multiple) {
      displayTitle += ` (${files.length}/${maxFile})`;
    }

    return displayTitle;
  };
  return (
    <>
      <StepUploadImgWrapper>
        <LabelTitleWrapper>
          <LabelWrapper>{imageTitle()}</LabelWrapper>
          {files.length > 0 && (
            <DownloadAll onClick={() => handleDownLoadAllImage(files)}>
              <span>Tải tất cả</span>
              <img
                src="/images/icon/16/download/download-blue.svg"
                alt=""
                width={16}
                height={16}
              />
            </DownloadAll>
          )}
        </LabelTitleWrapper>

        {files.length > 0 ? (
          <>
            <DndProvider backend={MultiBackend} options={HTML5toTouch}>
              <ImageUploadWrapper>
                {files.map((item, index) => (
                  <UploadImageResult
                    key={index}
                    data={item}
                    index={index}
                    id={item.id}
                    removeImage={() => handleOpen(item)}
                    editImage={() => handleEditImage(item)}
                    downloadImage={() => handleDownloadImage(item)}
                    moveListItem={moveFileListItem}
                    rotate={rotate}
                  />
                ))}

                {files.length < maxFile && (
                  <UploadImage
                    maxFile={maxFile}
                    maxSize={maxSize}
                    sizeMin={true}
                    onDrop={onDrop}
                    filesLength={files.length}
                    disabled={disabledUpload}
                  />
                )}
              </ImageUploadWrapper>
            </DndProvider>
          </>
        ) : (
          <UploadImage
            maxFile={maxFile}
            maxSize={maxSize}
            sizeMin={false}
            onDrop={onDrop}
            filesLength={files && files.length}
            disabled={disabledUpload}
          />
        )}
        {required && files.length === 0 && (
          <Error show>Vui lòng tải ảnh lên</Error>
        )}
      </StepUploadImgWrapper>

      {imageEdit && (
        <EditImageModal
          isActive={isActive}
          setIsActive={setIsActive}
          imageEdit={imageEdit}
          setImageEdit={setImageEdit}
          files={files}
          setFiles={setFiles}
        />
      )}
      {/** Dialog thông báo xác nhận xóa hình ảnh */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      >
        <DialogTitle>Xác nhận xóa ảnh</DialogTitle>
        <DialogContent>
          <DialogContentText
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            {loadingProgress ? (
              <CircularProgress />
            ) : (
              <img
                style={{ height: '50%', width: '50%' }}
                src={itemDelete ? itemDelete.url : '#'}
              ></img>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteImage}>Xác nhận</Button>
          <Button onClick={() => setOpenDeleteDialog(false)}>Thoát</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

Upload.propTypes = propTypes;
Upload.defaultProps = defaultProps;

export { Upload };
