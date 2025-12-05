import { ModalUtil } from './modal';
import { NotificationUtil } from './notification';
import { PageUtil } from './page';
import { ObjectUtil } from './object.util';
import { DateUtil } from './date.util';
import { DataSourceUtil } from './dataSource.util';
import { I18nUtil } from './i18n.util';
import { RouterUtil } from './router.utils';
import { FileUtil } from './file.util';

const ShellUtils = {
  ModalUtil: ModalUtil,
  NotificationUtil: NotificationUtil,
  PageUtil: PageUtil,
  I18nUtil,
  RouterUtil,
  ObjectUtil,
  DateUtil,
  FileUtil,
  DataSourceUtil
};

export default ShellUtils;

export { ModalUtil, NotificationUtil, PageUtil, I18nUtil, RouterUtil, ObjectUtil, FileUtil, DateUtil, DataSourceUtil };
