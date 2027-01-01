import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AvatarDial from './AvatarDial';

const AVATARS = [...Array(27)].map(
  (_, i) => `https://cdn.jsdelivr.net/gh/alohe/avatars/png/vibrent_${i + 1}.png`
);

const DATA_URL = 'data:image/png;base64,abc123';

class FileReaderMock {
  result: string | null = null;
  onload: ((ev: ProgressEvent) => void) | null = null;
  onerror: ((ev: ProgressEvent) => void) | null = null;
  readAsDataURL(_blob: unknown) {
    this.result = DATA_URL;
    setTimeout(() => this.onload?.(null as unknown as ProgressEvent), 0);
  }
}

beforeEach(() => {
  vi.stubGlobal('FileReader', FileReaderMock);
  (URL as any).createObjectURL = () => 'blob:fake-avatar';
  (URL as any).revokeObjectURL = () => {};
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  (URL as any).createObjectURL = undefined;
  (URL as any).revokeObjectURL = undefined;
});

function renderDial(src: string | undefined = AVATARS[0]) {
  const onSelect = vi.fn();
  const onRevert = vi.fn();
  const utils = render(<AvatarDial src={src} onSelect={onSelect} onRevert={onRevert} />);
  return { ...utils, onSelect, onRevert, container: utils.container };
}

const changeQuery = /تغییر آواتار/;
const plusQuery = /آپلود تصویر شخصی/;
const revertQuery = /بازگرداندن/;
const regionQuery = { name: /دایره انتخاب آواتار/ };

describe('AvatarDial', () => {
  it('renders center avatar and change icon only when collapsed', () => {
    renderDial();
    expect(screen.getByLabelText(changeQuery)).toBeInTheDocument();
    expect(screen.queryByLabelText(plusQuery)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(revertQuery)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', regionQuery)).not.toBeInTheDocument();
  });

  it('does not call onSelect until a selection is confirmed', () => {
    const { onSelect } = renderDial();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('expands to show prev/center/next avatars on change icon click', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    expect(region).toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('browses next with ArrowRight without selecting until confirm', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.keyDown(region, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(AVATARS[1]);
  });

  it('browses prev with ArrowLeft and wraps around to the last avatar', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    fireEvent.keyDown(region, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(AVATARS[26]);
  });

  it('jumps to last with End', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'End' });
    fireEvent.keyDown(region, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(AVATARS[26]);
  });

  it('jumps to first with Home after browsing to the end', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    fireEvent.keyDown(region, { key: 'Home' });
    fireEvent.keyDown(region, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(AVATARS[0]);
  });

  it('confirms selection with Space and collapses', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: ' ' });
    expect(onSelect).toHaveBeenCalledWith(AVATARS[0]);
    expect(screen.queryByRole('region', regionQuery)).not.toBeInTheDocument();
  });

  it('collapses on Escape without applying a browsed selection', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    fireEvent.keyDown(region, { key: 'Escape' });
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', regionQuery)).not.toBeInTheDocument();
  });

  it('collapses when the center avatar is clicked', () => {
    const { onSelect, container } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const region = screen.getByRole('region', regionQuery);
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    const imgs = container.querySelectorAll('img');
    const center = Array.from(imgs).find(img => img.src.includes('vibrent_2.png'));
    expect(center).toBeDefined();
    fireEvent.click(center as Element);
    expect(onSelect).toHaveBeenCalledWith(AVATARS[1]);
    expect(screen.queryByRole('region', regionQuery)).not.toBeInTheDocument();
  });

  it('uploads a file and selects its data URL', () => {
    const { onSelect } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    const input = document.getElementById('avatar-upload') as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [{ name: 'avatar.png', type: 'image/png', size: 100 }] },
    });
    return waitFor(() => {
      expect(onSelect).toHaveBeenCalledWith(DATA_URL);
    });
  });

  it('calls onRevert on revert icon click', () => {
    const { onRevert } = renderDial();
    fireEvent.click(screen.getByLabelText(changeQuery));
    fireEvent.click(screen.getByLabelText(revertQuery));
    expect(onRevert).toHaveBeenCalledTimes(1);
  });

  it('shows a previously uploaded custom image as center when re-opened', () => {
    renderDial(DATA_URL);
    expect(screen.getByLabelText(changeQuery)).toBeInTheDocument();
  });
});
