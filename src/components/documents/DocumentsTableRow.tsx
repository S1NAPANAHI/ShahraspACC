import constants from './documentsConstants';
import type { Document } from '@/types/document';

const cellBorder = { borderColor: 'rgba(255,255,255,0.07)' } as const;

export interface DocumentsTableRowProps {
  row: Document;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
}

export default function DocumentsTableRow({ row, onEdit, onDelete }: DocumentsTableRowProps) {
  return (
    <tr
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'transparent',
        transition: 'background 150ms',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLTableRowElement).style.background = '#1A1D23';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLTableRowElement).style.background = 'transparent';
      }}
    >
      <td className="px-4 py-4" style={{ ...cellBorder, color: '#E4E4E7' }}>
        <div style={{ fontSize: '14px', fontWeight: '600' }}>{row.title}</div>
        {row.description ? (
          <div className="mt-1" style={{ color: '#A1A1AA', fontSize: '12px' }}>
            {row.description}
          </div>
        ) : null}
      </td>
      <td className="px-4 py-4" style={cellBorder}>
        <div
          dir="ltr"
          className="font-mono"
          style={{ color: '#E4E4E7', fontSize: '12px', fontVariantNumeric: 'tabular-nums' }}
        >
          {row.file_name}
        </div>
        <span
          style={{
            display: 'inline-block',
            marginTop: '4px',
            fontSize: '11px',
            fontWeight: '700',
            background: constants.ZINC_BG,
            color: constants.ZINC_TEXT,
            padding: '2px 8px',
            borderRadius: '6px',
          }}
        >
          {constants.mimeLabel(row.mime_type)}
        </span>
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          color: '#E4E4E7',
          fontSize: '13px',
        }}
      >
        {constants.formatSize(row.size_bytes)}
      </td>
      <td className="px-4 py-4" style={{ ...cellBorder, color: '#A1A1AA', fontSize: '12px' }}>
        <span dir="ltr">{row.created_at.slice(0, 10)}</span>
      </td>
      <td className="px-4 py-4" style={cellBorder}>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            style={constants.ghostBtnStyle}
            onClick={() => window.open(row.data_url, '_blank', 'noopener,noreferrer')}
          >
            مشاهده
          </button>
          <a href={row.data_url} download={row.file_name} style={constants.ghostBtnStyle}>
            دانلود
          </a>
          <button type="button" style={constants.ghostBtnStyle} onClick={() => onEdit(row)}>
            ویرایش
          </button>
          <button type="button" style={constants.dangerBtnStyle} onClick={() => onDelete(row)}>
            حذف
          </button>
        </div>
      </td>
    </tr>
  );
}
