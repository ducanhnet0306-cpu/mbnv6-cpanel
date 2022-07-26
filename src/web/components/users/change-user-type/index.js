import { BackdropLoading } from 'components/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import { ToUserTypeInfo } from './to-user-type-info';
import { UserTypeList } from './user-type-list';

const ChangeUserType = ({ user, open, onClose }) => {
  const dispatch = useDispatch();

  const { getChangeUserType, changeUserType } = useSelector(
    state => state.user
  );

  const [toUserTypeId, setToUserTypeId] = useState(0);
  const [showToUserTypeInfo, setShowToUserTypeInfo] = useState(false);

  // Thông báo lấy thông tin chuyển đổi gói.
  useEffect(() => {
    const { type, content } = getChangeUserType.message;
    if (content) {
      toast(content, { type });
    }

    if (getChangeUserType.resp) {
      setShowToUserTypeInfo(true);
    }
  }, [getChangeUserType]);

  useEffect(() => {
    const { type, content } = changeUserType.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      setShowToUserTypeInfo(false);
      onClose(true);
    }
  }, [changeUserType]);

  const onSelectUserType = toUserTypeId => {
    if (toUserTypeId > 0) {
      setToUserTypeId(toUserTypeId);
      dispatch(
        userAction.getChangeUserType.request({
          user_id: user.id,
          to_user_type_id: toUserTypeId
        })
      );
    }
  };

  const onConfirmChangeUserType = () => {
    // Gọi api chuyển đổi gói thành viên.
    dispatch(
      userAction.changeUserType.request({
        user_id: user.id,
        to_user_type_id: toUserTypeId
      })
    );
  };

  return (
    <>
      <BackdropLoading loading={changeUserType.loading} />

      {/* Dialog thông tin và chọn gói thành viên mới. */}
      <UserTypeList
        user={user}
        open={open}
        onClose={() => onClose(false)}
        onSelect={onSelectUserType}
      />

      {/* Dialog thông tin gói dự định chuyển đến. */}
      <ToUserTypeInfo
        open={open && showToUserTypeInfo}
        onClose={() => setShowToUserTypeInfo(false)}
        data={getChangeUserType.resp}
        onConfirm={onConfirmChangeUserType}
      />
    </>
  );
};

export { ChangeUserType };
