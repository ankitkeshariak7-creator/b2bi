import { render } from '@testing-library/react';
import { SFGWizard } from './Wizard';
import { SFGWizardStep } from './WizardStep';
import { screen } from '@testing-library/dom';
import { fireEvent, act } from '@testing-library/react';

describe('Wizard', () => {
  it('Verify that the wizard is rendered', () => {
    render(
      <SFGWizard>
        <SFGWizardStep></SFGWizardStep>
        <SFGWizardStep></SFGWizardStep>
        <SFGWizardStep></SFGWizardStep>
      </SFGWizard>
    );
    const closeButton = screen.getByText('shell:wizard.actions.close');
    expect(closeButton).toBeInTheDocument();
    const saveButton = screen.getByText('shell:wizard.actions.save');
    expect(saveButton).toBeInTheDocument();
    const previousButton = screen.getByText('shell:wizard.actions.previous');
    expect(previousButton).toBeDisabled();
    expect(previousButton).toBeInTheDocument();
    const nextButton = screen.getByText('shell:wizard.actions.next');
    expect(nextButton).toBeInTheDocument();
  });

  it('Calls the onClose method when close button is clicked', () => {
    const onCloseMock = jest.fn();
    render(<SFGWizard onClose={onCloseMock}></SFGWizard>);
    const closeButton = screen.getByText('shell:wizard.actions.close');
    act(() => {
      fireEvent.click(closeButton);
    });
    expect(onCloseMock).toHaveBeenCalled();
  });
  
  it('Calls the onSave method when save button is clicked', () => {
    const onSaveMock = jest.fn();
    render(<SFGWizard onSave={onSaveMock}></SFGWizard>);
    const saveButton = screen.getByText('shell:wizard.actions.save');
    act(() => {
      fireEvent.click(saveButton);
    });
    expect(onSaveMock).toHaveBeenCalled();
  });
});
