const ApplicationInitializer = () => {
  return {
    initialize: () => {
      const appConfigPromise = new Promise((resolve, reject) => {
        let configUrl = './appConfigURL';
        if (window.location.hostname === 'localhost') {
          configUrl = 'app-config.json';
        }
        fetch(configUrl)
          .then((response) => response.json())
          .then((data) => {
            resolve(data);
          })
          .catch((error) => {
            reject(error);
          });
      });
      
      const promise = new Promise((resolve, reject) => {
        const promiseAll = Promise.all([appConfigPromise]);
        promiseAll.then((respArr) => {
          resolve({ ...respArr[0] });
        });
      });
      return promise;
    }
  };
};

export { ApplicationInitializer };
