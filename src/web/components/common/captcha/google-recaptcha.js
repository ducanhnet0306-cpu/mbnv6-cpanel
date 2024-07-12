import { forwardRef, useEffect, useImperativeHandle } from 'react';
import PropTypes from 'prop-types';

const ReCaptcha = (props, ref) => {
  const siteKey = process.env.GOOGLE_RECAPTCHA_SITE_KEY;

  const injectScript = () => {
    if (window && document) {
      const scriptId = '___reCapthchaScript';
      const isScriptExist = document.getElementById(scriptId);
      if (isScriptExist) return;
      const script = document.createElement('script');
      script.async = true;
      script.defer = true;
      script.id = scriptId;
      script.onerror = error => {
        throw error;
      };
      script.src = `https://www.google.com/recaptcha/api.js?render=explicit`;
      script.type = 'text/javascript';
      document.head.appendChild(script);
    }
  };

  const execute = async () => {
    if (window && window.grecaptcha) {
      window.grecaptcha.reset();
      return await window.grecaptcha.execute();
    }
  };

  useImperativeHandle(ref, () => ({ execute }));

  useEffect(() => {
    if (props.triggerCaptcha) {
      execute();
      props.setTriggerCaptcha(false);
    }
  }, [props.triggerCaptcha]);

  useEffect(() => {
    injectScript();
    // if (ref) ref.current.execute = execute;

    var waitForReady = setInterval(() => {
      if (window && window.grecaptcha && window.grecaptcha.render) {
        clearInterval(waitForReady);

        const container = document.getElementById('___reCapthchaContainer');
        if (container && container.childNodes.length == 0) {
          window.grecaptcha.render('___reCapthchaContainer', {
            sitekey: siteKey,
            callback: props.onResolved
          });
        }
        if (props.executeOnLoad) {
          window.grecaptcha.ready(function () {
            if (container && container.childNodes.length > 0) {
              window.grecaptcha.execute();
            }
          });
        }
      }
    }, 300);
  }, []);

  return (
    <div
      id="___reCapthchaContainer"
      style={{ display: 'none' }}
      data-sitekey={siteKey}
      data-size="invisible"
    ></div>
  );
};

export default forwardRef(ReCaptcha);

ReCaptcha.propTypes = {
  onResolved: PropTypes.func,
  executeOnLoad: PropTypes.bool
};

ReCaptcha.defaultProps = {
  onResolved: () => void 0,
  executeOnLoad: false
};
