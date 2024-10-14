import ExistedOrg from './existed-org';
import NewInfo from './new-info';
import PropTypes from 'prop-types';
import ReSubmit from './re-submit';

const EditOrgInfo = props => {
  const { data = {} } = props;

  const isNewOrg =
    (!data.org_approved || Object.keys(data.org_approved).length === 0) &&
    (!data.old_org || Object.keys(data.old_org) === 0);
  if (isNewOrg) {
    return <NewInfo {...props} />;
  }

  const isChangeExistedOrg = data.org_approved && data.org_approved.id > 0;
  if (isChangeExistedOrg) {
    return <ExistedOrg {...props} />;
  }

  const isReSubmit = data.org && data.old_org;
  if (isReSubmit) {
    return <ReSubmit {...props} />;
  }

  return null;
};

EditOrgInfo.propsTypes = {
  data: PropTypes.object,
  onSubmit: PropTypes.func,
  rejectErrors: PropTypes.array
};

EditOrgInfo.defaultProps = {
  data: {},
  onSubmit: () => void 0,
  rejectErrors: []
};

export default EditOrgInfo;
