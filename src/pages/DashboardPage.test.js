import { render, screen } from '@testing-library/react';
import DashboardPage from './DashboardPage';

jest.mock('react-router-dom', () => {
  const React = require('react');
  return {
    Link: ({ to, children, ...props }) => React.createElement('a', { href: to, ...props }, children),
  };
});

test('shows requested KPI cards and all dashboard charts', () => {
  render(<DashboardPage />);

  expect(screen.getByText('Tổng đối tác', { selector: 'small' })).toBeInTheDocument();
  expect(screen.getByText('Số quốc gia')).toBeInTheDocument();
  expect(screen.getByText('MOU / MOA còn hiệu lực')).toBeInTheDocument();
  expect(screen.getByText('Sắp hết hạn trong 90 ngày')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Biểu đồ tổng số đối tác tích lũy theo năm' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Biểu đồ cột số đối tác theo quốc gia' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Biểu đồ cột số thỏa thuận theo năm' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Biểu đồ tròn cơ cấu đối tác theo quốc gia' })).toBeInTheDocument();
  expect(screen.queryByText('Dự án theo lĩnh vực')).not.toBeInTheDocument();
  expect(screen.getByTitle('Bản đồ mạng lưới đối tác quốc tế')).toHaveAttribute('srcdoc');
});

