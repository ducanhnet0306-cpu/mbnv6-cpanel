import V2Dialog from 'components/v2/common/dialog';
import React, { memo } from 'react';
import {
  ImageWrapper,
  ItemContent,
  ProgressBarWrapper,
  SatisfiedDes,
  SubTitle,
  Title,
  Wrapper,
  WrapperAvatar,
  WrapperSatisfied
} from './style';
import { useIsMobile } from 'hooks';
import { useSelector } from 'react-redux';
import { formatDateTime, formatNumber } from 'utils';
import { V2IconButton } from 'components/v2/common';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const ModalInfo = memo(({ modalInfo, setModalInfo, data }) => {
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
    experiences,
    missing_fields,
    is_satisfied,
    complete_percentage,
    is_ready,
    age
  } = data;

  const isMobile = useIsMobile();
  const {
    citiesConfig: { citiesConfigs: cities }
  } = useSelector(state => state.city);

  const { configErrors: configs } = useSelector(state => state.jobseekerReview);

  const getLocations = () => {
    let listValue = [];
    if (locations?.length > 0) {
      locations?.map(i => {
        const item = cities[i].name;
        if (item) {
          listValue.push(item);
        }
      });
    }
    return listValue;
  };

  const getConfigValues = (field, ids) => {
    let listValue = [];
    const items = configs[field];
    if (ids?.length > 0 && items) {
      ids?.map(id => {
        const item = items.find(i => i.id === id).name;
        if (item) {
          listValue.push(item);
        }
      });
    }
    return listValue;
  };

  const getConfigValue = (field, id) => {
    const items = configs[field];
    if (items) {
      const name = items.find(i => i.id === id)?.name;
      return name;
    }
    return '';
  };

  const jobsType = getConfigValues('job_types', job_types);
  const benefitIds = getConfigValues('benefits', benefit_ids);
  const contractType = getConfigValue('job_contract_type', contract_type);
  const experienceName = getConfigValue('experience', experience);
  const locationsName = getLocations();

  const copyToClipboard = phone => {
    navigator.clipboard.writeText(phone);
  };

  const ProgressBar = ({ percentage = 0 }) => (
    <ProgressBarWrapper
      percentage={percentage * 100}
      isatisfied={is_satisfied && 'isatisfied'}
    >
      <div className="actived"></div>
    </ProgressBarWrapper>
  );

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
        <div className={`left-info ${!is_satisfied ? 'full' : ''}`}>
          <Title>{full_name}</Title>

          <WrapperSatisfied isready={missing_fields > 0 ? '' : 'isready'}>
            <span className="icon" />
            <span className="title">Hồ sơ tốt {missing_fields > 0 && ':'}</span>
            {missing_fields > 0 && (
              <>
                <span>Cần {missing_fields} mục</span>
                <ProgressBar percentage={complete_percentage} />
              </>
            )}
          </WrapperSatisfied>

          <SatisfiedDes isatisfied={is_ready && 'isatisfied'}>
            <span className={is_ready ? 'icon-satisfied' : 'icon'} />
            {is_ready ? 'Sẵn sàng đi làm ngay' : 'Cần thời gian chuẩn bị'}
          </SatisfiedDes>
        </div>
      </WrapperAvatar>
    );
  };

  const contentDialog = () => {
    return (
      <Wrapper>
        <AvatarContent />
        {(phone || email) && (
          <div className="item-content">
            <Title>Liên hệ với tôi qua</Title>
            {phone && (
              <ItemContent>
                <div className="content-label verify">Số điện thoại</div>
                <div className="content-value">
                  <div className="phone">
                    {phone}
                    <V2IconButton
                      size="12"
                      onClick={() => copyToClipboard(phone)}
                      icon={<ContentCopyIcon />}
                    />
                  </div>
                </div>
              </ItemContent>
            )}
            {email && (
              <ItemContent>
                <div className="content-label">Email</div>
                <div className="content-value">{email}</div>
              </ItemContent>
            )}
          </div>
        )}

        {(job_types?.length > 0 ||
          locations?.length > 0 ||
          education ||
          age) && (
          <div className="item-content">
            <Title>Thông tin cá nhân của tôi</Title>
            {gender && (
              <ItemContent>
                <div className="content-label">Giới tính</div>
                <div className="content-value">
                  {getConfigValue('gender', gender)}
                </div>
              </ItemContent>
            )}
            {age && (
              <ItemContent>
                <div className="content-label">Độ tuổi</div>
                <div className="content-value">{age} tuổi</div>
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
            {locations?.length > 0 && (
              <ItemContent>
                <div className="content-label">Khu vực muốn làm việc</div>
                <div className="content-tag">
                  {locationsName.map((item, index) => (
                    <div className="tag" key={index}>
                      {item}
                    </div>
                  ))}
                </div>
              </ItemContent>
            )}
            {job_types?.length > 0 && (
              <ItemContent>
                <div className="content-label">Ngành nghề ứng tuyển</div>
                <div className="content-tag">
                  {jobsType?.map((item, index) => (
                    <div key={index} className="tag">
                      {item}
                    </div>
                  ))}
                </div>
              </ItemContent>
            )}
          </div>
        )}

        {(contract_type?.length > 0 || salary > 0) && (
          <div className="item-content">
            <Title>Mong muốn về công việc của tôi</Title>

            {contract_type.length > 0 && (
              <ItemContent>
                <div className="content-label">Loại hình công việc</div>
                <div className="content-value">{contractType}</div>
              </ItemContent>
            )}
            {salary > 0 && (
              <ItemContent>
                <div className="content-label">Mức lương mong muốn</div>
                <div className="content-value">{formatNumber(salary)}</div>
              </ItemContent>
            )}
            {benefit_ids?.length > 0 && (
              <ItemContent>
                <div className="content-label">Quyền lợi mong muốn</div>
                <div className="content-value">{benefitIds.join(',')}</div>
              </ItemContent>
            )}
          </div>
        )}

        {(experience || skills || has_experience) && (
          <div className="item-content">
            <Title>Kinh nghiệm làm việc của tôi</Title>

            {experience && (
              <ItemContent>
                <div className="content-label">Số năm kinh nghiệm</div>
                <div className="content-value">{experienceName}</div>
              </ItemContent>
            )}
            {skills && (
              <ItemContent>
                <div className="content-label">Mô tả năng lực</div>
                <div className="content-value">{skills}</div>
              </ItemContent>
            )}
            {has_experience && experiences?.length > 0 && (
              <>
                {experiences?.map((item, index) => {
                  const {
                    company_name,
                    start_date,
                    end_date,
                    position,
                    description
                  } = item;
                  return (
                    <>
                      {(company_name ||
                        start_date ||
                        end_date ||
                        position ||
                        description) && (
                        <>
                          <SubTitle>
                            {index + 1}.{company_name}
                          </SubTitle>
                          {(start_date || end_date) && (
                            <ItemContent>
                              <div className="content-label">
                                Thời gian làm việc
                              </div>
                              <div className="content-value">
                                {formatDateTime(start_date, 'MM/yyyy')} -
                                {formatDateTime(end_date, 'MM/yyyy')}
                              </div>
                            </ItemContent>
                          )}
                          {position && (
                            <ItemContent>
                              <div className="content-label">Chức vụ</div>
                              <div className="content-value">
                                {getConfigValue('jobseeker_position', position)}
                              </div>
                            </ItemContent>
                          )}
                          {description && (
                            <ItemContent>
                              <div className="content-label">
                                Công việc phụ trách chính
                              </div>
                              <div className="content-value">{description}</div>
                            </ItemContent>
                          )}
                        </>
                      )}
                    </>
                  );
                })}
              </>
            )}
          </div>
        )}
      </Wrapper>
    );
  };

  return (
    <V2Dialog
      open={modalInfo}
      setModal={setModalInfo}
      title="Hồ sơ ứng viên"
      typeScroll={'paper'}
      renderContent={contentDialog()}
    />
  );
});

export default ModalInfo;
