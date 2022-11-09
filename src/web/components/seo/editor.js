import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  Button,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Stack
} from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { styled } from '@mui/material/styles';
import { Editor } from '@tinymce/tinymce-react';
import PropTypes from 'prop-types';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { mediaAction } from 'redux/actions';
import { hardcodeReferType } from 'services';
import { MediaTypeConsts } from 'utils';

const Input = styled('input')({
  display: 'none'
});

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2)
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1)
  }
}));

const BootstrapDialogTitle = props => {
  const { children, onClose, ...other } = props;

  return (
    <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
      {children}
      {onClose ? (
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
    </DialogTitle>
  );
};

BootstrapDialogTitle.propTypes = {
  children: PropTypes.node,
  onClose: PropTypes.func.isRequired
};

const EditorWrapper = props => {
  const { refer_type_id, refer_id, onUpdateMedia, disabled } = props;

  const editorRef = useRef(null);
  const [images, setImages] = useState([]);
  const dispatch = useDispatch();
  const [openDialog, setOpenDialog] = useState(false);
  const { uploadImage, medias, deleteImage, isAddFinish } = useSelector(
    state => state.media
  );

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleDialogOpen = () => {
    setOpenDialog(true);
    dispatch(
      mediaAction.getMediasByReferTypeIdAndReferId.request({
        refer_type_id,
        refer_id
      })
    );
  };

  useEffect(() => () => dispatch(mediaAction.clearUploadImage), []); // Skip upload

  useEffect(() => {
    if (refer_id > 0)
      dispatch(
        mediaAction.getMediasByReferTypeIdAndReferId.request({
          refer_type_id,
          refer_id
        })
      );
  }, [refer_id]);

  useEffect(() => {
    if (Array.isArray(medias)) {
      if (onUpdateMedia) {
        onUpdateMedia(medias);
      }
    } else {
      dispatch(
        mediaAction.getMediasByReferTypeIdAndReferId.request({
          refer_type_id,
          refer_id
        })
      );
    }
  }, [medias]);

  // step 2
  useEffect(() => {
    if (uploadImage) {
      const body = {
        mac: uploadImage.mac,
        path: uploadImage.path,
        refer_type_id,
        refer_id,
        media_type: MediaTypeConsts.MediaTypeImage,
        width: 0,
        height: 0,
        title: null,
        sort: 0
      };
      dispatch(mediaAction.addMedia.request(body));
    }
  }, [uploadImage]);

  // Handle error of deleteImage action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deleteImage;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deleteImage.loading]);

  // Handle success of deleteImage action
  useEffect(() => {
    const { result } = deleteImage;
    if (result) {
      const { message, id } = result;
      toast.success(message);
      dispatch(
        mediaAction.getMediasByReferTypeIdAndReferId.request({
          refer_type_id,
          refer_id
        })
      );
    }
  }, [deleteImage.result]);

  const formatImageThumb = path => {
    const { uri, thumb } = hardcodeReferType[refer_type_id];
    return process.env.CDN_URL.concat(`${uri}/${thumb}`).concat(path);
  };
  const formatImageOrigin = path => {
    const { uri } = hardcodeReferType[refer_type_id];
    return process.env.CDN_URL.concat(`${uri}/`).concat(path);
  };

  const setImageStyle = id => {
    if (images.find(x => x.id === id)) {
      return {
        border: 2,
        borderColor: 'blue',
        background: 'gray'
      };
    }

    return {
      border: 2,
      borderColor: 'white'
    };
  };

  const insertImage = () => {
    var editor = tinymce.activeEditor;
    images.forEach(img => {
      editor.insertContent(`<img src="${formatImageOrigin(img.url)}">`);
    });
    setOpenDialog(false);
    setImages([]);
  };

  const removeImage = img => {
    let text = 'Bạn có chắc sẽ xóa ảnh này chứ?';
    if (!confirm(text)) {
      return;
    }
    dispatch(mediaAction.deleteImage.request({ id: img.id }));
    if (images.some(x => x.id === img.id)) {
      setImages(images.filter(x => x.id !== img.id));
    }
  };

  const handleUpload = event => {
    const files = event.target.files;
    Array.prototype.forEach.call(files, async file => {
      dispatch(
        mediaAction.uploadImage.request({
          file,
          refer_type_id
        })
      );
    });
  };

  const TinyMCEConfig = useMemo(
    () => ({
      height: 500,
      plugins: [
        'advlist',
        'autolink',
        'lists',
        'link',
        'image',
        'charmap',
        'preview',
        'anchor',
        'searchreplace',
        'visualblocks',
        'code',
        'fullscreen',
        'insertdatetime',
        'media',
        'table',
        'code',
        'help',
        'wordcount'
      ],
      toolbar:
        'undo redo | formatselect |bold italic backcolor | alignleft aligncenter ' +
        'alignright alignjustify | bullist numlist outdent indent | ' +
        'removeformat | code | muabanImgLibrary | link | forecolor',
      image_title: true,
      automatic_uploads: true,
      file_picker_types: 'image',
      setup: editor => {
        {
          refer_id > 0 &&
            editor.ui.registry.addButton('muabanImgLibrary', {
              text: 'Thư viện hình ảnh',
              tooltip: 'Thư viện hình ảnh',
              onAction: handleDialogOpen
            });
        }
      }
    }),
    [refer_id]
  );

  const hasImage = Array.isArray(medias) && medias.length > 0;

  // TinyMCE core
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.navigator !== 'undefined'
    ) {
      require('tinymce/tinymce');
    }
  });

  return (
    <Fragment>
      {refer_id > 0 && (
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="flex-start"
          spacing={2}
        >
          <label htmlFor="seo_image_content">
            <Input
              accept="image/*"
              id="seo_image_content"
              multiple
              type="file"
              onClick={e => (e.target.value = null)}
              onChange={handleUpload}
              disabled={disabled}
            />

            <Button variant="contained" component="span" disabled={disabled}>
              Thêm hình
            </Button>
          </label>
          <Button
            variant="contained"
            component="span"
            onClick={handleDialogOpen}
            disabled={disabled}
          >
            Xem hình
          </Button>
        </Stack>
      )}

      <Stack direction="column">
        <Editor
          id="text_editor"
          onInit={(evt, editor) => (editorRef.current = editor)}
          initialValue={props.footer}
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          init={TinyMCEConfig}
          disabled={disabled}
        />
      </Stack>

      <BootstrapDialog
        onClose={handleDialogClose}
        open={openDialog}
        fullWidth
        maxWidth="lg"
      >
        <BootstrapDialogTitle onClose={handleDialogClose}>
          Thư viện hình ảnh
        </BootstrapDialogTitle>
        <DialogContent dividers sx={{ overflow4: 'hidden' }}>
          {!hasImage && 'Không có hình ảnh'}
          <ImageList cols={3}>
            {Array.isArray(medias) &&
              medias.map(item => (
                <ImageListItem key={item.id} sx={{ ...setImageStyle(item.id) }}>
                  <img
                    src={formatImageThumb(item.url)}
                    loading="lazy"
                    onClick={e => {
                      // Toggle item logic
                      if (images.some(x => x.id === item.id)) {
                        setImages(images.filter(x => x.id !== item.id));
                      } else {
                        setImages(images.concat([item]));
                      }
                    }}
                  />
                  <ImageListItemBarCenter
                    actionIcon={
                      <IconButton
                        color="error"
                        onClick={() => removeImage(item)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    }
                  />
                </ImageListItem>
              ))}
          </ImageList>
        </DialogContent>
        {hasImage && (
          <DialogActions>
            <Button autoFocus onClick={insertImage}>
              Chèn ảnh
            </Button>
          </DialogActions>
        )}
      </BootstrapDialog>
    </Fragment>
  );
};

const ImageListItemBarCenter = styled(ImageListItemBar)(theme => ({
  '.MuiImageListItemBar-titleWrap': { flex: '0 1 43%' }
}));

EditorWrapper.propTypes = {
  refer_type_id: PropTypes.number,
  refer_id: PropTypes.number,
  onUpdateMedia: PropTypes.func,
  footer: PropTypes.string
};

export default EditorWrapper;
