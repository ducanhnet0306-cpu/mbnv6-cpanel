import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { UPLOAD_IMAGE_STATUS } from 'utils';
import {
  ButtonRemove,
  IconError,
  ImageUploadBlock,
  ProgressBarWrapper,
  ProgressBar,
  ButtonEdit,
  ButtonDownload
} from './style';

const ImageUploadResult = props => {
  const {
    data,
    removeImage,
    editImage,
    downloadImage,
    index,
    id,
    moveListItem,
    rotate
  } = props;
  const status = data.id ? UPLOAD_IMAGE_STATUS.SUCCESS : data.status;
  const ref = useRef(null);
  const [{ handlerId }, drop] = useDrop({
    accept: 'item',
    item: { index },
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId()
      };
    },
    hover(item, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) {
        return;
      }
      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }
      moveListItem(dragIndex, hoverIndex);
      item.index = hoverIndex;
    }
  });

  const [{ isDragging }, drag] = useDrag({
    type: 'item',
    item: () => ({ id, index }),
    collect: monitor => ({ isDragging: monitor.isDragging() })
  });
  const opacity = isDragging ? 0.6 : 1;
  drag(drop(ref));

  const imgUrl = data.thumb_url || data.url;

  const isLoading = () =>
    status === UPLOAD_IMAGE_STATUS.WAITING ||
    status === UPLOAD_IMAGE_STATUS.START;

  const renderResult = () => {
    if (status === UPLOAD_IMAGE_STATUS.ERROR) {
      return (
        <>
          <IconError />
          <p>Lỗi tải ảnh</p>
        </>
      );
    } else if (isLoading()) {
      return (
        <ProgressBarWrapper>
          <ProgressBar />
        </ProgressBarWrapper>
      );
    } else {
      return (
        <>
          {rotate === true ? <ButtonEdit onClick={editImage} /> : ''}
          <img src={imgUrl} />
        </>
      );
    }
  };

  return (
    <ImageUploadBlock
      ref={ref}
      status={status}
      style={{ opacity }}
      data-handler-id={handlerId}
    >
      <ButtonRemove onClick={removeImage} />
      {renderResult()}
      <ButtonDownload onClick={downloadImage} />
    </ImageUploadBlock>
  );
};

export default ImageUploadResult;
