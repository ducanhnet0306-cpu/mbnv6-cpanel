import V2Dialog from 'components/v2/common/dialog';
import React, { memo } from 'react';
import {
  ImageWrapper,
  ItemContent,
  SubTitle,
  Title,
  Wrapper,
  WrapperAvatar
} from './style';
import { useGetCityName, useIsMobile } from 'hooks';
import { useSelector } from 'react-redux';
import { formatDateTime } from 'utils';

const ModalInfo = memo(({ modalInfo, setModalInfo, data }) => {
  console.log('data >>>', data);

  const {
    locations,
    avatar,
    full_name,
    phone,
    email,
    gender,
    job_types,
    education,
    contract_type,
    salary,
    benefit_ids,
    experience,
    skills,
    has_experience,
    experiences
  } = data;

  const isMobile = useIsMobile();
  const {
    citiesConfig: { citiesConfigs: cities }
  } = useSelector(state => state.city);

  const { configErrors: configs } = useSelector(state => state.jobseekerReview);

  // const getLocations = () => {
  //   let locationList = [];
  //   if (locations.length > 0) {
  //     locations.map(location => {
  //       locationList.push({ name: cities[location].name });
  //     });
  //   }

  //   return locationList;
  // };

  console.log('configCommon ', configs);

  // const getConfigValues = (field, ids) => {
  // let listValue= []
  //   const items = jobConfig[field];
  //   ids

  //   const names= items.find(i => i.id === )

  // };

  const getConfigValue = (field, id) => {
    const items = jobConfig[field];
    const name = items.find(i => i.id === id)?.name;
    return name ?? '';
  };

  const AvatarContent = () => {
    return (
      <WrapperAvatar>
        <ImageWrapper isMobile={isMobile}>
          {avatar ? (
            <img className="image-content" src={avatar} />
          ) : (
            <img className="image-content" src="/images/default_avatar.png" />
          )}
        </ImageWrapper>
        <div className="left-info">
          <Title>{full_name}</Title>
        </div>
      </WrapperAvatar>
    );
  };

  const contentDialog = () => {
    // const locationList = getLocations();
    return (
      <Wrapper>
        <AvatarContent />
        <div className="item-content">
          {(phone || email) && <Title>Liên hệ với tôi qua</Title>}
          {phone && (
            <ItemContent>
              <div className="content-label">Số điện thoại</div>
              <div className="content-value">{phone}</div>
            </ItemContent>
          )}
          {email && (
            <ItemContent>
              <div className="content-label">Email</div>
              <div className="content-value">{email}</div>
            </ItemContent>
          )}
        </div>

        <div className="item-content">
          {(job_types.length > 0 || locations.length > 0 || education) && (
            <Title>Thông tin cá nhân của tôi</Title>
          )}
          {gender && (
            <ItemContent>
              <div className="content-label">Giới tính</div>
              <div className="content-value">
                {getConfigValue('gender', gender)}
              </div>
            </ItemContent>
          )}
          {education && (
            <ItemContent>
              <div className="content-label">Trình độ học vấn</div>
              <div className="content-value">
                {getConfigValue('education', education)}
              </div>
            </ItemContent>
          )}
          {locations.length > 0 && (
            <ItemContent>
              <div className="content-label">Khu vực muốn làm việc</div>
              {/* <div className="content-tag">
                {locationList.map((item, index) => (
                  <div className="tag" key={index}>
                    {locations[0].name}
                  </div>
                ))}
              </div> */}
            </ItemContent>
          )}
          {job_types.length > 0 && (
            <ItemContent>
              <div className="content-label">Ngành nghề ứng tuyển</div>
              <div className="content-value">{job_types[0]}</div>
            </ItemContent>
          )}
        </div>

        <div className="item-content">
          {(contract_type > 0 || salary) && (
            <Title>Mong muốn về công việc của tôi</Title>
          )}
          {contract_type > 0 && (
            <ItemContent>
              <div className="content-label">Loại hình công việc</div>
              <div className="content-value">{contract_type}</div>
            </ItemContent>
          )}
          {salary && (
            <ItemContent>
              <div className="content-label">Mức lương mong muốn</div>
              <div className="content-value">{salary}</div>
            </ItemContent>
          )}
          {benefit_ids.length > 0 && (
            <ItemContent>
              <div className="content-label">Quyền lợi mong muốn</div>
              <div className="content-value">{benefit_ids[0]}</div>
            </ItemContent>
          )}
        </div>

        <div className="item-content">
          {(experience || skills || has_experience) && (
            <Title>Kinh nghiệm làm việc của tôi</Title>
          )}
          {experience && (
            <ItemContent>
              <div className="content-label">Số năm kinh nghiệm</div>
              <div className="content-value">{experience}</div>
            </ItemContent>
          )}
          {skills && (
            <ItemContent>
              <div className="content-label">Mô tả năng lực</div>
              <div className="content-value">{skills}</div>
            </ItemContent>
          )}
          {has_experience && (
            <>
              {experiences.map((item, index) => {
                const {
                  company_name,
                  start_date,
                  end_date,
                  position,
                  description
                } = item;
                return (
                  <>
                    <SubTitle>
                      {index + 1}.{company_name}
                    </SubTitle>
                    <ItemContent>
                      <div className="content-label">Thời gian làm việc</div>
                      <div className="content-value">
                        {formatDateTime(start_date, 'MM/yyyy')} -
                        {formatDateTime(end_date, 'MM/yyyy')}
                      </div>
                    </ItemContent>

                    <ItemContent>
                      <div className="content-label">Chức vụ</div>
                      <div className="content-value">{position}</div>
                    </ItemContent>
                    <ItemContent>
                      <div className="content-label">Công việc phụ trách</div>
                      <div className="content-value">{description}</div>
                    </ItemContent>
                  </>
                );
              })}
            </>
          )}
        </div>
      </Wrapper>
    );
  };

  return (
    <V2Dialog
      open={modalInfo}
      setModal={setModalInfo}
      title="Hồ sơ ứng viên"
      typeScroll="paper"
      renderContent={contentDialog()}
    />
  );
});

export default ModalInfo;
