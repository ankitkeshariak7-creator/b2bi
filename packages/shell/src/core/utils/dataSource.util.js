class DataSourceUtil {
  static isResponseSuccess(response) {
    if (response.status >= 200 && response.status < 300) {
      return true;
    } else if (response.status === undefined) {
      return true;
    } else {
      return false;
    }
  }
}

export { DataSourceUtil };
