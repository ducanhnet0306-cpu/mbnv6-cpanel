import React, { forwardRef, useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import { jobMediaService, mediasServices } from 'services';
import { OrgReferType, UPLOAD_IMAGE_STATUS } from 'utils';

const UploadMulti = forwardRef((props, ref) => {
  {
    const { maxFiles, files, setFiles, acceptFile, size } = props;
    // Sử dụng state key để bắt buộc re-render lại component để chạy onDrop
    // https://github.com/Shopify/polaris/issues/425
    const [key, setKey] = useState(0);

    const maxSize = size * 1024 * 1024;

    const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
      if (files.length + acceptedFiles.length > maxFiles) {
        toast.error(
          `Vượt quá số lượng yêu cầu, chỉ được tối đa ${maxFiles}  file, vui lòng thử lại`
        );
        return;
      }
      // Xử lý từng file một cách tuần tự
      for (const file of acceptedFiles) {
        setFiles(prev => {
          return [
            ...prev,
            {
              file: file,
              url: '',
              status: 0,
              title: file.name
            }
          ];
        });
        setKey(prev => prev + 1);
      }
      // Xử lý rejected files
      if (rejectedFiles.length > 0 && rejectedFiles[0]?.errors[0]?.code) {
        switch (rejectedFiles[0].errors[0].code) {
          case 'file-too-large': {
            toast.error(
              `${rejectedFiles.name} - Vượt quá dung lượng tối đa cho phép ${size}mb, vui lòng thử lại`
            );
          }
          case 'file-invalid-type': {
            toast.error(
              `${rejectedFiles.name} - Vui lòng tải lên giấy tờ thuộc định dạng pdf, jpeg, png, docs`
            );
          }
          case 'too-many-files': {
            toast.error(
              `Vượt quá số lượng yêu cầu, chỉ được tối đa ${maxFiles}  file, vui lòng thử lại`
            );
          }
        }
      }
    });

    const { getRootProps, getInputProps } = useDropzone({
      onDrop,
      accept: acceptFile,
      maxFiles: maxFiles,
      maxSize: maxSize,
      noDrag: true,
      multiple: maxFiles > 1
    });

    useEffect(() => {
      checkUploadFiles();
    }, [files]);

    const checkUploadFiles = async () => {
      let exts = [];
      const notUploadIndex = [];
      const notUploadFiles = [];
      // Xử lý lấy chỉ lấy index của những file chưa upload
      // Sử dụng index này để chạy api mediasRequest
      files.forEach((f, index) => {
        if (f.status === UPLOAD_IMAGE_STATUS.WAITING) {
          notUploadIndex.push(index);
          notUploadFiles.push(f);
        }
      });
      if (notUploadFiles.length > 0) {
        notUploadFiles.forEach(file => {
          const ext = file.title.split('.').pop();
          exts.push(ext);
        });
        const respMedias = await jobMediaService.mediasRequest({ exts: exts });
        console.log('respMedias: ', respMedias);
        if (respMedias.success) {
          notUploadFiles.forEach(async (value, index) => {
            await uploadAWS(
              value.file,
              index,
              files,
              respMedias.response.items,
              notUploadIndex
            );
          });
        } else {
          toast.error('Lỗi upload file');
        }
      }
    };

    const uploadAWS = async (
      fileImage,
      index,
      filesUpdate,
      mediasItems,
      notUploadIndex
    ) => {
      // Index thực của tất cả file
      const originIndex = notUploadIndex[index];

      if (fileImage) {
        updateFileStatus(originIndex, UPLOAD_IMAGE_STATUS.START);
        const formData = new FormData();
        formData.append('file', fileImage);

        const resp = await jobMediaService.uploadAWS(
          mediasItems[index],
          formData
        );
        if (resp.success && resp.response.success) {
          uploadMedias(resp.response, originIndex, filesUpdate);
        } else {
          updateFileStatus(originIndex, UPLOAD_IMAGE_STATUS.ERROR);
          toast.error(
            `File ${filesUpdate[originIndex].title} upload không thành công!`
          );
        }
      }
    };

    const uploadMedias = async (data, index, filesUpdate) => {
      const resp = await mediasServices.postMedias({
        ...data,
        refer_type: OrgReferType.attachments,
        refer_type_id: 1,
        media_type: 1
      });
      if (resp.success) {
        filesUpdate[index] = {
          ...filesUpdate[index],
          id: resp.response.id,
          url: resp.response.url,
          status: UPLOAD_IMAGE_STATUS.SUCCESS
        };
        setFiles([...filesUpdate]);
      } else {
        updateFileStatus(index, UPLOAD_IMAGE_STATUS.ERROR);
        toast.error('Lỗi upload file');
      }
    };

    const updateFileStatus = (index, status) => {
      let fileTemp = [...files];
      if (fileTemp[index]) {
        fileTemp[index].status = status;
        const removeFileError = fileTemp.filter(file => file.status !== 3);
        setFiles(removeFileError);
      }
    };
    return (
      <div {...getRootProps()} key={key}>
        <input {...getInputProps()} ref={ref} />
      </div>
    );
  }
});

UploadMulti.displayName = 'UploadMulti';

UploadMulti.defaultProps = {
  files: [],
  setFiles: () => void 0,
  acceptFile: {}
};

export default UploadMulti;
