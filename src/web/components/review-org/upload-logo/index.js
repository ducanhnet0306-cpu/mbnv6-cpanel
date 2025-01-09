import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { jobMediaService } from 'services';
import { Uploader, UploadResult, UploadWrapper } from './style';
import { OrgReferType } from 'utils';
import { toast } from 'react-toastify';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, LinearProgress } from '@mui/material';
import { resizeImage } from 'utils/image-resize';

const maxSize = 5 * 1024 * 1024;

export const UploadLogo = ({
  className,
  logo,
  onUploadDone,
  onRemove,
  disabled,
  onUploadStart,
  onUploadFailure
}) => {
  const onDrop = useCallback((acceptedFiles, rejectFiles) => {
    if (acceptedFiles.length > 0 && onUploadStart) {
      onUploadStart();
    }

    acceptedFiles.forEach(originFile => {
      const img = new Image();
      img.src = URL.createObjectURL(originFile);
      img.onload = () => {
        resizeImage(img).toBlob(resizedFile => {
          sendMediasRequest(originFile, resizedFile);
        }, originFile.type);
      };
    });

    if (rejectFiles.length > 0) {
      let listFileLarge = rejectFiles.filter(
        item => item.errors[0].code == 'file-too-large'
      );
      listFileLarge.forEach(element => {
        toast.error(
          `Ảnh ${element.file.name} đã vượt quá ${maxSize / (1024 * 1024)} MB.`
        );
      });
      let isManyFile = rejectFiles.some(
        item => item.errors[0].code == 'too-many-files'
      );
      if (isManyFile) {
        toast.error('Vượt quá số lượng ảnh có thể tải lên');
      }

      if (rejectFiles.some(f => f.errors[0].code === 'file-invalid-type')) {
        toast.error('Không đúng định dạng file');
      }
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: 'image/jpeg,image/png',
    maxFiles: 1,
    maxSize: maxSize,
    noDrag: true,
    disabled
  });

  const initLogo = () => (logo ? { url: logo } : null);

  const [file, setFile] = useState(initLogo);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFile(initLogo());
  }, [logo]);

  const uploadAWS = async (file, header) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await jobMediaService.uploadAWS(header, formData);
    if (res.success && res.response?.success) {
      await uploadMedias(res.response);
    } else {
      toast.error(res.response.message);
      setLoading(false);
      if (onUploadFailure) {
        onUploadFailure();
      }
    }
  };

  const uploadMedias = async data => {
    const resp = await jobMediaService.addMedia({
      ...data,
      refer_type: OrgReferType.logo
    });
    if (resp.success) {
      onUploadDone(resp.response.url);

      // Xóa logo cũ.
    } else {
      toast.error(resp.error.message);
      if (onUploadFailure) {
        onUploadFailure();
      }
    }
    setLoading(false);
  };

  const sendMediasRequest = async (originFile, resizedFile) => {
    setLoading(true);

    const typeRequest = getTypeUpload(originFile.type);
    const resp = await jobMediaService.mediasRequest({ exts: [typeRequest] });
    if (resp.success) {
      const header = resp.response?.items?.[0] || [];
      uploadAWS(resizedFile, header);
    } else {
      if (onUploadFailure) {
        onUploadFailure();
      }
      setLoading(false);
    }
  };

  const getTypeUpload = type => {
    const splitted = type.split('/');
    return splitted[splitted.length - 1];
  };

  return (
    <UploadWrapper className={className} isDisabled={disabled}>
      {file || loading ? (
        <UploadResult>
          {loading ? (
            <LinearProgress />
          ) : (
            <>
              <img alt="logo" src={file.url} />
              {!disabled && (
                <IconButton
                  className="close-button"
                  onClick={() => onRemove(file)}
                >
                  <CloseIcon />
                </IconButton>
              )}
            </>
          )}
        </UploadResult>
      ) : (
        <Uploader {...getRootProps()} isDisabled={disabled}>
          <input {...getInputProps()} />
          <CloudUploadIcon />
          <span className="title">Tải ảnh</span>
        </Uploader>
      )}
    </UploadWrapper>
  );
};
