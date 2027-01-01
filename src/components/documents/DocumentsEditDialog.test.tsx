import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DocumentsEditDialog from './DocumentsEditDialog';
import type { Document } from '@/types/document';

const baseDocument = (overrides: Partial<Document> = {}): Document => ({
  id: 'd1',
  title: 'Contract',
  description: 'Initial',
  file_name: 'contract.txt',
  mime_type: 'text/plain',
  size_bytes: 2,
  data_url: 'data:text/plain;base64,aGk=',
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
  ...overrides,
});

describe('DocumentsEditDialog', () => {
  it('prefills and saves metadata only', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<DocumentsEditDialog document={baseDocument()} onClose={vi.fn()} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText(/عنوان/), { target: { value: 'Amended' } });
    fireEvent.change(screen.getByLabelText(/توضیحات/), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره تغییرات' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toEqual({
      id: 'd1',
      title: 'Amended',
      description: '',
    });
  });

  it('sends all file fields when replacing the file', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<DocumentsEditDialog document={baseDocument()} onClose={vi.fn()} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText('انتخاب فایل'), {
      target: {
        files: [new File(['abcdefgh'], 'replacement.pdf', { type: 'application/pdf' })],
      },
    });

    await waitFor(() => expect(screen.getByText('replacement.pdf')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره تغییرات' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toMatchObject({
      id: 'd1',
      title: 'Contract',
      description: 'Initial',
      file_name: 'replacement.pdf',
      mime_type: 'application/pdf',
      size_bytes: 8,
      data_url: 'data:application/pdf;base64,YWJjZGVmZ2g=',
    });
  });

  it('blocks saving for an invalid file type', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<DocumentsEditDialog document={baseDocument()} onClose={vi.fn()} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText('انتخاب فایل'), {
      target: {
        files: [new File(['x'], 'evil.exe', { type: 'application/x-msdownload' })],
      },
    });

    expect(await screen.findByText(/نوع فایل مجاز نیست/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره تغییرات' }));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('blocks an empty title', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<DocumentsEditDialog document={baseDocument()} onClose={vi.fn()} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText(/عنوان/), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره تغییرات' }));

    expect(await screen.findByText('عنوان الزامی است.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows a save error and keeps the dialog open', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn().mockRejectedValue(new Error('server failed'));
    render(<DocumentsEditDialog document={baseDocument()} onClose={onClose} onSave={onSave} />);

    fireEvent.click(screen.getByRole('button', { name: 'ذخیره تغییرات' }));

    expect(await screen.findByText(/server failed/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
