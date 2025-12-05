import { Breadcrumb } from './Breadcrumb/Breadcrumb';
import { SFGDataTable as DataTable } from './DataTable/DataTable';
import { DataTableTreeView } from './DataTable/DataTableTreeView';
import { SFGWizard as Wizard } from './Wizard/Wizard';
import { SFGWizardStep as WizardStep } from './Wizard/WizardStep';
import { ModalMessage } from './messages/ModalMessage';
import { NotificationMessage } from './messages/NotificationMessage';
import { ModalPageContainer } from './modal/ModalPage';
import { PageContainer } from './PageContainer/PageContainer';
import { Page } from './page/Page';
import { PageHeader } from './page/PageHeader';
import { PageSection } from './page/PageSection';
import { PageBody } from './page/PageBody';
import { PageActions } from './page/PageActions';
import { ToastNotificationContainer } from './ToastNotification';
import { useWizard } from './Wizard/WizardContext';
import { SidePageContext, SidePageContainer, SidePageProvider, useSidePage } from './SidePage';
import { DataLabel, DataLabelWrapper, DataText, EmptyState, SelectedValues, RadioTileSelection, TreeView, CDSTreeView, CDSTreeNode } from '@b2bi/components';

const ShellComponents = {
  Breadcrumb,
  DataTable,
  DataTableTreeView,
  EmptyState,
  ModalMessage,
  ModalPageContainer,
  NotificationMessage,
  TreeView,
  Wizard,
  WizardStep,
  RadioTileSelection,
  SelectedValues,
  Page,
  PageActions,
  PageHeader,
  PageSection,
  PageBody,
  PageContainer,
  CDSTreeView,
  CDSTreeNode,
  ToastNotificationContainer,
  // TODO: We need to expose it somewhere else
  useWizard,
  DataText,
  SidePageContext,
  SidePageContainer,
  SidePageProvider,
  useSidePage,
  DataLabel,
  DataLabelWrapper
};
export default ShellComponents;

export {
  Breadcrumb,
  DataTable,
  DataTableTreeView,
  EmptyState,
  ModalMessage,
  ModalPageContainer,
  NotificationMessage,
  TreeView,
  Wizard,
  WizardStep,
  RadioTileSelection,
  SelectedValues,
  Page,
  PageBody,
  PageActions,
  PageHeader,
  PageSection,
  PageContainer,
  CDSTreeView,
  CDSTreeNode,
  ToastNotificationContainer,
  // TODO: We need to expose it somewhere else
  useWizard,
  DataText,
  SidePageContext,
  SidePageContainer,
  SidePageProvider,
  useSidePage,
  DataLabel,
  DataLabelWrapper
};
