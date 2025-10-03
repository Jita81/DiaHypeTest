import { render, screen, fireEvent } from '@testing-library/react';
import FormField from '../../client/components/common/FormField';

describe('FormField Component', () => {
  it('renders text input correctly', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Test Field"
        type="text"
        value=""
        onChange={onChange}
      />
    );
    
    expect(screen.getByLabelText('Test Field')).toBeInTheDocument();
    expect(screen.getByLabelText('Test Field')).toHaveAttribute('type', 'text');
  });

  it('renders number input correctly', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Age"
        type="number"
        value={25}
        onChange={onChange}
        min="0"
        max="100"
      />
    );
    
    const input = screen.getByLabelText('Age');
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '100');
  });

  it('renders select dropdown correctly', () => {
    const onChange = jest.fn();
    const options = [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
    ];
    
    render(
      <FormField
        label="Choose Option"
        type="select"
        value="option1"
        onChange={onChange}
        options={options}
      />
    );
    
    expect(screen.getByLabelText('Choose Option')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('renders textarea correctly', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Comments"
        type="textarea"
        value=""
        onChange={onChange}
      />
    );
    
    const textarea = screen.getByLabelText('Comments');
    expect(textarea.tagName).toBe('TEXTAREA');
  });

  it('shows required indicator', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Required Field"
        value=""
        onChange={onChange}
        required
      />
    );
    
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('displays help text', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Field"
        value=""
        onChange={onChange}
        helpText="This is help text"
      />
    );
    
    expect(screen.getByText('This is help text')).toBeInTheDocument();
  });

  it('displays error message', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Field"
        value=""
        onChange={onChange}
        error="This field is required"
      />
    );
    
    expect(screen.getByText('This field is required')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('calls onChange when value changes', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Test Input"
        value=""
        onChange={onChange}
      />
    );
    
    const input = screen.getByLabelText('Test Input');
    fireEvent.change(input, { target: { value: 'new value' } });
    
    expect(onChange).toHaveBeenCalledWith('new value');
  });

  it('has proper accessibility attributes', () => {
    const onChange = jest.fn();
    render(
      <FormField
        label="Accessible Field"
        value=""
        onChange={onChange}
        required
        helpText="Help text"
        error="Error message"
      />
    );
    
    const input = screen.getByLabelText('Accessible Field*');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby');
  });
});
