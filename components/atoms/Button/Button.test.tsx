import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders a neutral button by default', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveClass(
      'bg-secondary',
      'focus-visible:outline-ring',
    );
    expect(screen.getByRole('button')).not.toHaveClass('bg-primary');
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });
  it('accepts variants and sizes', () => {
    render(
      <Button variant="danger" size="lg">
        Danger
      </Button>,
    );
    expect(screen.getByRole('button')).toMatchSnapshot();
  });
});
