const DataLoaderConfig = {
  USER_SESSION: {
    USER: {
      DETAILS: ({ getEnvironmentValue }) => {
        return {
          type: 'RESTAPI',
          method: 'GET',
          url: '',
          handleUrl: (url, input) => {
            return `/api/v1/users/${input.userKey}`;
          },
          mockResponse: () => {
            return {
              id: 'admin',
              userName: "admin",
              firstName: 'System',
              lastName: "Administrator"
            }
          }
        };
      }
    }
  }
};

export default DataLoaderConfig;
