/* CLONE EDITOR - TAM NGHIEM */

import { Editor } from '@tinymce/tinymce-react';
import { styled } from '@mui/material/styles';
import { Fragment, useEffect, useRef, useState } from 'react';
import {
  Button,
  Stack,
  IconButton,
  ImageList,
  ImageListItem
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { mediaAction } from 'redux/actions';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import PropTypes from 'prop-types';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

// icons
import CloseIcon from '@mui/icons-material/Close';
import { hardcodeReferType } from 'services';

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
  const { refer_type_id, refer_id, onUpdateMedia } = props;

  const editorRef = useRef(null);
  const [images, setImages] = useState([]);
  const dispatch = useDispatch();
  const [openDialog, setOpenDialog] = useState(false);
  const { uploadImage, medias } = useSelector(state => state.media);

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleDialogOpen = () => {
    dispatch(
      mediaAction.getMediasByReferTypeIdAndReferId.request({
        refer_type_id,
        refer_id
      })
    );
    setOpenDialog(true);
  };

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
    if (medias.length > 0) {
      if (onUpdateMedia) {
        onUpdateMedia(medias);
      }
    }
  }, [medias]);

  useEffect(() => () => dispatch(mediaAction.clearUploadImage), []); // Skip upload
  // step 2
  useEffect(() => {
    if (uploadImage) {
      const body = {
        mac: uploadImage.mac,
        path: uploadImage.path,
        refer_type_id,
        refer_id,
        media_type: 1,
        width: 0,
        height: 0,
        title: null,
        sort: 0
      };
      dispatch(mediaAction.addMedia.request(body));
    }
  }, [uploadImage]);

  const formatImage = path => {
    const { uri, thumb } = hardcodeReferType[refer_type_id];
    return process.env.CDN_URL.concat(`${uri}/${thumb}`).concat(path);
  };

  const setImageStyle = path => {
    const imageUrl = formatImage(path);
    if (images.find(x => x === imageUrl)) {
      return {
        border: 2,
        borderColor: 'blue'
      };
    }

    return null;
  };

  const insertImage = () => {
    var editor = tinymce.activeEditor;
    images.forEach(img => {
      editor.insertContent(`<img src="${img}">`);
      setOpenDialog(false);
      setImages([]);
    });
  };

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
              onChange={event => {
                const files = event.target.files;
                Array.prototype.forEach.call(files, async file => {
                  dispatch(
                    mediaAction.uploadImage.request({
                      file,
                      refer_type_id
                    })
                  );
                });
              }}
            />

            <Button variant="contained" component="span">
              Thêm hình
            </Button>
          </label>
          <Button
            variant="contained"
            component="span"
            onClick={handleDialogOpen}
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
          init={{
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
          }}
        />
      </Stack>

      <BootstrapDialog onClose={handleDialogClose} open={openDialog}>
        <BootstrapDialogTitle onClose={handleDialogClose}>
          Thư viện hình ảnh
        </BootstrapDialogTitle>
        <DialogContent dividers sx={{ overflow4: 'hidden' }}>
          <ImageList
            sx={{ width: '100%', height: 600 }}
            cols={3}
            rowHeight={164}
          >
            {Array.isArray(medias) &&
              medias.map(item => (
                <ImageListItem
                  key={item.id}
                  sx={{ ...setImageStyle(item.url) }}
                >
                  <img
                    src={`${formatImage(item.url)}`}
                    srcSet={`${formatImage(item.url)}`}
                    alt={item.title}
                    loading="lazy"
                    onClick={event => {
                      const imageUrl = event.target.src;
                      // tìm xem trong images state đã có chưa
                      const hasExit = images.find(x => x === imageUrl);

                      // 1. Có rồi thì remove nó đi
                      if (hasExit) {
                        setImages(state => state.filter(x => x !== imageUrl));
                      } else {
                        // 2. chưa có thì add mới
                        setImages(state => [...state, imageUrl]);
                      }
                    }}
                  />
                </ImageListItem>
              ))}
          </ImageList>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={insertImage}>
            Save changes
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </Fragment>
  );
};
export default EditorWrapper;
