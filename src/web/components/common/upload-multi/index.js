import React, { forwardRef, useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';

const UploadMulti = forwardRef((props, ref) => {
  {
    const { maxFiles, files, setFiles, acceptFile, size } = props;
    // Sử dụng state key để bắt buộc re-render lại component để chạy onDrop
    // https://github.com/Shopify/polaris/issues/425
    const [key, setKey] = useState(0);

    const maxSize = size * 1024 * 1024;

    useEffect(() => {
      checkUploadFiles();
    }, [files]);

    const checkUploadFiles = async () => {
      // let exts = [];
      // const notUploadIndex = [];
      // const notUploadFiles = [];
      // // Xử lý lấy chỉ lấy index của những file chưa upload
      // // Sử dụng index này để chạy api mediasRequest
      // files.forEach((f, index) => {
      //   if (f.status === Constant.upload.image.status.waiting) {
      //     notUploadIndex.push(index);
      //     notUploadFiles.push(f);
      //   }
      // });
      // if (notUploadFiles.length > 0) {
      //   notUploadFiles.forEach(file => {
      //     const ext = file.title.split('.').pop();
      //     exts.push(ext);
      //   });
      //   const respMedias = await uploadService.mediasRequest({ exts: exts });
      //   if (respMedias.success) {
      //     notUploadFiles.forEach(async (value, index) => {
      //       await uploadAWS(
      //         value.file,
      //         index,
      //         files,
      //         respMedias.data.items,
      //         notUploadIndex
      //       );
      //     });
      //   } else {
      //     toast.error('Lỗi upload file');
      //   }
      // }
    };

    const onDrop = useCallback((acceptedFile, rejectedFiles) => {
      // if (files.length + acceptedFile.length > maxFiles) {
      //   setError(item.name, {
      //     message: `Vượt quá số lượng yêu cầu, chỉ được tối đa ${maxFiles}  file, vui lòng thử lại`
      //   });
      //   handleButtonSubmit(false);
      //   return;
      // }
      // // Xử lý từng file một cách tuần tự
      // for (const file of acceptedFile) {
      //   setFiles(prev => {
      //     return [
      //       ...prev,
      //       {
      //         file: file,
      //         url: '',
      //         status: Constant.upload.image.status.waiting,
      //         title: file.name
      //       }
      //     ];
      //   });
      //   setKey(prev => prev + 1);
      //   setError(item.name, '');
      // }
      // // Xử lý rejected files
      // if (rejectedFiles.length > 0 && rejectedFiles[0]?.errors[0]?.code) {
      //   switch (rejectedFiles[0].errors[0].code) {
      //     case 'file-too-large': {
      //       setError(item.name, {
      //         message: `${rejectedFiles.name} - Vượt quá dung lượng tối đa cho phép ${size}mb, vui lòng thử lại`
      //       });
      //       handleButtonSubmit(false);
      //     }
      //     case 'file-invalid-type': {
      //       setError(item.name, {
      //         message: `${rejectedFiles.name} - Vui lòng tải lên giấy tờ thuộc định dạng pdf, jpeg, png`
      //       });
      //       handleButtonSubmit(false);
      //     }
      //     case 'too-many-files': {
      //       setError(item.name, {
      //         message: `Vượt quá số lượng yêu cầu, chỉ được tối đa ${maxFiles}  file, vui lòng thử lại`
      //       });
      //       handleButtonSubmit(false);
      //     }
      //   }
      // }
    });

    const { getRootProps, getInputProps } = useDropzone({
      onDrop,
      accept: acceptFile,
      maxFiles: maxFiles,
      maxSize: maxSize,
      noDrag: true,
      multiple: maxFiles > 1
    });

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
        updateFileStatus(originIndex, Constant.upload.image.status.start);
        const formData = new FormData();
        formData.append('file', fileImage);

        const resp = await uploadService.uploadOrgs(
          mediasItems[index],
          formData
        );
        if (resp.success && resp.data.success) {
          uploadMedias(resp.data, originIndex, filesUpdate);
        } else {
          updateFileStatus(originIndex, Constant.upload.image.status.error);
          setError(
            item.name,
            `File ${filesUpdate[originIndex].title} upload không thành công!`
          );
        }
      }
    };

    const uploadMedias = async (data, index, filesUpdate) => {
      // const resp = await uploadService.postMediaOrgs({
      //   ...data,
      //   refer_type: Constant.refer_type.attachments,
      //   org_id: orgData.org?.org_id,
      //   title: filesUpdate[index].title,
      //   recruiter_id: self.id
      // });
      // if (resp.success) {
      //   filesUpdate[index] = {
      //     ...filesUpdate[index],
      //     id: resp.data.id,
      //     url: resp.data.url,
      //     status: Constant.upload.image.status.success
      //   };
      //   setFiles([...filesUpdate]);
      // } else {
      //   updateFileStatus(index, Constant.upload.image.status.error);
      //   toast.error('Lỗi upload file');
      // }
    };

    const updateFileStatus = (index, status) => {
      let fileTemp = [...files];
      if (fileTemp[index]) {
        fileTemp[index].status = status;
        const removeFileError = fileTemp.filter(
          file => file.status !== Constant.upload.image.status.error
        );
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

UploadMulti.defaultProps = {
  files: [],
  setFiles: () => void 0,
  acceptFile: {}
};

export default UploadMulti;
