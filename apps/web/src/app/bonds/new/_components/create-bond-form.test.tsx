// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBond } from '@/api/bonds';
import { ApiError } from '@/api/client';
import CreateBondForm from './create-bond-form';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/api/bonds', () => ({ createBond: vi.fn() }));
// The schema itself is tested in the contract; here every submit reaches the "server".
vi.mock('@/utils/bond-form', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/utils/bond-form')>()),
  bondFormResolver: (values: unknown) => ({ values, errors: {} }),
}));

const renderForm = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CreateBondForm />
    </QueryClientProvider>,
  );

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const generateAppendixASchedule = () => {
  type('Issue date', '2026-09-01');
  type('Maturity date', '2030-09-01');
  fireEvent.click(screen.getByRole('radio', { name: /Semiannual/ }));
  fireEvent.click(screen.getByRole('button', { name: /Generate schedule/ }));
};

const payDates = () =>
  screen
    .getAllByLabelText(/payment date$/)
    .map((input) => (input as HTMLInputElement).value);

describe('CreateBondForm', () => {
  afterEach(cleanup);

  it('generates the Appendix A schedule with empty amounts', () => {
    renderForm();
    generateAppendixASchedule();

    expect(payDates()).toEqual([
      '2027-02-28',
      '2027-08-27',
      '2028-02-23',
      '2028-08-21',
      '2029-02-17',
      '2029-08-16',
      '2030-02-12',
      '2030-08-11',
    ]);
    expect(
      screen
        .getAllByLabelText(/total payment$/)
        .every((input) => (input as HTMLInputElement).value === ''),
    ).toBe(true);
  });

  it('renumbers the rows after one is removed', () => {
    renderForm();
    generateAppendixASchedule();
    fireEvent.click(screen.getByRole('button', { name: 'Remove coupon 2' }));

    const numbers = screen
      .getAllByLabelText(/, №$/)
      .map((input) => (input as HTMLInputElement).value);
    expect(numbers).toEqual(['1', '2', '3', '4', '5', '6', '7']);
    expect(payDates()[1]).toBe('2028-02-23');
  });

  it('puts the Appendix B errors on the fields they point at', async () => {
    vi.mocked(createBond).mockRejectedValue(
      new ApiError(422, 'Validation failed', [
        {
          path: 'coupons.2.no',
          rule: 'couponsNoSequential',
          message: 'Coupon № must start at 1 and be sequential',
        },
        {
          path: 'coupons.3.payAt',
          rule: 'isAfterIssueDate',
          message: 'Payment date must be after the issue date',
        },
        {
          path: 'matureAt',
          rule: 'isAfterCouponDates',
          message:
            'Maturity date must be on or after every coupon payment date',
        },
      ]),
    );
    renderForm();
    generateAppendixASchedule();
    fireEvent.click(screen.getByRole('button', { name: /Issue bond/ }));

    await screen.findByText('3 fields need attention');
    expect(screen.getByLabelText('Coupon 3, №')).toHaveProperty(
      'ariaInvalid',
      'true',
    );
    expect(screen.getByLabelText('Coupon 4, payment date')).toHaveProperty(
      'ariaInvalid',
      'true',
    );
    expect(screen.getByLabelText('Coupon 4, total payment')).toHaveProperty(
      'ariaInvalid',
      'false',
    );
    expect(screen.getByLabelText('Maturity date')).toHaveProperty(
      'ariaInvalid',
      'true',
    );
    expect(
      screen.getByText('Payment date must be after the issue date'),
    ).toBeTruthy();
  });

  it('shows a non-field failure above the form', async () => {
    vi.mocked(createBond).mockRejectedValue(new Error('Network Error'));
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: /Issue bond/ }));

    await waitFor(() =>
      expect(screen.getByText('The bond was not issued')).toBeTruthy(),
    );
  });
});
