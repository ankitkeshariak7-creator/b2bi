import React from 'react';
import Shell from '@b2bi/shell';

const LoginContext = ({ mode, context, ...rest }) => {
  const pageUtil = Shell.PageUtil();
  const pageArgs = pageUtil.pageParams;
  const { setOrganizationContext, setDefaultRoute, setAppContext, setUserContext } = Shell.useApplicationInfo();
  const { user } = Shell.useAuth();
  const [searchParams] = Shell.RouterUtil().useSearchParams();

  const { page } = Shell.usePage(
    [],
    (function Page(pageArgs, pageUtil) {
      return {
        model: {
          user: {}
        },
        datasources: {
          getUserDetails: {
            dataloader: 'USER_SESSION.USER.DETAILS',
            inputModel: { userKey: user.userKey },
            outputModel: 'user',
            init: true,
            handleOutput: ['_handleUser']
          }
        },

        init: function () {
          let fromRoute = searchParams.get('fromRoute');
          fromRoute = fromRoute === '/' ? '' : fromRoute;
          pageUtil.navigate(fromRoute || window.sessionStorage.getItem('defaultRoute'), { replace: true });
          // pageUtil.navigate(window.sessionStorage.getItem('defaultRoute'));
        },
        _handleUser: function (userModel) {
          const userContext = { ...userModel, userName: userModel.firstName + ' ' + userModel.lastName, sessionTimeout: userModel.sessionTimeout };
          const organizationContext = {
            organizationKey: userModel.organizationKey,
            organizationName: userModel.organizationName
          };
          //window.sessionStorage.setItem('userContext', JSON.stringify(userContext));
          let fromRoute = searchParams.get('fromRoute');
          fromRoute = fromRoute === '/' ? '' : fromRoute;
          if (!fromRoute) {
            window.sessionStorage.setItem('organizationContext', JSON.stringify(organizationContext));

            const defaultRoute = organizationContext.organizationKey !== 'DEFAULT' ? '/dashboard' : '/manage/myorganization';
            window.sessionStorage.setItem('defaultRoute', defaultRoute);
            setOrganizationContext(organizationContext);
            setDefaultRoute(defaultRoute);
          }
          setUserContext(userContext);
          // pageUtil.navigate(defaultRoute);
          // TODO: Need to find a better place to appContext
          setAppContext((appContext) => ({ ...appContext, showSwitchOrganization: true }));
        }
      };
    })(pageArgs, pageUtil)
  );

  return <></>;
};

export default LoginContext;
